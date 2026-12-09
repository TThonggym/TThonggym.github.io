import { readdir, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { EXERCISES, MUSCLE_GROUPS } from './data/exercises.js';
import { EXERCISE_DETAILS } from './data/exerciseDetails.js';
import { MUSCLE_ANATOMY, MUSCLE_VI } from './data/muscleAnatomy.js';
import { getAnatomy3dForExercise } from './data/anatomy3dMedia.js';
import EXERCISE_MEDIA from './data/exerciseMedia.json' with { type: 'json' };
import { FOODS } from './data/foods.js';
import {
  calculateNutritionTargets,
  calculateMacrosForGrams,
  calculateEpley1RM,
} from './domain/nutrition.js';
import { buildSplitTemplate, analyzeWeeklyVolume, SPLIT_CATALOG } from './domain/splits.js';
import {
  hashPassword,
  verifyPassword,
  createSession,
  deleteSession,
  extractSessionToken,
  resolveAuthenticatedUser,
  SESSION_COOKIE_NAME,
} from './auth.js';

const FOOD_BY_ID = new Map(FOODS.map((f) => [f.id, f]));
const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, data, extraHeaders = {}) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(payload);
}

function makeSessionCookie(token, maxAgeSec = 14 * 86400) {
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) {
      throw new HttpError(413, 'Dữ liệu gửi lên vượt quá giới hạn 1MB.');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'JSON không hợp lệ.');
  }
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function validIsoDate(val) {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : todayIso();
}

function getProfileForUser(db, userId) {
  let row = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(userId);
  if (!row) {
    db.prepare('INSERT INTO user_profiles (user_id) VALUES (?)').run(userId);
    row = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(userId);
  }
  return row;
}

function requireAuth(db, req) {
  const user = resolveAuthenticatedUser(db, req);
  if (!user) throw new HttpError(401, 'Vui lòng đăng nhập để tiếp tục.');
  return user;
}

function enrichPlan(row) {
  if (!row) return null;
  let days = [];
  try {
    days = JSON.parse(row.schedule_json);
  } catch {
    days = [];
  }
  const catalog = SPLIT_CATALOG[row.split_type] || null;
  return {
    id: row.id,
    name: row.name,
    splitType: row.split_type,
    daysPerWeek: row.days_per_week,
    isActive: Boolean(row.is_active),
    rationale: catalog?.rationale || '',
    weekMap: catalog?.weekMap || null,
    days,
    volumeSummary: analyzeWeeklyVolume(days),
    updatedAt: row.updated_at,
  };
}

/**
 * Handles all `/api/*` requests with strict per-user authorization checks.
 */
export async function handleApiRequest(db, req, res, url) {
  const path = url.pathname;
  const method = req.method || 'GET';

  try {
    if (method === 'GET' && path === '/api/health') {
      return sendJson(res, 200, { ok: true, time: new Date().toISOString() });
    }

    if (method === 'GET' && path === '/api/demo-accounts') {
      const demos = db.prepare(`
        SELECT username, display_name
        FROM users
        WHERE username IN ('minh_cut', 'hung_bulk')
        ORDER BY id ASC
      `).all();
      return sendJson(res, 200, {
        accounts: demos.map((d) => ({ username: d.username, displayName: d.display_name })),
      });
    }

    // --- AUTH ---
    if (method === 'POST' && path === '/api/auth/register') {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim();
      const displayName = String(body.displayName || username).trim();
      const password = String(body.password || '');

      if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập gồm 3-32 ký tự chữ không dấu, số hoặc dấu . _ - (không khoảng trắng).');
      }
      if (displayName.length < 2 || displayName.length > 50) {
        throw new HttpError(400, 'Tên hiển thị từ 2 đến 50 ký tự.');
      }
      if (password.length < 6) {
        throw new HttpError(400, 'Mật khẩu tối thiểu 6 ký tự.');
      }

      const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (exists) {
        throw new HttpError(409, 'Tên đăng nhập này đã tồn tại. Hãy chọn tên khác hoặc chuyển sang tab Đăng nhập.');
      }

      const passwordHash = hashPassword(password);
      const p = body.profile || {};
      const sex = p.sex === 'female' ? 'female' : 'male';
      const age = Math.min(85, Math.max(14, Number(p.age) || 25));
      const heightCm = Math.min(230, Math.max(120, Number(p.height_cm ?? p.heightCm) || 170));
      const weightKg = Math.min(250, Math.max(35, Number(p.weight_kg ?? p.weightKg) || 68));
      const goal = p.goal || 'recomp';
      const daysPerWeek = Math.min(7, Math.max(2, Number(p.days_per_week ?? p.daysPerWeek) || 4));
      const experience = p.experience || 'beginner';
      const equipment = p.equipment || 'full_gym';
      const defaultSplit = buildSplitTemplate({ daysPerWeek, experience, goal, equipment });

      let userId;
      let token;
      db.exec('BEGIN');
      try {
        const result = db.prepare(
          'INSERT INTO users (username, display_name, password_hash) VALUES (?, ?, ?)'
        ).run(username, displayName, passwordHash);
        userId = Number(result.lastInsertRowid);

        db.prepare(`
          INSERT INTO user_profiles (user_id, sex, age, height_cm, weight_kg, goal, days_per_week, experience, equipment)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(userId, sex, age, heightCm, weightKg, goal, daysPerWeek, experience, equipment);

        db.prepare(`
          INSERT INTO workout_plans (user_id, name, split_type, days_per_week, schedule_json, is_active)
          VALUES (?, ?, ?, ?, ?, 1)
        `).run(userId, defaultSplit.name, defaultSplit.splitType, defaultSplit.daysPerWeek, JSON.stringify(defaultSplit.days));

        token = createSession(db, userId).token;
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      const user = { id: userId, username, displayName };
      const profile = getProfileForUser(db, userId);
      return sendJson(
        res,
        201,
        { user, token, profile, targets: calculateNutritionTargets(profile) },
        { 'Set-Cookie': makeSessionCookie(token) }
      );
    }

    if (method === 'PUT' && path === '/api/auth/password') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      if (newPassword.length < 6) {
        throw new HttpError(400, 'Mật khẩu mới tối thiểu 6 ký tự.');
      }
      const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
      if (!row || !verifyPassword(currentPassword, row.password_hash)) {
        throw new HttpError(401, 'Mật khẩu hiện tại không đúng.');
      }
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'POST' && path === '/api/auth/login') {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const row = db.prepare('SELECT id, username, display_name, password_hash FROM users WHERE username = ?').get(username);
      if (!row || !verifyPassword(password, row.password_hash)) {
        throw new HttpError(401, 'Sai tên đăng nhập hoặc mật khẩu.');
      }

      const { token } = createSession(db, row.id);
      const user = { id: row.id, username: row.username, displayName: row.display_name };
      const profile = getProfileForUser(db, row.id);
      return sendJson(
        res,
        200,
        { user, token, profile, targets: calculateNutritionTargets(profile) },
        { 'Set-Cookie': makeSessionCookie(token) }
      );
    }

    if (method === 'POST' && path === '/api/auth/logout') {
      const token = extractSessionToken(req);
      deleteSession(db, token);
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': makeSessionCookie('', 0) });
    }

    if (method === 'GET' && path === '/api/auth/me') {
      const user = requireAuth(db, req);
      const profile = getProfileForUser(db, user.id);
      return sendJson(res, 200, {
        user,
        profile,
        targets: calculateNutritionTargets(profile),
      });
    }

    // --- EXERCISES & VIDEOS ---
    if (method === 'GET' && path === '/api/videos') {
      const videoDir = process.env.VIDEO_DIR || 'D:\\videogym';
      const allowed = new Set(['.mp4', '.webm', '.mov']);
      let videos = [];
      try {
        const names = await readdir(videoDir);
        const items = [];
        for (const name of names) {
          const ext = extname(name).toLowerCase();
          if (!allowed.has(ext)) continue;
          const info = await stat(join(videoDir, name)).catch(() => null);
          if (info && info.isFile()) {
            items.push({
              name,
              url: `/media/videos/${encodeURIComponent(name)}`,
              sizeMb: Math.round((info.size / (1024 * 1024)) * 10) / 10,
            });
          }
        }
        videos = items.sort((a, b) => a.name.localeCompare(b.name));
      } catch {
        videos = [];
      }
      return sendJson(res, 200, { videos, videoDir });
    }

    if (method === 'GET' && path === '/api/exercises') {
      const muscle = url.searchParams.get('muscle');
      const equipment = url.searchParams.get('equipment');
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      const user = resolveAuthenticatedUser(db, req);
      const customVideos = new Map();
      if (user) {
        const rows = db.prepare('SELECT exercise_id, video_url, title FROM exercise_videos WHERE user_id = ?').all(user.id);
        for (const r of rows) {
          customVideos.set(r.exercise_id, { url: r.video_url, title: r.title });
        }
      }

      const items = EXERCISES.filter((ex) => {
        if (muscle && muscle !== 'all') {
          const hit = ex.primaryMuscle === muscle || ex.secondaryMuscles.includes(muscle);
          if (!hit) return false;
        }
        if (equipment && equipment !== 'all' && ex.equipment !== equipment) return false;
        if (q) {
          const hay = `${ex.name} ${ex.viName} ${ex.primaryMuscle}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }).map((ex) => {
        const media = EXERCISE_MEDIA[ex.id];
        return {
          ...ex,
          ...(EXERCISE_DETAILS[ex.id] || {}),
          customVideo: customVideos.get(ex.id) || null,
          photos: media ? media.images : [],
          detailMuscles: media
            ? {
              primary: media.primaryMuscles.map((m) => MUSCLE_VI[m] || m),
              secondary: media.secondaryMuscles.map((m) => MUSCLE_VI[m] || m),
            }
            : { primary: [], secondary: [] },
          anatomy3d: getAnatomy3dForExercise(ex.id),
        };
      });
      return sendJson(res, 200, { muscleGroups: MUSCLE_GROUPS, exercises: items });
    }

    if (method === 'GET' && path === '/api/muscles') {
      return sendJson(res, 200, { anatomy: MUSCLE_ANATOMY });
    }

    const exVideoMatch = path.match(/^\/api\/exercises\/([a-z0-9-]+)\/video$/);
    if (method === 'PUT' && exVideoMatch) {
      const user = requireAuth(db, req);
      const exerciseId = exVideoMatch[1];
      if (!EXERCISE_BY_ID.has(exerciseId)) throw new HttpError(404, 'Không tìm thấy bài tập.');
      const body = await readJsonBody(req);
      const videoUrl = String(body.videoUrl || '').trim();
      const title = String(body.title || '').trim().slice(0, 80);
      if (!/^((https?:\/\/)|(\/media\/videos\/))/i.test(videoUrl)) {
        throw new HttpError(400, 'Link video phải bắt đầu bằng https://, http:// hoặc chọn từ thư mục video.');
      }
      db.prepare(`
        INSERT INTO exercise_videos (user_id, exercise_id, video_url, title, updated_at)
        VALUES (?, ?, ?, ?, datetime('now'))
        ON CONFLICT(user_id, exercise_id) DO UPDATE SET
          video_url = excluded.video_url,
          title = excluded.title,
          updated_at = datetime('now')
      `).run(user.id, exerciseId, videoUrl, title);
      return sendJson(res, 200, { customVideo: { url: videoUrl, title } });
    }

    if (method === 'DELETE' && exVideoMatch) {
      const user = requireAuth(db, req);
      const exerciseId = exVideoMatch[1];
      db.prepare('DELETE FROM exercise_videos WHERE user_id = ? AND exercise_id = ?').run(user.id, exerciseId);
      return sendJson(res, 200, { ok: true });
    }

    // --- PROFILE & NUTRITION ---
    if (method === 'GET' && path === '/api/profile') {
      const user = requireAuth(db, req);
      const profile = getProfileForUser(db, user.id);
      return sendJson(res, 200, { profile, targets: calculateNutritionTargets(profile) });
    }

    if (method === 'PUT' && path === '/api/profile') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const current = getProfileForUser(db, user.id);

      if (typeof body.displayName === 'string' && body.displayName.trim().length >= 2) {
        db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(body.displayName.trim().slice(0, 50), user.id);
      }

      const sex = body.sex === 'female' ? 'female' : (body.sex === 'male' ? 'male' : current.sex);
      const age = Math.min(85, Math.max(14, Number(body.age) || current.age));
      const heightCm = Math.min(230, Math.max(120, Number(body.height_cm ?? body.heightCm) || current.height_cm));
      const weightKg = Math.min(250, Math.max(35, Number(body.weight_kg ?? body.weightKg) || current.weight_kg));
      const rawBf = body.body_fat_pct ?? body.bodyFatPct;
      const bodyFatPct = rawBf === '' || rawBf === null ? null
        : (rawBf === undefined ? current.body_fat_pct : Math.min(60, Math.max(5, Number(rawBf))));
      const activityLevel = body.activity_level || body.activityLevel || current.activity_level;
      const goal = body.goal || current.goal;
      const experience = body.experience || current.experience;
      const daysPerWeek = Math.min(7, Math.max(2, Number(body.days_per_week ?? body.daysPerWeek) || current.days_per_week));
      const equipment = body.equipment || current.equipment;
      const mealsPerDay = Math.min(6, Math.max(3, Number(body.meals_per_day ?? body.mealsPerDay) || current.meals_per_day));
      let avatarData = current.avatar_data ?? null;
      if (body.avatarData !== undefined) {
        if (body.avatarData === null || body.avatarData === '') {
          avatarData = null;
        } else if (typeof body.avatarData === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(body.avatarData) && body.avatarData.length <= 700000) {
          avatarData = body.avatarData;
        } else {
          throw new HttpError(400, 'Ảnh đại diện không hợp lệ hoặc quá lớn.');
        }
      }

      db.prepare(`
        UPDATE user_profiles
        SET sex = ?, age = ?, height_cm = ?, weight_kg = ?, body_fat_pct = ?,
            activity_level = ?, goal = ?, experience = ?, days_per_week = ?,
            equipment = ?, meals_per_day = ?, avatar_data = ?, updated_at = datetime('now')
        WHERE user_id = ?
      `).run(sex, age, heightCm, weightKg, bodyFatPct, activityLevel, goal, experience, daysPerWeek, equipment, mealsPerDay, avatarData, user.id);

      const updated = getProfileForUser(db, user.id);
      const refreshedUser = db.prepare('SELECT id, username, display_name FROM users WHERE id = ?').get(user.id);
      return sendJson(res, 200, {
        user: { id: refreshedUser.id, username: refreshedUser.username, displayName: refreshedUser.display_name },
        profile: updated,
        targets: calculateNutritionTargets(updated),
      });
    }

    if (method === 'POST' && path === '/api/nutrition/preview') {
      requireAuth(db, req);
      const body = await readJsonBody(req);
      return sendJson(res, 200, { targets: calculateNutritionTargets(body) });
    }

    if (method === 'GET' && path === '/api/foods') {
      const user = requireAuth(db, req);
      const customRows = db.prepare(`
        SELECT id, name, category, serving_label, serving_grams, kcal, protein, carbs, fat
        FROM custom_foods WHERE user_id = ? ORDER BY id DESC
      `).all(user.id);

      const customFoods = customRows.map((r) => ({
        id: `custom:${r.id}`,
        dbId: r.id,
        isCustom: true,
        name: r.name,
        category: r.category,
        servingLabel: r.serving_label,
        servingGrams: r.serving_grams,
        kcal: r.kcal,
        protein: r.protein,
        carbs: r.carbs,
        fat: r.fat,
      }));

      return sendJson(res, 200, { foods: [...customFoods, ...FOODS] });
    }

    if (method === 'POST' && path === '/api/foods') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      if (name.length < 2) throw new HttpError(400, 'Tên món ăn tối thiểu 2 ký tự.');

      const kcal = Math.max(0, Number(body.kcal) || 0);
      const protein = Math.max(0, Number(body.protein) || 0);
      const carbs = Math.max(0, Number(body.carbs) || 0);
      const fat = Math.max(0, Number(body.fat) || 0);
      const servingGrams = Math.max(1, Number(body.servingGrams) || 100);
      const servingLabel = String(body.servingLabel || `${servingGrams}g`).trim();

      const resInsert = db.prepare(`
        INSERT INTO custom_foods (user_id, name, category, serving_label, serving_grams, kcal, protein, carbs, fat)
        VALUES (?, ?, 'Tự tạo', ?, ?, ?, ?, ?, ?)
      `).run(user.id, name, servingLabel, servingGrams, kcal, protein, carbs, fat);

      return sendJson(res, 201, {
        food: {
          id: `custom:${resInsert.lastInsertRowid}`,
          dbId: Number(resInsert.lastInsertRowid),
          isCustom: true,
          name,
          category: 'Tự tạo',
          servingLabel,
          servingGrams,
          kcal,
          protein,
          carbs,
          fat,
        },
      });
    }

    const customFoodMatch = path.match(/^\/api\/foods\/(\d+)$/);
    if (method === 'DELETE' && customFoodMatch) {
      const user = requireAuth(db, req);
      const foodDbId = Number(customFoodMatch[1]);
      const del = db.prepare('DELETE FROM custom_foods WHERE id = ? AND user_id = ?').run(foodDbId, user.id);
      if (del.changes === 0) throw new HttpError(404, 'Không tìm thấy món ăn của bạn.');
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'GET' && path === '/api/nutrition/logs') {
      const user = requireAuth(db, req);
      const logDate = validIsoDate(url.searchParams.get('date'));
      const profile = getProfileForUser(db, user.id);
      const targets = calculateNutritionTargets(profile);

      const logs = db.prepare(`
        SELECT id, log_date, meal_slot, food_id, food_name, grams, kcal, protein, carbs, fat, created_at
        FROM nutrition_logs
        WHERE user_id = ? AND log_date = ?
        ORDER BY id ASC
      `).all(user.id, logDate);

      const totals = logs.reduce(
        (acc, item) => ({
          kcal: Math.round(acc.kcal + item.kcal),
          protein: Math.round((acc.protein + item.protein) * 10) / 10,
          carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
          fat: Math.round((acc.fat + item.fat) * 10) / 10,
        }),
        { kcal: 0, protein: 0, carbs: 0, fat: 0 }
      );

      const waterRow = db.prepare('SELECT ml FROM water_logs WHERE user_id = ? AND log_date = ?').get(user.id, logDate);
      return sendJson(res, 200, {
        date: logDate,
        logs,
        totals,
        waterMl: waterRow ? waterRow.ml : 0,
        targets,
      });
    }

    if (method === 'POST' && path === '/api/nutrition/logs') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const logDate = validIsoDate(body.date);
      const mealSlot = String(body.mealSlot || 'Bữa trưa').trim().slice(0, 40);
      const grams = Math.max(1, Number(body.grams) || 100);
      const foodId = String(body.foodId || 'manual');

      let foodObj = FOOD_BY_ID.get(foodId);
      if (!foodObj && foodId.startsWith('custom:')) {
        const dbId = Number(foodId.slice(7));
        const customRow = db.prepare('SELECT * FROM custom_foods WHERE id = ? AND user_id = ?').get(dbId, user.id);
        if (customRow) foodObj = customRow;
      }

      let foodName;
      let scaled;
      if (foodObj) {
        foodName = foodObj.name;
        scaled = calculateMacrosForGrams(foodObj, grams);
      } else {
        foodName = String(body.foodName || '').trim();
        if (!foodName) throw new HttpError(400, 'Chọn món ăn hoặc nhập tên món hợp lệ.');
        scaled = {
          grams,
          kcal: Math.max(0, Math.round(Number(body.kcal) || 0)),
          protein: Math.max(0, Math.round((Number(body.protein) || 0) * 10) / 10),
          carbs: Math.max(0, Math.round((Number(body.carbs) || 0) * 10) / 10),
          fat: Math.max(0, Math.round((Number(body.fat) || 0) * 10) / 10),
        };
      }

      const resInsert = db.prepare(`
        INSERT INTO nutrition_logs (user_id, log_date, meal_slot, food_id, food_name, grams, kcal, protein, carbs, fat)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(user.id, logDate, mealSlot, foodId, foodName, scaled.grams, scaled.kcal, scaled.protein, scaled.carbs, scaled.fat);

      return sendJson(res, 201, {
        log: {
          id: Number(resInsert.lastInsertRowid),
          log_date: logDate,
          meal_slot: mealSlot,
          food_id: foodId,
          food_name: foodName,
          ...scaled,
        },
      });
    }

    const logDelMatch = path.match(/^\/api\/nutrition\/logs\/(\d+)$/);
    if (method === 'DELETE' && logDelMatch) {
      const user = requireAuth(db, req);
      const logId = Number(logDelMatch[1]);
      const del = db.prepare('DELETE FROM nutrition_logs WHERE id = ? AND user_id = ?').run(logId, user.id);
      if (del.changes === 0) throw new HttpError(404, 'Không tìm thấy bản ghi bữa ăn.');
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'PUT' && path === '/api/nutrition/water') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const logDate = validIsoDate(body.date);
      const existing = db.prepare('SELECT ml FROM water_logs WHERE user_id = ? AND log_date = ?').get(user.id, logDate);
      const cur = existing ? existing.ml : 0;
      const nextMl = body.deltaMl !== undefined
        ? Math.max(0, cur + Number(body.deltaMl || 0))
        : Math.max(0, Number(body.ml || 0));

      db.prepare(`
        INSERT INTO water_logs (user_id, log_date, ml) VALUES (?, ?, ?)
        ON CONFLICT(user_id, log_date) DO UPDATE SET ml = excluded.ml
      `).run(user.id, logDate, Math.round(nextMl));

      return sendJson(res, 200, { date: logDate, waterMl: Math.round(nextMl) });
    }

    // --- SPLITS & WORKOUT PLANS ---
    if (method === 'POST' && path === '/api/splits/generate') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const profile = getProfileForUser(db, user.id);
      const generated = buildSplitTemplate({
        daysPerWeek: body.daysPerWeek ?? profile.days_per_week,
        experience: body.experience ?? profile.experience,
        goal: body.goal ?? profile.goal,
        equipment: body.equipment ?? profile.equipment,
        splitType: body.splitType ?? 'auto',
      });
      return sendJson(res, 200, { plan: generated });
    }

    if (method === 'GET' && path === '/api/plans') {
      const user = requireAuth(db, req);
      const rows = db.prepare('SELECT * FROM workout_plans WHERE user_id = ? ORDER BY is_active DESC, id DESC').all(user.id);
      const plans = rows.map(enrichPlan);
      const activePlan = plans.find((p) => p.isActive) || plans[0] || null;
      return sendJson(res, 200, { plans, activePlan });
    }

    if (method === 'POST' && path === '/api/plans') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const name = String(body.name || 'Lịch tập cá nhân').trim().slice(0, 80);
      const splitType = String(body.splitType || 'custom');
      const days = Array.isArray(body.days) ? body.days : [];
      if (days.length === 0) throw new HttpError(400, 'Lịch tập cần ít nhất 1 buổi tập.');

      db.exec('BEGIN');
      try {
        db.prepare('UPDATE workout_plans SET is_active = 0 WHERE user_id = ?').run(user.id);
        const ins = db.prepare(`
          INSERT INTO workout_plans (user_id, name, split_type, days_per_week, schedule_json, is_active)
          VALUES (?, ?, ?, ?, ?, 1)
        `).run(user.id, name, splitType, days.length, JSON.stringify(days));
        db.exec('COMMIT');
        const created = db.prepare('SELECT * FROM workout_plans WHERE id = ?').get(Number(ins.lastInsertRowid));
        return sendJson(res, 201, { plan: enrichPlan(created) });
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    }

    const planMatch = path.match(/^\/api\/plans\/(\d+)$/);
    if (method === 'PUT' && planMatch) {
      const user = requireAuth(db, req);
      const planId = Number(planMatch[1]);
      const existing = db.prepare('SELECT * FROM workout_plans WHERE id = ? AND user_id = ?').get(planId, user.id);
      if (!existing) throw new HttpError(404, 'Không tìm thấy lịch tập.');

      const body = await readJsonBody(req);
      const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 80) : existing.name;
      const days = Array.isArray(body.days) ? body.days : JSON.parse(existing.schedule_json);
      const makeActive = body.isActive === undefined ? Boolean(existing.is_active) : Boolean(body.isActive);

      db.exec('BEGIN');
      try {
        if (makeActive) {
          db.prepare('UPDATE workout_plans SET is_active = 0 WHERE user_id = ?').run(user.id);
        }
        db.prepare(`
          UPDATE workout_plans
          SET name = ?, days_per_week = ?, schedule_json = ?, is_active = ?, updated_at = datetime('now')
          WHERE id = ? AND user_id = ?
        `).run(name, days.length, JSON.stringify(days), makeActive ? 1 : 0, planId, user.id);
        db.exec('COMMIT');
        const updated = db.prepare('SELECT * FROM workout_plans WHERE id = ?').get(planId);
        return sendJson(res, 200, { plan: enrichPlan(updated) });
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    }

    if (method === 'DELETE' && planMatch) {
      const user = requireAuth(db, req);
      const planId = Number(planMatch[1]);
      const del = db.prepare('DELETE FROM workout_plans WHERE id = ? AND user_id = ?').run(planId, user.id);
      if (del.changes === 0) throw new HttpError(404, 'Không tìm thấy lịch tập.');
      return sendJson(res, 200, { ok: true });
    }

    // --- WORKOUT LOGS & PRs ---
    if (method === 'GET' && path === '/api/workouts') {
      const user = requireAuth(db, req);
      const rows = db.prepare(`
        SELECT id, plan_id, day_name, session_date, duration_min, total_volume_kg, notes, entries_json, created_at
        FROM workout_sessions
        WHERE user_id = ?
        ORDER BY session_date DESC, id DESC
        LIMIT 50
      `).all(user.id);

      const personalRecords = {};
      const sessions = rows.map((r) => {
        let entries = [];
        try {
          entries = JSON.parse(r.entries_json);
        } catch {
          entries = [];
        }
        for (const entry of entries) {
          for (const s of entry.sets || []) {
            const e1rm = calculateEpley1RM(s.weightKg, s.reps);
            if (e1rm > 0) {
              const prev = personalRecords[entry.exerciseId];
              if (!prev || e1rm > prev.best1RM) {
                const meta = EXERCISE_BY_ID.get(entry.exerciseId);
                personalRecords[entry.exerciseId] = {
                  exerciseId: entry.exerciseId,
                  name: entry.name || meta?.viName || entry.exerciseId,
                  best1RM: e1rm,
                  weightKg: Number(s.weightKg),
                  reps: Number(s.reps),
                  date: r.session_date,
                };
              }
            }
          }
        }
        return {
          id: r.id,
          planId: r.plan_id,
          dayName: r.day_name,
          sessionDate: r.session_date,
          durationMin: r.duration_min,
          totalVolumeKg: r.total_volume_kg,
          notes: r.notes,
          entries,
          createdAt: r.created_at,
        };
      });

      return sendJson(res, 200, {
        sessions,
        personalRecords: Object.values(personalRecords).sort((a, b) => b.best1RM - a.best1RM),
      });
    }

    if (method === 'POST' && path === '/api/workouts') {
      const user = requireAuth(db, req);
      const body = await readJsonBody(req);
      const dayName = String(body.dayName || 'Buổi tập tự do').trim().slice(0, 80);
      const sessionDate = validIsoDate(body.sessionDate);
      const durationMin = Math.max(1, Math.min(360, Math.round(Number(body.durationMin) || 45)));
      const notes = String(body.notes || '').trim().slice(0, 500);
      const rawEntries = Array.isArray(body.entries) ? body.entries : [];

      if (rawEntries.length === 0) {
        throw new HttpError(400, 'Cần ít nhất 1 bài tập có set hợp lệ để lưu buổi tập.');
      }

      let totalVolumeKg = 0;
      const entries = rawEntries.map((entry) => {
        const sets = (Array.isArray(entry.sets) ? entry.sets : []).map((s) => {
          const weightKg = Math.max(0, Number(s.weightKg) || 0);
          const reps = Math.max(0, Math.round(Number(s.reps) || 0));
          const rpe = s.rpe !== undefined && s.rpe !== null ? Number(s.rpe) : null;
          totalVolumeKg += weightKg * reps;
          return { weightKg, reps, rpe };
        }).filter((s) => s.reps > 0);
        return {
          exerciseId: String(entry.exerciseId || ''),
          name: String(entry.name || ''),
          sets,
        };
      }).filter((e) => e.sets.length > 0);

      if (entries.length === 0) {
        throw new HttpError(400, 'Hãy nhập ít nhất 1 set có số rep > 0.');
      }

      totalVolumeKg = Math.round(totalVolumeKg * 10) / 10;

      let planId = body.planId ? Number(body.planId) : null;
      if (planId) {
        const ownsPlan = db.prepare('SELECT id FROM workout_plans WHERE id = ? AND user_id = ?').get(planId, user.id);
        if (!ownsPlan) planId = null;
      }

      const ins = db.prepare(`
        INSERT INTO workout_sessions (user_id, plan_id, day_name, session_date, duration_min, total_volume_kg, notes, entries_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(user.id, planId, dayName, sessionDate, durationMin, totalVolumeKg, notes, JSON.stringify(entries));

      return sendJson(res, 201, {
        session: {
          id: Number(ins.lastInsertRowid),
          planId,
          dayName,
          sessionDate,
          durationMin,
          totalVolumeKg,
          notes,
          entries,
        },
      });
    }

    const workoutMatch = path.match(/^\/api\/workouts\/(\d+)$/);
    if (method === 'DELETE' && workoutMatch) {
      const user = requireAuth(db, req);
      const id = Number(workoutMatch[1]);
      const del = db.prepare('DELETE FROM workout_sessions WHERE id = ? AND user_id = ?').run(id, user.id);
      if (del.changes === 0) throw new HttpError(404, 'Không tìm thấy buổi tập.');
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 404, { error: 'API endpoint không tồn tại.' });
  } catch (err) {
    if (err instanceof HttpError) {
      return sendJson(res, err.status, { error: err.message });
    }
    console.error('[API Error]', err);
    return sendJson(res, 500, { error: 'Lỗi hệ thống nội bộ.' });
  }
}
