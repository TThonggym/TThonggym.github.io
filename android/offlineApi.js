import { EXERCISES, MUSCLE_GROUPS } from '../engine/data/exercises.js';
import { EXERCISE_DETAILS } from '../engine/data/exerciseDetails.js';
import { MUSCLE_ANATOMY, MUSCLE_VI } from '../engine/data/muscleAnatomy.js';
import { getAnatomy3dForExercise } from '../engine/data/anatomy3dMedia.js';
import { FOODS } from '../engine/data/foods.js';
import {
  calculateNutritionTargets,
  calculateMacrosForGrams,
  calculateEpley1RM,
} from '../engine/domain/nutrition.js';
import { buildSplitTemplate, analyzeWeeklyVolume, SPLIT_CATALOG } from '../engine/domain/splits.js';

const DB_KEY = 'ironlab_offline_db_v1';
const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));
const FOOD_BY_ID = new Map(FOODS.map((f) => [f.id, f]));

let mediaCache = null;
async function loadMediaJson() {
  if (mediaCache) return mediaCache;
  mediaCache = await fetch('/engine/data/exerciseMedia.json').then((r) => r.json()).catch(() => ({}));
  return mediaCache;
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function validIsoDate(val) {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : todayIso();
}

function makeDefaultUser(id, username, displayName, password, p = {}) {
  const profile = {
    user_id: id,
    sex: p.sex === 'female' ? 'female' : 'male',
    age: Math.min(85, Math.max(14, Number(p.age) || 25)),
    height_cm: Math.min(230, Math.max(120, Number(p.heightCm) || 172)),
    weight_kg: Math.min(250, Math.max(35, Number(p.weightKg) || 70)),
    body_fat_pct: p.bodyFatPct ? Number(p.bodyFatPct) : null,
    activity_level: p.activityLevel || 'moderate',
    goal: p.goal || 'recomp',
    experience: p.experience || 'intermediate',
    days_per_week: Math.min(7, Math.max(2, Number(p.daysPerWeek) || 4)),
    equipment: p.equipment || 'full_gym',
    meals_per_day: Math.min(6, Math.max(3, Number(p.mealsPerDay) || 4)),
  };
  return { id, username, displayName, password, profile };
}

function loadStore() {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // fall through to seed
    }
  }

  const demo1 = makeDefaultUser(1, 'minh_cut', 'Minh (Giảm mỡ 4 buổi)', 'demo1234', {
    sex: 'male', age: 27, heightCm: 173, weightKg: 78, goal: 'cut', daysPerWeek: 4,
  });
  const demo2 = makeDefaultUser(2, 'hung_bulk', 'Hùng (Tăng cơ 6 buổi PPL)', 'demo1234', {
    sex: 'male', age: 24, heightCm: 175, weightKg: 66, goal: 'bulk', daysPerWeek: 6,
  });

  const plan1 = buildSplitTemplate({ daysPerWeek: 4, experience: 'intermediate', goal: 'cut', equipment: 'full_gym' });
  const plan2 = buildSplitTemplate({ daysPerWeek: 6, experience: 'intermediate', goal: 'bulk', equipment: 'full_gym' });

  const seeded = {
    nextId: 100,
    currentUserId: null,
    users: [demo1, demo2],
    customFoods: [],
    nutritionLogs: [],
    waterLogs: [],
    plans: [
      { id: 1, userId: 1, name: plan1.name, splitType: plan1.splitType, daysPerWeek: plan1.daysPerWeek, days: plan1.days, isActive: true },
      { id: 2, userId: 2, name: plan2.name, splitType: plan2.splitType, daysPerWeek: plan2.daysPerWeek, days: plan2.days, isActive: true },
    ],
    workouts: [],
    exerciseVideos: [],
  };
  localStorage.setItem(DB_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveStore(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function requireUser(db) {
  const u = db.users.find((x) => x.id === db.currentUserId);
  if (!u) throw httpError(401, 'Vui lòng đăng nhập để tiếp tục.');
  return u;
}

function enrichPlan(row) {
  const catalog = SPLIT_CATALOG[row.splitType] || null;
  return {
    id: row.id,
    name: row.name,
    splitType: row.splitType,
    daysPerWeek: row.daysPerWeek,
    isActive: Boolean(row.isActive),
    rationale: catalog?.rationale || '',
    weekMap: catalog?.weekMap || null,
    days: row.days || [],
    volumeSummary: analyzeWeeklyVolume(row.days || []),
    updatedAt: row.updatedAt || new Date().toISOString(),
  };
}

export async function offlineApi(rawPath, options = {}) {
  const { method = 'GET', body = {} } = options;
  const url = new URL(rawPath, 'https://appassets.androidplatform.net');
  const path = url.pathname;
  const db = loadStore();

  if (method === 'GET' && path === '/api/health') {
    return { ok: true, mode: 'offline-android' };
  }

  if (method === 'GET' && path === '/api/demo-accounts') {
    return {
      accounts: db.users
        .filter((u) => u.username === 'minh_cut' || u.username === 'hung_bulk')
        .map((u) => ({ username: u.username, displayName: u.displayName })),
    };
  }

  if (method === 'POST' && path === '/api/auth/register') {
    const username = String(body.username || '').trim();
    const displayName = String(body.displayName || username).trim();
    const password = String(body.password || '');
    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
      throw httpError(400, 'Tên đăng nhập gồm 3-32 ký tự chữ không dấu, số hoặc dấu . _ - (không khoảng trắng).');
    }
    if (displayName.length < 2 || displayName.length > 50) {
      throw httpError(400, 'Tên hiển thị từ 2 đến 50 ký tự.');
    }
    if (password.length < 6) {
      throw httpError(400, 'Mật khẩu tối thiểu 6 ký tự.');
    }
    if (db.users.some((u) => u.username === username)) {
      throw httpError(409, 'Tên đăng nhập này đã tồn tại.');
    }
    const id = ++db.nextId;
    const newUser = makeDefaultUser(id, username, displayName, password, body.profile || {});
    db.users.push(newUser);
    const tpl = buildSplitTemplate({
      daysPerWeek: newUser.profile.days_per_week,
      experience: newUser.profile.experience,
      goal: newUser.profile.goal,
      equipment: newUser.profile.equipment,
    });
    db.plans.push({
      id: ++db.nextId,
      userId: id,
      name: tpl.name,
      splitType: tpl.splitType,
      daysPerWeek: tpl.daysPerWeek,
      days: tpl.days,
      isActive: true,
    });
    db.currentUserId = id;
    saveStore(db);
    return {
      user: { id, username, displayName },
      profile: newUser.profile,
      targets: calculateNutritionTargets(newUser.profile),
    };
  }

  if (method === 'POST' && path === '/api/auth/login') {
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const u = db.users.find((x) => x.username === username && x.password === password);
    if (!u) throw httpError(401, 'Sai tên đăng nhập hoặc mật khẩu.');
    db.currentUserId = u.id;
    saveStore(db);
    return {
      user: { id: u.id, username: u.username, displayName: u.displayName },
      profile: u.profile,
      targets: calculateNutritionTargets(u.profile),
    };
  }

  if (method === 'POST' && path === '/api/auth/logout') {
    db.currentUserId = null;
    saveStore(db);
    return { ok: true };
  }

  if (method === 'GET' && path === '/api/auth/me') {
    const u = requireUser(db);
    return {
      user: { id: u.id, username: u.username, displayName: u.displayName },
      profile: u.profile,
      targets: calculateNutritionTargets(u.profile),
    };
  }

  if (method === 'PUT' && path === '/api/auth/password') {
    const u = requireUser(db);
    if (String(body.currentPassword || '') !== u.password) {
      throw httpError(401, 'Mật khẩu hiện tại không đúng.');
    }
    const nextPass = String(body.newPassword || '');
    if (nextPass.length < 6) throw httpError(400, 'Mật khẩu mới tối thiểu 6 ký tự.');
    u.password = nextPass;
    saveStore(db);
    return { ok: true };
  }

  if (method === 'GET' && path === '/api/videos') {
    return { videos: [], videoDir: 'Offline trên điện thoại' };
  }

  if (method === 'GET' && path === '/api/muscles') {
    return { anatomy: MUSCLE_ANATOMY };
  }

  if (method === 'GET' && path === '/api/exercises') {
    const EXERCISE_MEDIA = await loadMediaJson();
    const uid = db.currentUserId;
    const customVids = new Map(
      db.exerciseVideos.filter((v) => v.userId === uid).map((v) => [v.exerciseId, { url: v.videoUrl, title: v.title }])
    );
    const items = EXERCISES.map((ex) => {
      const media = EXERCISE_MEDIA[ex.id];
      return {
        ...ex,
        ...(EXERCISE_DETAILS[ex.id] || {}),
        customVideo: customVids.get(ex.id) || null,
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
    return { muscleGroups: MUSCLE_GROUPS, exercises: items };
  }

  const exVideoMatch = path.match(/^\/api\/exercises\/([a-z0-9-]+)\/video$/);
  if (method === 'PUT' && exVideoMatch) {
    const u = requireUser(db);
    const exerciseId = exVideoMatch[1];
    const videoUrl = String(body.videoUrl || '').trim();
    const title = String(body.title || '').trim().slice(0, 80);
    if (!/^https?:\/\//i.test(videoUrl)) throw httpError(400, 'Link video phải bắt đầu bằng https:// hoặc http://.');
    db.exerciseVideos = db.exerciseVideos.filter((v) => !(v.userId === u.id && v.exerciseId === exerciseId));
    db.exerciseVideos.push({ userId: u.id, exerciseId, videoUrl, title });
    saveStore(db);
    return { customVideo: { url: videoUrl, title } };
  }
  if (method === 'DELETE' && exVideoMatch) {
    const u = requireUser(db);
    const exerciseId = exVideoMatch[1];
    db.exerciseVideos = db.exerciseVideos.filter((v) => !(v.userId === u.id && v.exerciseId === exerciseId));
    saveStore(db);
    return { ok: true };
  }

  if (method === 'GET' && path === '/api/profile') {
    const u = requireUser(db);
    return { profile: u.profile, targets: calculateNutritionTargets(u.profile) };
  }

  if (method === 'PUT' && path === '/api/profile') {
    const u = requireUser(db);
    if (typeof body.displayName === 'string' && body.displayName.trim().length >= 2) {
      u.displayName = body.displayName.trim().slice(0, 50);
    }
    const p = u.profile;
    p.sex = body.sex === 'female' ? 'female' : (body.sex === 'male' ? 'male' : p.sex);
    p.age = Math.min(85, Math.max(14, Number(body.age) || p.age));
    p.height_cm = Math.min(230, Math.max(120, Number(body.height_cm ?? body.heightCm) || p.height_cm));
    p.weight_kg = Math.min(250, Math.max(35, Number(body.weight_kg ?? body.weightKg) || p.weight_kg));
    const rawBf = body.body_fat_pct ?? body.bodyFatPct;
    p.body_fat_pct = rawBf === '' || rawBf === null ? null : (rawBf === undefined ? p.body_fat_pct : Math.min(60, Math.max(5, Number(rawBf))));
    p.activity_level = body.activity_level || body.activityLevel || p.activity_level;
    p.goal = body.goal || p.goal;
    p.experience = body.experience || p.experience;
    p.days_per_week = Math.min(7, Math.max(2, Number(body.days_per_week ?? body.daysPerWeek) || p.days_per_week));
    p.equipment = body.equipment || p.equipment;
    p.meals_per_day = Math.min(6, Math.max(3, Number(body.meals_per_day ?? body.mealsPerDay) || p.meals_per_day));
    if (body.avatarData !== undefined) {
      p.avatar_data = (body.avatarData === null || body.avatarData === '') ? null : String(body.avatarData).slice(0, 700000);
    }
    saveStore(db);
    return { user: { id: u.id, username: u.username, displayName: u.displayName }, profile: p, targets: calculateNutritionTargets(p) };
  }

  if (method === 'POST' && path === '/api/nutrition/preview') {
    requireUser(db);
    return { targets: calculateNutritionTargets(body) };
  }

  if (method === 'GET' && path === '/api/foods') {
    const u = requireUser(db);
    const customFoods = db.customFoods.filter((f) => f.userId === u.id).map((r) => ({
      ...r,
      id: `custom:${r.dbId}`,
      isCustom: true,
    }));
    return { foods: [...customFoods, ...FOODS] };
  }

  if (method === 'POST' && path === '/api/foods') {
    const u = requireUser(db);
    const name = String(body.name || '').trim();
    if (name.length < 2) throw httpError(400, 'Tên món ăn tối thiểu 2 ký tự.');
    const dbId = ++db.nextId;
    const item = {
      dbId,
      userId: u.id,
      name,
      category: 'Tự tạo',
      servingGrams: Math.max(1, Number(body.servingGrams) || 100),
      servingLabel: String(body.servingLabel || `${Math.max(1, Number(body.servingGrams) || 100)}g`).trim(),
      kcal: Math.max(0, Number(body.kcal) || 0),
      protein: Math.max(0, Number(body.protein) || 0),
      carbs: Math.max(0, Number(body.carbs) || 0),
      fat: Math.max(0, Number(body.fat) || 0),
    };
    db.customFoods.unshift(item);
    saveStore(db);
    return { food: { ...item, id: `custom:${dbId}`, isCustom: true } };
  }

  const customFoodMatch = path.match(/^\/api\/foods\/(\d+)$/);
  if (method === 'DELETE' && customFoodMatch) {
    const u = requireUser(db);
    const id = Number(customFoodMatch[1]);
    db.customFoods = db.customFoods.filter((f) => !(f.dbId === id && f.userId === u.id));
    saveStore(db);
    return { ok: true };
  }

  if (method === 'GET' && path === '/api/nutrition/logs') {
    const u = requireUser(db);
    const logDate = validIsoDate(url.searchParams.get('date'));
    const logs = db.nutritionLogs.filter((l) => l.userId === u.id && l.log_date === logDate);
    const totals = logs.reduce(
      (acc, item) => ({
        kcal: Math.round(acc.kcal + item.kcal),
        protein: Math.round((acc.protein + item.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
        fat: Math.round((acc.fat + item.fat) * 10) / 10,
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );
    const waterRow = db.waterLogs.find((w) => w.userId === u.id && w.log_date === logDate);
    return { date: logDate, logs, totals, waterMl: waterRow ? waterRow.ml : 0, targets: calculateNutritionTargets(u.profile) };
  }

  if (method === 'POST' && path === '/api/nutrition/logs') {
    const u = requireUser(db);
    const logDate = validIsoDate(body.date);
    const mealSlot = String(body.mealSlot || 'Bữa trưa').trim().slice(0, 40);
    const grams = Math.max(1, Number(body.grams) || 100);
    const foodId = String(body.foodId || 'manual');
    let foodObj = FOOD_BY_ID.get(foodId);
    if (!foodObj && foodId.startsWith('custom:')) {
      const dbId = Number(foodId.slice(7));
      foodObj = db.customFoods.find((f) => f.dbId === dbId && f.userId === u.id);
    }
    let foodName;
    let scaled;
    if (foodObj) {
      foodName = foodObj.name;
      scaled = calculateMacrosForGrams(foodObj, grams);
    } else {
      foodName = String(body.foodName || '').trim();
      if (!foodName) throw httpError(400, 'Chọn món ăn hoặc nhập tên món hợp lệ.');
      scaled = {
        grams,
        kcal: Math.max(0, Math.round(Number(body.kcal) || 0)),
        protein: Math.max(0, Math.round((Number(body.protein) || 0) * 10) / 10),
        carbs: Math.max(0, Math.round((Number(body.carbs) || 0) * 10) / 10),
        fat: Math.max(0, Math.round((Number(body.fat) || 0) * 10) / 10),
      };
    }
    const log = { id: ++db.nextId, userId: u.id, log_date: logDate, meal_slot: mealSlot, food_id: foodId, food_name: foodName, ...scaled };
    db.nutritionLogs.push(log);
    saveStore(db);
    return { log };
  }

  const logDelMatch = path.match(/^\/api\/nutrition\/logs\/(\d+)$/);
  if (method === 'DELETE' && logDelMatch) {
    const u = requireUser(db);
    const id = Number(logDelMatch[1]);
    db.nutritionLogs = db.nutritionLogs.filter((l) => !(l.id === id && l.userId === u.id));
    saveStore(db);
    return { ok: true };
  }

  if (method === 'PUT' && path === '/api/nutrition/water') {
    const u = requireUser(db);
    const logDate = validIsoDate(body.date);
    let row = db.waterLogs.find((w) => w.userId === u.id && w.log_date === logDate);
    const cur = row ? row.ml : 0;
    const nextMl = Math.round(body.deltaMl !== undefined ? Math.max(0, cur + Number(body.deltaMl || 0)) : Math.max(0, Number(body.ml || 0)));
    if (row) row.ml = nextMl;
    else db.waterLogs.push({ userId: u.id, log_date: logDate, ml: nextMl });
    saveStore(db);
    return { date: logDate, waterMl: nextMl };
  }

  if (method === 'POST' && path === '/api/splits/generate') {
    const u = requireUser(db);
    const generated = buildSplitTemplate({
      daysPerWeek: body.daysPerWeek ?? u.profile.days_per_week,
      experience: body.experience ?? u.profile.experience,
      goal: body.goal ?? u.profile.goal,
      equipment: body.equipment ?? u.profile.equipment,
      splitType: body.splitType ?? 'auto',
    });
    return { plan: generated };
  }

  if (method === 'GET' && path === '/api/plans') {
    const u = requireUser(db);
    const plans = db.plans.filter((p) => p.userId === u.id).map(enrichPlan);
    const activePlan = plans.find((p) => p.isActive) || plans[0] || null;
    return { plans, activePlan };
  }

  if (method === 'POST' && path === '/api/plans') {
    const u = requireUser(db);
    const days = Array.isArray(body.days) ? body.days : [];
    if (days.length === 0) throw httpError(400, 'Lịch tập cần ít nhất 1 buổi tập.');
    for (const p of db.plans) if (p.userId === u.id) p.isActive = false;
    const created = {
      id: ++db.nextId,
      userId: u.id,
      name: String(body.name || 'Lịch tập cá nhân').trim().slice(0, 80),
      splitType: String(body.splitType || 'custom'),
      daysPerWeek: days.length,
      days,
      isActive: true,
    };
    db.plans.unshift(created);
    saveStore(db);
    return { plan: enrichPlan(created) };
  }

  const planMatch = path.match(/^\/api\/plans\/(\d+)$/);
  if (method === 'PUT' && planMatch) {
    const u = requireUser(db);
    const planId = Number(planMatch[1]);
    const existing = db.plans.find((p) => p.id === planId && p.userId === u.id);
    if (!existing) throw httpError(404, 'Không tìm thấy lịch tập.');
    if (typeof body.name === 'string' && body.name.trim()) existing.name = body.name.trim().slice(0, 80);
    if (Array.isArray(body.days)) {
      existing.days = body.days;
      existing.daysPerWeek = body.days.length;
    }
    if (body.isActive !== undefined) {
      if (body.isActive) for (const p of db.plans) if (p.userId === u.id) p.isActive = false;
      existing.isActive = Boolean(body.isActive);
    }
    saveStore(db);
    return { plan: enrichPlan(existing) };
  }

  if (method === 'DELETE' && planMatch) {
    const u = requireUser(db);
    const planId = Number(planMatch[1]);
    db.plans = db.plans.filter((p) => !(p.id === planId && p.userId === u.id));
    saveStore(db);
    return { ok: true };
  }

  if (method === 'GET' && path === '/api/workouts') {
    const u = requireUser(db);
    const rows = db.workouts.filter((w) => w.userId === u.id).slice(0, 50);
    const personalRecords = {};
    for (const r of rows) {
      for (const entry of r.entries || []) {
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
                date: r.sessionDate,
              };
            }
          }
        }
      }
    }
    return { sessions: rows, personalRecords: Object.values(personalRecords).sort((a, b) => b.best1RM - a.best1RM) };
  }

  if (method === 'POST' && path === '/api/workouts') {
    const u = requireUser(db);
    const rawEntries = Array.isArray(body.entries) ? body.entries : [];
    let totalVolumeKg = 0;
    const entries = rawEntries.map((entry) => {
      const sets = (Array.isArray(entry.sets) ? entry.sets : []).map((s) => {
        const weightKg = Math.max(0, Number(s.weightKg) || 0);
        const reps = Math.max(0, Math.round(Number(s.reps) || 0));
        const rpe = s.rpe !== undefined && s.rpe !== null ? Number(s.rpe) : null;
        totalVolumeKg += weightKg * reps;
        return { weightKg, reps, rpe };
      }).filter((s) => s.reps > 0);
      return { exerciseId: String(entry.exerciseId || ''), name: String(entry.name || ''), sets };
    }).filter((e) => e.sets.length > 0);
    if (entries.length === 0) throw httpError(400, 'Hãy nhập ít nhất 1 set có số rep > 0.');
    const session = {
      id: ++db.nextId,
      userId: u.id,
      planId: body.planId ? Number(body.planId) : null,
      dayName: String(body.dayName || 'Buổi tập tự do').trim().slice(0, 80),
      sessionDate: validIsoDate(body.sessionDate),
      durationMin: Math.max(1, Math.min(360, Math.round(Number(body.durationMin) || 45))),
      totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
      notes: String(body.notes || '').trim().slice(0, 500),
      entries,
    };
    db.workouts.unshift(session);
    saveStore(db);
    return { session };
  }

  const workoutMatch = path.match(/^\/api\/workouts\/(\d+)$/);
  if (method === 'DELETE' && workoutMatch) {
    const u = requireUser(db);
    const id = Number(workoutMatch[1]);
    db.workouts = db.workouts.filter((w) => !(w.id === id && w.userId === u.id));
    saveStore(db);
    return { ok: true };
  }

  throw httpError(404, 'API endpoint không tồn tại.');
}
