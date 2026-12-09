import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.js';

let server;
let baseUrl;

async function reqJson(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  const app = createAppServer({ dbPath: ':memory:', seed: true });
  server = app.server;
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('Multi-User GymCoach API Integration', () => {
  it('serves health check, seeded demo list, and protects private routes', async () => {
    const health = await reqJson('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.ok, true);

    const demos = await reqJson('/api/demo-accounts');
    assert.equal(demos.status, 200);
    assert.equal(demos.data.accounts.length, 2);

    const unauth = await reqJson('/api/profile');
    assert.equal(unauth.status, 401);
  });

  it('registers multiple users, enforces strict per-user data isolation, and rejects cross-user edits', async () => {
    // Register User A
    const regA = await reqJson('/api/auth/register', {
      method: 'POST',
      body: {
        username: 'anh_operator',
        displayName: 'Anh Operator',
        password: 'password123',
        profile: { sex: 'male', heightCm: 175, weightKg: 76, goal: 'cut', daysPerWeek: 4 },
      },
    });
    assert.equal(regA.status, 201);
    const tokenA = regA.data.token;
    assert.ok(tokenA);
    assert.equal(regA.data.profile.goal, 'cut');

    // Reject duplicate username
    const dup = await reqJson('/api/auth/register', {
      method: 'POST',
      body: { username: 'anh_operator', displayName: 'Dup', password: 'password123' },
    });
    assert.equal(dup.status, 409);

    // Register User B
    const regB = await reqJson('/api/auth/register', {
      method: 'POST',
      body: {
        username: 'ban_tap_b',
        displayName: 'Bạn B',
        password: 'password123',
        profile: { sex: 'female', heightCm: 162, weightKg: 54, goal: 'bulk', daysPerWeek: 3 },
      },
    });
    assert.equal(regB.status, 201);
    const tokenB = regB.data.token;

    // User A creates custom food, logs meal, water, custom split, and workout session
    const customFood = await reqJson('/api/foods', {
      method: 'POST',
      token: tokenA,
      body: { name: 'Cơm ức gà đặc biệt', servingGrams: 300, kcal: 150, protein: 18, carbs: 16, fat: 2 },
    });
    assert.equal(customFood.status, 201);

    const mealA = await reqJson('/api/nutrition/logs', {
      method: 'POST',
      token: tokenA,
      body: {
        date: '2026-12-03',
        mealSlot: 'Bữa trưa',
        foodId: customFood.data.food.id,
        grams: 300,
      },
    });
    assert.equal(mealA.status, 201);
    assert.equal(mealA.data.log.kcal, 450);

    const waterA = await reqJson('/api/nutrition/water', {
      method: 'PUT',
      token: tokenA,
      body: { date: '2026-12-03', deltaMl: 750 },
    });
    assert.equal(waterA.status, 200);
    assert.equal(waterA.data.waterMl, 750);

    const workoutA = await reqJson('/api/workouts', {
      method: 'POST',
      token: tokenA,
      body: {
        dayName: 'Upper 1',
        sessionDate: '2026-12-03',
        durationMin: 55,
        entries: [
          {
            exerciseId: 'barbell-bench-press',
            name: 'Đẩy ngực ngang thanh đòn',
            sets: [
              { weightKg: 80, reps: 8, rpe: 8.5 },
              { weightKg: 80, reps: 8, rpe: 9 },
            ],
          },
        ],
      },
    });
    assert.equal(workoutA.status, 201);
    assert.equal(workoutA.data.session.totalVolumeKg, 1280);

    // Verify User B sees ZERO of User A's records
    const nutB = await reqJson('/api/nutrition/logs?date=2026-12-03', { token: tokenB });
    assert.equal(nutB.status, 200);
    assert.equal(nutB.data.logs.length, 0);
    assert.equal(nutB.data.waterMl, 0);

    const foodsB = await reqJson('/api/foods', { token: tokenB });
    assert.equal(foodsB.data.foods.some((f) => f.name === 'Cơm ức gà đặc biệt'), false);

    const workoutsB = await reqJson('/api/workouts', { token: tokenB });
    assert.equal(workoutsB.data.sessions.length, 0);
    assert.equal(workoutsB.data.personalRecords.length, 0);

    // Verify User B CANNOT delete User A's meal or workout
    const attackMeal = await reqJson(`/api/nutrition/logs/${mealA.data.log.id}`, {
      method: 'DELETE',
      token: tokenB,
    });
    assert.equal(attackMeal.status, 404);

    const attackWorkout = await reqJson(`/api/workouts/${workoutA.data.session.id}`, {
      method: 'DELETE',
      token: tokenB,
    });
    assert.equal(attackWorkout.status, 404);

    // Verify User A still owns their workout & PR
    const workoutsA = await reqJson('/api/workouts', { token: tokenA });
    assert.equal(workoutsA.data.sessions.length, 1);
    assert.equal(workoutsA.data.personalRecords[0].best1RM, 101.3);
  });

  it('validates login credentials and invalidates session on logout', async () => {
    const badLogin = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'minh_cut', password: 'wrong' },
    });
    assert.equal(badLogin.status, 401);

    const okLogin = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'minh_cut', password: 'demo1234' },
    });
    assert.equal(okLogin.status, 200);
    const token = okLogin.data.token;

    const logout = await reqJson('/api/auth/logout', { method: 'POST', token });
    assert.equal(logout.status, 200);

    const afterLogout = await reqJson('/api/auth/me', { token });
    assert.equal(afterLogout.status, 401);
  });

  it('serves PWA manifest, service worker, and PNG app icons with proper headers', async () => {
    const manifestRes = await fetch(`${baseUrl}/manifest.webmanifest`);
    assert.equal(manifestRes.status, 200);
    assert.match(manifestRes.headers.get('content-type') || '', /application\/manifest\+json/);
    const manifest = await manifestRes.json();
    assert.equal(manifest.display, 'standalone');
    assert.ok(manifest.icons.some((i) => i.sizes === '192x192' && i.type === 'image/png'));
    assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.type === 'image/png'));

    const swRes = await fetch(`${baseUrl}/sw.js`);
    assert.equal(swRes.status, 200);
    assert.equal(swRes.headers.get('cache-control'), 'no-cache');

    for (const iconPath of ['/icons/icon-180.png', '/icons/icon-192.png', '/icons/icon-512.png']) {
      const iconRes = await fetch(`${baseUrl}${iconPath}`);
      assert.equal(iconRes.status, 200);
      assert.equal(iconRes.headers.get('content-type'), 'image/png');
      const buf = Buffer.from(await iconRes.arrayBuffer());
      assert.deepEqual(Array.from(buf.subarray(0, 4)), [137, 80, 78, 71]);
    }
  });

  it('enriches exercises with biomechanics details and isolates custom exercise videos per user', async () => {
    const loginMinh = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'minh_cut', password: 'demo1234' },
    });
    const loginHung = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'hung_bulk', password: 'demo1234' },
    });

    const exRes = await reqJson('/api/exercises', { token: loginMinh.data.token });
    assert.equal(exRes.status, 200);
    assert.equal(exRes.data.exercises.length, 36);
    for (const ex of exRes.data.exercises) {
      assert.ok(ex.tempo, `Missing tempo for ${ex.id}`);
      assert.ok(ex.breathing, `Missing breathing for ${ex.id}`);
      assert.ok(ex.animationKey, `Missing animationKey for ${ex.id}`);
      assert.ok(Array.isArray(ex.fixes), `Missing fixes for ${ex.id}`);
    }

    const saveVid = await reqJson('/api/exercises/barbell-bench-press/video', {
      method: 'PUT',
      token: loginMinh.data.token,
      body: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: 'Bench Form' },
    });
    assert.equal(saveVid.status, 200);

    const minhAfter = await reqJson('/api/exercises', { token: loginMinh.data.token });
    const hungAfter = await reqJson('/api/exercises', { token: loginHung.data.token });
    assert.equal(
      minhAfter.data.exercises.find((e) => e.id === 'barbell-bench-press').customVideo.url,
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    );
    assert.equal(
      hungAfter.data.exercises.find((e) => e.id === 'barbell-bench-press').customVideo,
      null
    );

    const delVid = await reqJson('/api/exercises/barbell-bench-press/video', {
      method: 'DELETE',
      token: loginMinh.data.token,
    });
    assert.equal(delVid.status, 200);

    const travRes = await fetch(`${baseUrl}/media/videos/..%2Fpackage.json`);
    assert.equal(travRes.status, 403);
    const missingVid = await fetch(`${baseUrl}/media/videos/nonexistent.mp4`);
    assert.equal(missingVid.status, 404);
  });

  it('supports dot/hyphen usernames, password change, and plan update/delete lifecycle', async () => {
    const badSpace = await reqJson('/api/auth/register', {
      method: 'POST',
      body: { username: 'ten co dau cach', displayName: 'Invalid', password: 'password123' },
    });
    assert.equal(badSpace.status, 400);

    const reg = await reqJson('/api/auth/register', {
      method: 'POST',
      body: {
        username: 'anh.thong-99',
        displayName: 'Anh Thông 99',
        password: 'oldpass123',
        profile: { sex: 'male', age: 29, heightCm: 174, weightKg: 74, goal: 'cut', daysPerWeek: 4, equipment: 'dumbbells' },
      },
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.data.profile.age, 29);
    assert.equal(reg.data.profile.equipment, 'dumbbells');

    const badPass = await reqJson('/api/auth/password', {
      method: 'PUT',
      token: reg.data.token,
      body: { currentPassword: 'wrong', newPassword: 'newpass123' },
    });
    assert.equal(badPass.status, 401);

    const okPass = await reqJson('/api/auth/password', {
      method: 'PUT',
      token: reg.data.token,
      body: { currentPassword: 'oldpass123', newPassword: 'newpass123' },
    });
    assert.equal(okPass.status, 200);

    const oldLogin = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'anh.thong-99', password: 'oldpass123' },
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'anh.thong-99', password: 'newpass123' },
    });
    assert.equal(newLogin.status, 200);

    const plansBefore = await reqJson('/api/plans', { token: newLogin.data.token });
    const planId = plansBefore.data.activePlan.id;
    const updPlan = await reqJson(`/api/plans/${planId}`, {
      method: 'PUT',
      token: newLogin.data.token,
      body: { name: 'Lịch Tạ Đơn Tối Ưu', isActive: true },
    });
    assert.equal(updPlan.status, 200);
    assert.equal(updPlan.data.plan.name, 'Lịch Tạ Đơn Tối Ưu');
  });

  it('serves real-person photos and detailed muscle anatomy for every exercise', async () => {
    const login = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'minh_cut', password: 'demo1234' },
    });
    const exRes = await reqJson('/api/exercises', { token: login.data.token });
    for (const ex of exRes.data.exercises) {
      assert.equal(ex.photos.length, 2, `Thiếu 2 ảnh cho ${ex.id}`);
      assert.ok(ex.detailMuscles.primary.length > 0, `Thiếu cơ chính chi tiết cho ${ex.id}`);
    }

    const img = await fetch(`${baseUrl}${exRes.data.exercises[0].photos[0]}`);
    assert.equal(img.status, 200);
    assert.equal(img.headers.get('content-type'), 'image/jpeg');
    const bytes = Buffer.from(await img.arrayBuffer());
    assert.deepEqual(Array.from(bytes.subarray(0, 2)), [0xff, 0xd8]);

    const muscles = await reqJson('/api/muscles');
    assert.equal(muscles.status, 200);
    const groupIds = exRes.data.muscleGroups.map((m) => m.id);
    for (const id of groupIds) {
      const info = muscles.data.anatomy[id];
      assert.ok(info && info.parts.length >= 2, `Thiếu giải phẫu cho nhóm ${id}`);
      for (const part of info.parts) {
        for (const exId of part.exercises) {
          assert.ok(exRes.data.exercises.some((e) => e.id === exId), `Bài ${exId} không tồn tại`);
        }
      }
    }
  });

  it('serves 3D écorché model, Three.js modules, 14 posture plates, and valid mesh IDs for all 36 exercises', async () => {
    const login = await reqJson('/api/auth/login', {
      method: 'POST',
      body: { username: 'minh_cut', password: 'demo1234' },
    });
    const exRes = await reqJson('/api/exercises', { token: login.data.token });
    assert.equal(exRes.data.exercises.length, 36);

    const glbRes = await fetch(`${baseUrl}/media/anatomy3d/muscles.glb`);
    assert.equal(glbRes.status, 200);
    assert.equal(glbRes.headers.get('content-type'), 'model/gltf-binary');
    const glbBuf = Buffer.from(await glbRes.arrayBuffer());
    assert.equal(glbBuf.readUInt32LE(0), 0x46546c67);
    const jsonLen = glbBuf.readUInt32LE(12);
    const gltf = JSON.parse(glbBuf.subarray(20, 20 + jsonLen).toString('utf8'));
    const nodeNames = new Set((gltf.nodes || []).map((n) => n.name).filter(Boolean));

    const plateUrls = new Set();
    for (const ex of exRes.data.exercises) {
      const a = ex.anatomy3d;
      assert.ok(a, `Thiếu anatomy3d cho ${ex.id}`);
      assert.ok(Array.isArray(a.primaryMeshIds) && a.primaryMeshIds.length > 0, `Thiếu primaryMeshIds cho ${ex.id}`);
      assert.ok(Array.isArray(a.phases) && a.phases.length >= 3, `Thiếu phases cho ${ex.id}`);
      assert.ok(Array.isArray(a.muscles) && a.muscles.length > 0, `Thiếu muscles cho ${ex.id}`);
      for (const meshId of [...a.primaryMeshIds, ...(a.secondaryMeshIds || [])]) {
        assert.ok(nodeNames.has(meshId), `Mesh "${meshId}" không tồn tại trong muscles.glb (bài ${ex.id})`);
      }
      if (a.plate) plateUrls.add(a.plate);
    }

    assert.equal(plateUrls.size, 14);
    for (const plateUrl of plateUrls) {
      const pRes = await fetch(`${baseUrl}${plateUrl}`);
      assert.equal(pRes.status, 200, `Plate ${plateUrl} không trả về 200`);
      assert.equal(pRes.headers.get('content-type'), 'image/jpeg');
      const buf = Buffer.from(await pRes.arrayBuffer());
      assert.deepEqual(Array.from(buf.subarray(0, 3)), [0xff, 0xd8, 0xff]);
    }

    for (const jsPath of [
      '/vendor/three/three.module.min.js',
      '/vendor/three/GLTFLoader.js',
      '/vendor/three/OrbitControls.js',
      '/vendor/three/BufferGeometryUtils.js',
    ]) {
      const jsRes = await fetch(`${baseUrl}${jsPath}`);
      assert.equal(jsRes.status, 200, `Thiếu vendor Three.js ${jsPath}`);
      assert.match(jsRes.headers.get('content-type') || '', /text\/javascript/);
    }
  });
});
