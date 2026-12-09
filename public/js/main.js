import { api, esc } from './api.js';
import { icon } from './icons.js';
import { mountMotionPlayer } from './motionPlayer.js';
import { mountPhotoPlayer } from './photoPlayer.js';
import { renderAuthView } from './views/auth.js';
import { renderGuideView, getSelectedGuideExercise } from './views/guide.js';
import { renderNutritionView } from './views/nutrition.js';
import { renderSplitsView } from './views/splits.js';
import { renderWorkoutView, formatClock } from './views/workout.js';
import { renderProfileView } from './views/profile.js';

const today = () => new Date().toISOString().slice(0, 10);

const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

const state = {
  booting: true,
  theme: localStorage.getItem('ironlab_theme') || 'dark',
  installPrompt: null,
  isStandalone,
  isIos,
  tab: 'workout',
  authMode: 'login',
  authError: '',
  authLoading: false,
  loginUsername: '',
  registerDraft: {
    username: '',
    displayName: '',
    sex: 'male',
    age: 25,
    heightCm: 172,
    weightKg: 70,
    goal: 'recomp',
    daysPerWeek: 4,
    equipment: 'full_gym',
  },
  demoAccounts: [],
  user: null,
  profile: null,
  muscleGroups: [],
  exercises: [],
  localVideos: [],
  anatomy: {},
  foods: [],
  nutrition: { date: today(), logs: [], totals: { kcal: 0, protein: 0, carbs: 0, fat: 0 }, waterMl: 0, targets: null },
  nutritionPreview: null,
  nutritionDraft: { mealSlot: 'Bữa trưa', foodId: 'chicken-breast-cooked', grams: 150, search: '' },
  plans: [],
  activePlan: null,
  splitDraft: null,
  workouts: { sessions: [], personalRecords: [] },
  workoutDraft: { selectedDayIdx: 0, dayName: 'Buổi tập hôm nay', durationMin: 50, notes: '', entries: [] },
  guideFilter: { muscle: 'all', equipment: 'all', q: '', selectedId: null },
  guideMediaTab: 'motion',
  timer: { remainingSec: 90, running: false, intervalId: null },
};

let cleanupMotionPlayer = null;

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0b0f15' : '#f4f6f9');
  }
}

applyTheme(state.theme);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  state.installPrompt = e;
  if (!state.booting) render();
});

window.addEventListener('appinstalled', () => {
  state.installPrompt = null;
  state.isStandalone = true;
  toast('Đã cài đặt TThonggym thành ứng dụng!');
  render();
});

const rootEl = document.getElementById('app');
const toastRegion = document.getElementById('toast-region');

function toast(msg, kind = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  toastRegion.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [880, 1174].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.15);
    });
  } catch {
    // Ignore autoplay restrictions
  }
}

function startRestTimer(seconds) {
  stopRestTimer();
  state.timer.remainingSec = Math.max(5, Number(seconds) || 90);
  state.timer.running = true;
  updateClockDom();
  state.timer.intervalId = setInterval(() => {
    state.timer.remainingSec -= 1;
    if (state.timer.remainingSec <= 0) {
      state.timer.remainingSec = 0;
      stopRestTimer();
      playBeep();
      toast('Hết giờ nghỉ — vào set tiếp theo!', 'success');
    }
    updateClockDom();
  }, 1000);
}

function stopRestTimer() {
  if (state.timer.intervalId) {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  state.timer.running = false;
}

function updateClockDom() {
  const clockEl = document.getElementById('rest-clock-display');
  if (clockEl) {
    clockEl.textContent = formatClock(state.timer.remainingSec);
  }
}

function getInitialSetsForExercise(exerciseId, count, repRange) {
  const defaultReps = parseInt(repRange, 10) || 10;
  for (const session of state.workouts.sessions || []) {
    const found = (session.entries || []).find((e) => e.exerciseId === exerciseId);
    if (found && Array.isArray(found.sets) && found.sets.length > 0) {
      return Array.from({ length: count }, (_, idx) => {
        const prev = found.sets[Math.min(idx, found.sets.length - 1)];
        return {
          weightKg: Number(prev.weightKg) || 20,
          reps: Number(prev.reps) || defaultReps,
          rpe: prev.rpe ?? 8,
          done: false,
        };
      });
    }
  }
  return Array.from({ length: count }, () => ({
    weightKg: 20,
    reps: defaultReps,
    rpe: 8,
    done: false,
  }));
}

function loadDayIntoWorkoutDraft(dayIdx) {
  if (!state.activePlan || !state.activePlan.days[dayIdx]) return;
  const day = state.activePlan.days[dayIdx];
  state.workoutDraft.selectedDayIdx = dayIdx;
  state.workoutDraft.dayName = day.name;
  state.workoutDraft.durationMin = day.estimatedMin || 50;
  state.workoutDraft.entries = day.exercises.map((ex) => ({
    exerciseId: ex.exerciseId,
    name: ex.name,
    repRange: ex.repRange,
    restSec: ex.restSec,
    sets: getInitialSetsForExercise(ex.exerciseId, ex.sets, ex.repRange),
  }));
}

async function loadAuthenticatedData() {
  const meRes = await api('/api/auth/me');
  const [exRes, vidRes, anatRes, foodRes, nutRes, planRes, woRes] = await Promise.all([
    api('/api/exercises'),
    api('/api/videos').catch(() => ({ videos: [] })),
    api('/api/muscles').catch(() => ({ anatomy: {} })),
    api('/api/foods'),
    api(`/api/nutrition/logs?date=${encodeURIComponent(state.nutrition.date)}`),
    api('/api/plans'),
    api('/api/workouts'),
  ]);

  state.user = meRes.user;
  state.profile = meRes.profile;
  state.muscleGroups = exRes.muscleGroups;
  state.exercises = exRes.exercises;
  state.localVideos = vidRes.videos || [];
  state.anatomy = anatRes.anatomy || {};
  state.foods = foodRes.foods;
  state.nutrition = nutRes;
  state.nutritionPreview = null;
  if (state.foods.length > 0 && !state.foods.some((f) => f.id === state.nutritionDraft.foodId)) {
    state.nutritionDraft.foodId = state.foods[0].id;
    state.nutritionDraft.grams = state.foods[0].servingGrams;
  }
  state.plans = planRes.plans;
  state.activePlan = planRes.activePlan;
  state.splitDraft = planRes.activePlan ? structuredClone(planRes.activePlan) : null;
  state.workouts = woRes;

  if (state.activePlan && state.activePlan.days.length > 0 && state.workoutDraft.entries.length === 0) {
    loadDayIntoWorkoutDraft(0);
  }
}

async function boot() {
  try {
    await loadAuthenticatedData();
  } catch {
    state.user = null;
    try {
      const demo = await api('/api/demo-accounts');
      state.demoAccounts = demo.accounts || [];
    } catch {
      state.demoAccounts = [];
    }
  } finally {
    state.booting = false;
    render();
  }
}

function render() {
  if (cleanupMotionPlayer) {
    cleanupMotionPlayer();
    cleanupMotionPlayer = null;
  }

  if (!state.user) {
    rootEl.innerHTML = renderAuthView({
      mode: state.authMode,
      demoAccounts: state.demoAccounts,
      error: state.authError,
      loading: state.authLoading,
      canInstallPwa: Boolean(state.installPrompt),
      showIosHint: state.isIos && !state.isStandalone,
      registerDraft: state.registerDraft,
      loginUsername: state.loginUsername,
    });
    return;
  }

  const navItems = [
    { id: 'workout', label: 'Tập hôm nay', icon: 'dumbbell' },
    { id: 'guide', label: 'Hướng dẫn tập', icon: 'book' },
    { id: 'nutrition', label: 'Dinh dưỡng', icon: 'flame' },
    { id: 'splits', label: 'Chia lịch tập', icon: 'calendar' },
    { id: 'profile', label: 'Hồ sơ', icon: 'user' },
  ];

  const titles = {
    workout: 'Buổi tập hôm nay & Kỷ lục',
    guide: 'Thư viện hướng dẫn kỹ thuật Gym',
    nutrition: 'Tính toán dinh dưỡng & Nhật ký ăn uống',
    splits: 'Thiết kế & Chia lịch tập luyện',
    profile: 'Hồ sơ cá nhân & Tài khoản',
  };

  let bodyHtml = '';
  if (state.tab === 'workout') bodyHtml = renderWorkoutView(state);
  else if (state.tab === 'guide') bodyHtml = renderGuideView(state);
  else if (state.tab === 'nutrition') bodyHtml = renderNutritionView(state);
  else if (state.tab === 'splits') bodyHtml = renderSplitsView(state);
  else if (state.tab === 'profile') bodyHtml = renderProfileView(state);

  rootEl.innerHTML = `
    <div class="workspace">
      <aside class="sidebar">
        <div>
          <div class="brand-mark">
            <span class="brand-badge">${icon('dumbbell', 18)}</span>
            <span>TThonggym</span>
          </div>
          <nav class="nav-list" aria-label="Điều hướng chính">
            ${navItems.map((item) => `
              <button type="button" class="nav-item ${state.tab === item.id ? 'active' : ''}" data-nav-tab="${item.id}">
                ${icon(item.icon, 18)}
                <span>${item.label}</span>
              </button>
            `).join('')}
          </nav>
        </div>

        <div class="sidebar-footer">
          <div class="user-chip">
            <div class="user-chip-row">
              ${state.profile?.avatar_data ? `<img class="user-chip-avatar" src="${esc(state.profile.avatar_data)}" alt="">` : ''}
              <div style="min-width:0">
                <strong>${esc(state.user.displayName)}</strong>
                <span>@${esc(state.user.username)}</span>
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-logout-sidebar" style="justify-content:flex-start">
            ${icon('logout', 16)} Đổi tài khoản
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <h1 class="topbar-title">${titles[state.tab]}</h1>
          <div class="topbar-actions">
            ${state.installPrompt ? `
              <button type="button" class="btn btn-primary btn-sm" id="btn-install-pwa">
                ${icon('download', 15)} <span>Cài app</span>
              </button>
            ` : (state.isIos && !state.isStandalone ? `
              <button type="button" class="btn btn-sm" id="btn-ios-install-hint">
                ${icon('download', 15)} <span>Cài iPhone</span>
              </button>
            ` : '')}
            <button type="button" class="btn btn-sm" id="btn-toggle-theme" title="Đổi giao diện Sáng / Tối">
              ${icon(state.theme === 'dark' ? 'sun' : 'moon', 15)}
              <span>${state.theme === 'dark' ? 'Nền sáng' : 'Nền tối'}</span>
            </button>
          </div>
        </header>

        <main class="content-wrap">
          ${bodyHtml}
        </main>
      </div>
    </div>

    <nav class="mobile-nav" aria-label="Điều hướng di động">
      ${navItems.map((item) => `
        <button type="button" class="${state.tab === item.id ? 'active' : ''}" data-nav-tab="${item.id}">
          ${icon(item.icon, 18)}
          <span>${item.label}</span>
        </button>
      `).join('')}
    </nav>
  `;

  if (state.tab === 'guide' && state.guideMediaTab === 'photo') {
    const photoRoot = document.getElementById('photo-player-root');
    if (photoRoot) {
      cleanupMotionPlayer = mountPhotoPlayer(photoRoot);
    }
  } else if (state.tab === 'guide' && state.guideMediaTab === 'motion') {
    const motionRoot = document.getElementById('motion-player-root');
    const { selected } = getSelectedGuideExercise(state);
    if (motionRoot && selected) {
      cleanupMotionPlayer = mountMotionPlayer(motionRoot, selected);
    }
  }
}

function recalcDraftVolume() {
  if (!state.splitDraft) return;
  const exMap = new Map(state.exercises.map((e) => [e.id, e]));
  const counts = {};
  for (const day of state.splitDraft.days) {
    for (const item of day.exercises) {
      const ex = exMap.get(item.exerciseId);
      if (!ex) continue;
      const sets = Number(item.sets) || 0;
      counts[ex.primaryMuscle] = (counts[ex.primaryMuscle] || 0) + sets;
      for (const sec of ex.secondaryMuscles || []) {
        counts[sec] = (counts[sec] || 0) + sets * 0.5;
      }
    }
  }
  state.splitDraft.volumeSummary = Object.entries(counts)
    .map(([muscle, raw]) => {
      const weeklySets = Math.round(raw * 10) / 10;
      let zone = 'optimal';
      if (weeklySets < 6) zone = 'low';
      else if (weeklySets < 10) zone = 'maintenance';
      else if (weeklySets > 22) zone = 'high';
      return { muscle, weeklySets, zone };
    })
    .sort((a, b) => b.weeklySets - a.weeklySets);
}

async function logoutUser() {
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch {
    // Ignore logout errors
  }
  stopRestTimer();
  state.user = null;
  state.tab = 'workout';
  state.authError = '';
  state.workoutDraft.entries = [];
  const demo = await api('/api/demo-accounts').catch(() => ({ accounts: [] }));
  state.demoAccounts = demo.accounts || [];
  render();
}

// --- GLOBAL EVENT DELEGATION ---
rootEl.addEventListener('click', async (e) => {
  const target = e.target;

  // Auth mode tabs
  const authTab = target.closest('[data-auth-tab]');
  if (authTab) {
    state.authMode = authTab.dataset.authTab;
    state.authError = '';
    render();
    return;
  }

  // Quick Demo Login
  const demoBtn = target.closest('[data-demo-user]');
  if (demoBtn) {
    state.authLoading = true;
    state.authError = '';
    render();
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: { username: demoBtn.dataset.demoUser, password: 'demo1234' },
      });
      state.tab = 'workout';
      await loadAuthenticatedData();
      toast('Đăng nhập tài khoản mẫu thành công');
    } catch (err) {
      state.authError = err.message;
    } finally {
      state.authLoading = false;
      render();
    }
    return;
  }

  // Nav Tabs
  const navBtn = target.closest('[data-nav-tab]');
  if (navBtn) {
    state.tab = navBtn.dataset.navTab;
    render();
    return;
  }

  // PWA Install / iOS Hint
  if (target.closest('#btn-install-pwa') && state.installPrompt) {
    const promptEvent = state.installPrompt;
    state.installPrompt = null;
    await promptEvent.prompt();
    await promptEvent.userChoice.catch(() => null);
    render();
    return;
  }

  if (target.closest('#btn-ios-install-hint')) {
    toast('Safari: bấm biểu tượng Chia sẻ (Share) rồi chọn "Thêm vào Màn hình chính".');
    return;
  }

  // Theme Toggle
  if (target.closest('#btn-toggle-theme')) {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('ironlab_theme', state.theme);
    applyTheme(state.theme);
    render();
    return;
  }

  // Logout
  if (target.closest('#btn-logout-sidebar') || target.closest('#btn-profile-logout')) {
    await logoutUser();
    return;
  }

  // Profile avatar pick / clear
  if (target.closest('#btn-pick-avatar')) {
    document.getElementById('pf-avatar-file')?.click();
    return;
  }
  if (target.closest('#btn-clear-avatar')) {
    try {
      const res = await api('/api/profile', { method: 'PUT', body: { avatarData: '' } });
      state.profile = res.profile;
      toast('Đã xóa ảnh cá nhân');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Muscle Map SVG or Pill click
  const muscleZone = target.closest('[data-muscle]');
  if (muscleZone) {
    const clicked = muscleZone.dataset.muscle;
    state.guideFilter.muscle = state.guideFilter.muscle === clicked ? 'all' : clicked;
    state.guideFilter.selectedId = null;
    render();
    return;
  }
  const musclePill = target.closest('[data-guide-muscle]');
  if (musclePill) {
    state.guideFilter.muscle = musclePill.dataset.guideMuscle;
    state.guideFilter.selectedId = null;
    render();
    return;
  }

  // Select Exercise in Guide
  const exRow = target.closest('[data-select-exercise]');
  if (exRow) {
    state.guideFilter.selectedId = exRow.dataset.selectExercise;
    render();
    return;
  }

  // Guide media tab (motion vs video)
  const guideMediaBtn = target.closest('[data-guide-media-tab]');
  if (guideMediaBtn) {
    state.guideMediaTab = guideMediaBtn.dataset.guideMediaTab;
    render();
    return;
  }

  // Attach local video from D:\videogym to exercise
  const attachLocalBtn = target.closest('[data-attach-local-video]');
  if (attachLocalBtn) {
    const exId = attachLocalBtn.dataset.attachLocalVideo;
    try {
      const res = await api(`/api/exercises/${encodeURIComponent(exId)}/video`, {
        method: 'PUT',
        body: {
          videoUrl: attachLocalBtn.dataset.videoUrl,
          title: attachLocalBtn.dataset.videoName,
        },
      });
      const ex = state.exercises.find((item) => item.id === exId);
      if (ex) ex.customVideo = res.customVideo;
      toast('Đã gắn video từ D:\\videogym vào bài tập');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Remove attached video
  const delExVideoBtn = target.closest('[data-del-ex-video]');
  if (delExVideoBtn) {
    const exId = delExVideoBtn.dataset.delExVideo;
    try {
      await api(`/api/exercises/${encodeURIComponent(exId)}/video`, { method: 'DELETE' });
      const ex = state.exercises.find((item) => item.id === exId);
      if (ex) ex.customVideo = null;
      toast('Đã gỡ video đã gắn');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Quick train exercise from Guide -> Workout Tab
  const quickTrain = target.closest('[data-quick-train]');
  if (quickTrain) {
    const ex = state.exercises.find((item) => item.id === quickTrain.dataset.quickTrain);
    if (ex) {
      if (!state.workoutDraft.entries.some((item) => item.exerciseId === ex.id)) {
        state.workoutDraft.entries.push({
          exerciseId: ex.id,
          name: ex.viName,
          repRange: ex.repRange,
          restSec: ex.restSec,
          sets: Array.from({ length: ex.defaultSets }, () => ({
            weightKg: 20,
            reps: parseInt(ex.repRange, 10) || 10,
            rpe: 8,
            done: false,
          })),
        });
      }
      state.tab = 'workout';
      toast(`Đã thêm "${ex.viName}" vào buổi tập`);
      render();
    }
    return;
  }

  // Nutrition: Use 1 serving preset
  const servingBtn = target.closest('#btn-use-serving');
  if (servingBtn) {
    state.nutritionDraft.grams = Number(servingBtn.dataset.serving) || 100;
    render();
    return;
  }

  // Nutrition: Water delta
  const waterBtn = target.closest('[data-water-delta]');
  if (waterBtn) {
    try {
      const res = await api('/api/nutrition/water', {
        method: 'PUT',
        body: { date: state.nutrition.date, deltaMl: Number(waterBtn.dataset.waterDelta) },
      });
      state.nutrition.waterMl = res.waterMl;
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Nutrition: Delete custom food
  const delCustomFood = target.closest('[data-del-custom-food]');
  if (delCustomFood) {
    try {
      await api(`/api/foods/${delCustomFood.dataset.delCustomFood}`, { method: 'DELETE' });
      const foodRes = await api('/api/foods');
      state.foods = foodRes.foods;
      if (!state.foods.some((f) => f.id === state.nutritionDraft.foodId) && state.foods[0]) {
        state.nutritionDraft.foodId = state.foods[0].id;
        state.nutritionDraft.grams = state.foods[0].servingGrams;
      }
      toast('Đã xóa món ăn riêng');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Nutrition: Delete logged meal
  const delMeal = target.closest('[data-del-meal]');
  if (delMeal) {
    try {
      await api(`/api/nutrition/logs/${delMeal.dataset.delMeal}`, { method: 'DELETE' });
      state.nutrition = await api(`/api/nutrition/logs?date=${encodeURIComponent(state.nutrition.date)}`);
      toast('Đã xóa món khỏi nhật ký');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Nutrition: Preview button
  if (target.closest('#btn-preview-nutrition')) {
    const form = document.getElementById('nutrition-calc-form');
    if (form) {
      const fd = new FormData(form);
      try {
        const res = await api('/api/nutrition/preview', {
          method: 'POST',
          body: Object.fromEntries(fd.entries()),
        });
        state.nutritionPreview = res.targets;
        toast('Đã tính thử thông số mới (chưa lưu vào hồ sơ)');
        render();
      } catch (err) {
        toast(err.message, 'error');
      }
    }
    return;
  }

  // Splits: Activate saved plan
  const actPlan = target.closest('[data-activate-plan]');
  if (actPlan) {
    try {
      await api(`/api/plans/${actPlan.dataset.activatePlan}`, {
        method: 'PUT',
        body: { isActive: true },
      });
      const planRes = await api('/api/plans');
      state.plans = planRes.plans;
      state.activePlan = planRes.activePlan;
      state.splitDraft = structuredClone(planRes.activePlan);
      loadDayIntoWorkoutDraft(0);
      toast('Đã chuyển lịch tập đang áp dụng');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Splits: Delete non-active saved plan
  const delPlan = target.closest('[data-del-plan]');
  if (delPlan) {
    try {
      await api(`/api/plans/${delPlan.dataset.delPlan}`, { method: 'DELETE' });
      const planRes = await api('/api/plans');
      state.plans = planRes.plans;
      state.activePlan = planRes.activePlan;
      toast('Đã xóa lịch tập đã lưu');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Splits: Remove exercise from draft day
  const remPlanEx = target.closest('[data-remove-plan-ex]');
  if (remPlanEx && state.splitDraft) {
    const [dIdx, eIdx] = remPlanEx.dataset.removePlanEx.split(':').map(Number);
    state.splitDraft.days[dIdx].exercises.splice(eIdx, 1);
    recalcDraftVolume();
    render();
    return;
  }

  // Splits: Add exercise to draft day
  const addPlanEx = target.closest('[data-add-plan-ex]');
  if (addPlanEx && state.splitDraft) {
    const dIdx = Number(addPlanEx.dataset.addPlanEx);
    const sel = rootEl.querySelector(`[data-add-select="${dIdx}"]`);
    const ex = state.exercises.find((item) => item.id === sel?.value);
    if (ex) {
      state.splitDraft.days[dIdx].exercises.push({
        exerciseId: ex.id,
        name: ex.viName,
        enName: ex.name,
        primaryMuscle: ex.primaryMuscle,
        sets: ex.defaultSets,
        repRange: ex.repRange,
        restSec: ex.restSec,
        rpeTarget: ex.rpeTarget,
      });
      recalcDraftVolume();
      render();
    }
    return;
  }

  // Splits: Update existing saved plan in place
  if (target.closest('#btn-update-active-plan') && state.splitDraft && state.splitDraft.id) {
    try {
      const nameInput = document.getElementById('plan-name-input');
      const planName = nameInput?.value.trim() || state.splitDraft.name;
      await api(`/api/plans/${state.splitDraft.id}`, {
        method: 'PUT',
        body: {
          name: planName,
          days: state.splitDraft.days,
          isActive: true,
        },
      });
      const planRes = await api('/api/plans');
      state.plans = planRes.plans;
      state.activePlan = planRes.activePlan;
      state.splitDraft = structuredClone(planRes.activePlan);
      loadDayIntoWorkoutDraft(0);
      toast('Đã cập nhật lịch tập hiện tại!');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Splits: Save & Activate current draft as new plan
  if (target.closest('#btn-save-active-plan') && state.splitDraft) {
    try {
      const nameInput = document.getElementById('plan-name-input');
      const planName = nameInput?.value.trim() || state.splitDraft.name;
      await api('/api/plans', {
        method: 'POST',
        body: {
          name: planName,
          splitType: state.splitDraft.splitType || 'custom',
          days: state.splitDraft.days,
        },
      });
      const planRes = await api('/api/plans');
      state.plans = planRes.plans;
      state.activePlan = planRes.activePlan;
      state.splitDraft = structuredClone(planRes.activePlan);
      loadDayIntoWorkoutDraft(0);
      toast('Đã lưu và kích hoạt lịch tập mới!');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  // Splits: Start training specific day
  const startDayBtn = target.closest('[data-start-day]');
  if (startDayBtn && state.splitDraft) {
    const dayIdx = Number(startDayBtn.dataset.startDay);
    const day = state.splitDraft.days[dayIdx];
    if (day) {
      state.workoutDraft.selectedDayIdx = dayIdx;
      state.workoutDraft.dayName = day.name;
      state.workoutDraft.durationMin = day.estimatedMin || 50;
      state.workoutDraft.entries = day.exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        name: ex.name,
        repRange: ex.repRange,
        restSec: ex.restSec,
        sets: getInitialSetsForExercise(ex.exerciseId, ex.sets, ex.repRange),
      }));
      state.tab = 'workout';
      render();
    }
    return;
  }

  // Workout: Load day from active plan
  if (target.closest('#btn-load-plan-day')) {
    const picker = document.getElementById('workout-day-picker');
    loadDayIntoWorkoutDraft(Number(picker?.value || 0));
    render();
    return;
  }

  // Workout: Timer buttons
  const tStart = target.closest('[data-timer-start]');
  if (tStart) {
    startRestTimer(Number(tStart.dataset.timerStart));
    return;
  }
  if (target.closest('#btn-timer-plus15')) {
    state.timer.remainingSec += 15;
    updateClockDom();
    return;
  }
  if (target.closest('#btn-timer-stop')) {
    if (state.timer.running) {
      stopRestTimer();
    } else {
      state.timer.remainingSec = 90;
    }
    render();
    return;
  }

  // Workout: Add / remove sets / exercises
  const woAddSet = target.closest('[data-wo-add-set]');
  if (woAddSet) {
    const eIdx = Number(woAddSet.dataset.woAddSet);
    const entry = state.workoutDraft.entries[eIdx];
    const last = entry.sets[entry.sets.length - 1] || { weightKg: 20, reps: 10, rpe: 8 };
    entry.sets.push({ weightKg: last.weightKg, reps: last.reps, rpe: last.rpe, done: false });
    render();
    return;
  }

  const woDelSet = target.closest('[data-wo-del-set]');
  if (woDelSet) {
    const [eIdx, sIdx] = woDelSet.dataset.woDelSet.split(':').map(Number);
    const sets = state.workoutDraft.entries[eIdx]?.sets;
    if (sets && sets.length > 1) {
      sets.splice(sIdx, 1);
      render();
    }
    return;
  }

  const woDelEx = target.closest('[data-wo-del-ex]');
  if (woDelEx) {
    state.workoutDraft.entries.splice(Number(woDelEx.dataset.woDelEx), 1);
    render();
    return;
  }

  const woToggle = target.closest('[data-wo-toggle]');
  if (woToggle) {
    const [eIdx, sIdx] = woToggle.dataset.woToggle.split(':').map(Number);
    const s = state.workoutDraft.entries[eIdx].sets[sIdx];
    s.done = !s.done;
    if (s.done) {
      startRestTimer(Number(woToggle.dataset.rest) || 90);
    }
    render();
    return;
  }

  if (target.closest('#btn-wo-add-ex')) {
    const sel = document.getElementById('wo-extra-ex');
    const ex = state.exercises.find((item) => item.id === sel?.value);
    if (ex) {
      state.workoutDraft.entries.push({
        exerciseId: ex.id,
        name: ex.viName,
        repRange: ex.repRange,
        restSec: ex.restSec,
        sets: getInitialSetsForExercise(ex.id, ex.defaultSets, ex.repRange),
      });
      render();
    }
    return;
  }

  if (target.closest('#btn-save-workout')) {
    try {
      const payload = {
        planId: state.activePlan?.id || null,
        dayName: state.workoutDraft.dayName,
        sessionDate: today(),
        durationMin: state.workoutDraft.durationMin,
        notes: state.workoutDraft.notes,
        entries: state.workoutDraft.entries.map((entry) => ({
          exerciseId: entry.exerciseId,
          name: entry.name,
          sets: entry.sets,
        })),
      };
      const res = await api('/api/workouts', { method: 'POST', body: payload });
      state.workouts = await api('/api/workouts');
      stopRestTimer();
      toast(`Đã lưu buổi tập (${res.session.totalVolumeKg} kg volume)!`);
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  const delWorkout = target.closest('[data-del-workout]');
  if (delWorkout) {
    try {
      await api(`/api/workouts/${delWorkout.dataset.delWorkout}`, { method: 'DELETE' });
      state.workouts = await api('/api/workouts');
      toast('Đã xóa buổi tập khỏi lịch sử');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
  }
});

// --- INPUT & CHANGE HANDLERS ---
rootEl.addEventListener('input', (e) => {
  const target = e.target;

  if (target.id === 'guide-search') {
    state.guideFilter.q = target.value;
    const cursorPos = target.selectionStart;
    render();
    const reInput = document.getElementById('guide-search');
    if (reInput) {
      reInput.focus();
      reInput.setSelectionRange(cursorPos, cursorPos);
    }
    return;
  }

  if (target.id === 'meal-food-search') {
    state.nutritionDraft.search = target.value;
    const q = target.value.trim().toLowerCase();
    const filteredFoods = q
      ? state.foods.filter((f) => `${f.name} ${f.category}`.toLowerCase().includes(q))
      : state.foods;
    const selectEl = document.getElementById('meal-food');
    if (selectEl) {
      selectEl.innerHTML = filteredFoods.length === 0
        ? `<option value="">Không có món khớp "${esc(target.value)}"</option>`
        : filteredFoods.map((f) => `<option value="${esc(f.id)}">[${esc(f.category)}] ${esc(f.name)}</option>`).join('');
      const chosen = filteredFoods.find((f) => f.id === state.nutritionDraft.foodId) || filteredFoods[0];
      if (chosen) {
        selectEl.value = chosen.id;
        state.nutritionDraft.foodId = chosen.id;
        state.nutritionDraft.grams = chosen.servingGrams;
        const gramsInput = document.getElementById('meal-grams');
        if (gramsInput) gramsInput.value = String(chosen.servingGrams);
        const servingBtn = document.getElementById('btn-use-serving');
        if (servingBtn) {
          servingBtn.dataset.serving = String(chosen.servingGrams);
          servingBtn.textContent = `1 phần (${chosen.servingGrams}g)`;
        }
        const previewEl = document.getElementById('meal-live-preview');
        if (previewEl) {
          const ratio = chosen.servingGrams / 100;
          previewEl.innerHTML = `Ước tính ${chosen.servingGrams}g: <strong>${Math.round(chosen.kcal * ratio)} kcal</strong> · Đạm ${(chosen.protein * ratio).toFixed(1)}g · Tinh bột ${(chosen.carbs * ratio).toFixed(1)}g · Béo ${(chosen.fat * ratio).toFixed(1)}g`;
        }
      }
    }
    return;
  }

  if (target.id === 'meal-grams') {
    state.nutritionDraft.grams = Math.max(1, Number(target.value) || 0);
    const food = state.foods.find((f) => f.id === state.nutritionDraft.foodId);
    const previewEl = document.getElementById('meal-live-preview');
    if (food && previewEl) {
      const ratio = state.nutritionDraft.grams / 100;
      previewEl.innerHTML = `Ước tính ${state.nutritionDraft.grams}g: <strong>${Math.round(food.kcal * ratio)} kcal</strong> · Đạm ${(food.protein * ratio).toFixed(1)}g · Tinh bột ${(food.carbs * ratio).toFixed(1)}g · Béo ${(food.fat * ratio).toFixed(1)}g`;
    }
    return;
  }

  if (target.id === 'plan-name-input' && state.splitDraft) {
    state.splitDraft.name = target.value;
    return;
  }

  if (target.id === 'wo-day-name') {
    state.workoutDraft.dayName = target.value;
    return;
  }
  if (target.id === 'wo-duration') {
    state.workoutDraft.durationMin = Number(target.value) || 45;
    return;
  }
  if (target.id === 'wo-notes') {
    state.workoutDraft.notes = target.value;
    return;
  }

  if (target.dataset.woSet) {
    const [eIdx, sIdx, field] = target.dataset.woSet.split(':');
    state.workoutDraft.entries[Number(eIdx)].sets[Number(sIdx)][field] = Number(target.value) || 0;
    const volEl = document.getElementById('live-volume-display');
    if (volEl) {
      const liveVol = Math.round(
        state.workoutDraft.entries.reduce(
          (sum, en) => sum + en.sets.reduce((sSum, st) => sSum + (Number(st.weightKg) || 0) * (Number(st.reps) || 0), 0),
          0
        ) * 10
      ) / 10;
      volEl.textContent = `${liveVol} kg`;
    }
    return;
  }

  if (target.dataset.editDay !== undefined && state.splitDraft) {
    const dIdx = Number(target.dataset.editDay);
    const eIdx = Number(target.dataset.editEx);
    const field = target.dataset.field;
    const val = field === 'repRange' ? target.value : Number(target.value) || 1;
    state.splitDraft.days[dIdx].exercises[eIdx][field] = val;
    if (field === 'sets') {
      recalcDraftVolume();
    }
  }
});

rootEl.addEventListener('change', async (e) => {
  const target = e.target;

  if (target.id === 'guide-equipment') {
    state.guideFilter.equipment = target.value;
    state.guideFilter.selectedId = null;
    render();
    return;
  }

  if (target.id === 'meal-food') {
    state.nutritionDraft.foodId = target.value;
    const food = state.foods.find((f) => f.id === target.value);
    if (food) state.nutritionDraft.grams = food.servingGrams;
    render();
    return;
  }

  if (target.id === 'meal-slot') {
    state.nutritionDraft.mealSlot = target.value;
    return;
  }

  if (target.id === 'nutrition-date') {
    state.nutrition.date = target.value || today();
    try {
      state.nutrition = await api(`/api/nutrition/logs?date=${encodeURIComponent(state.nutrition.date)}`);
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  if (target.id === 'pf-avatar-file' && target.files?.[0]) {
    const file = target.files[0];
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Không đọc được ảnh'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('Định dạng ảnh không hỗ trợ'));
          img.onload = () => {
            const maxDim = 360;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.85));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
      const res = await api('/api/profile', { method: 'PUT', body: { avatarData: dataUrl } });
      state.profile = res.profile;
      toast('Đã cập nhật ảnh bản thân!');
      render();
    } catch (err) {
      toast(err.message || 'Không lưu được ảnh', 'error');
    }
    return;
  }

  if (target.dataset.editDay !== undefined && target.dataset.field === 'sets') {
    recalcDraftVolume();
    render();
  }
});

// --- FORM SUBMISSIONS ---
rootEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;

  if (form.id === 'login-form') {
    const fd = new FormData(form);
    const username = String(fd.get('username') || '').trim();
    const password = String(fd.get('password') || '');
    state.loginUsername = username;
    const submitBtn = form.querySelector('button[type="submit"]');
    const errSlot = document.getElementById('auth-error-slot');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang đăng nhập...';
    }
    if (errSlot) errSlot.innerHTML = '';
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: { username, password },
      });
      state.authError = '';
      state.tab = 'workout';
      await loadAuthenticatedData();
      toast('Đăng nhập thành công');
      render();
    } catch (err) {
      state.authError = err.message;
      if (errSlot) errSlot.innerHTML = `<div class="alert-error" style="margin-bottom:14px">${esc(err.message)}</div>`;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng nhập';
      }
    }
    return;
  }

  if (form.id === 'register-form') {
    const fd = new FormData(form);
    const username = String(fd.get('username') || '').trim();
    const displayName = String(fd.get('displayName') || '').trim();
    const password = String(fd.get('password') || '');
    state.registerDraft = {
      username,
      displayName,
      sex: fd.get('sex'),
      age: Number(fd.get('age')) || 25,
      heightCm: Number(fd.get('heightCm')) || 172,
      weightKg: Number(fd.get('weightKg')) || 70,
      goal: fd.get('goal'),
      daysPerWeek: Number(fd.get('daysPerWeek')) || 4,
      equipment: fd.get('equipment') || 'full_gym',
    };
    const submitBtn = form.querySelector('button[type="submit"]');
    const errSlot = document.getElementById('auth-error-slot');
    if (errSlot) errSlot.innerHTML = '';

    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
      const msg = 'Tên đăng nhập gồm 3-32 ký tự chữ không dấu, số hoặc dấu . _ - (không khoảng trắng).';
      state.authError = msg;
      if (errSlot) errSlot.innerHTML = `<div class="alert-error" style="margin-bottom:14px">${esc(msg)}</div>`;
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang khởi tạo...';
    }
    try {
      await api('/api/auth/register', {
        method: 'POST',
        body: {
          username,
          displayName,
          password,
          profile: {
            sex: state.registerDraft.sex,
            age: state.registerDraft.age,
            heightCm: state.registerDraft.heightCm,
            weightKg: state.registerDraft.weightKg,
            goal: state.registerDraft.goal,
            daysPerWeek: state.registerDraft.daysPerWeek,
            equipment: state.registerDraft.equipment,
          },
        },
      });
      state.authError = '';
      state.loginUsername = username;
      state.tab = 'workout';
      await loadAuthenticatedData();
      toast('Đã tạo tài khoản và lộ trình riêng!');
      render();
    } catch (err) {
      state.authError = err.message;
      if (errSlot) errSlot.innerHTML = `<div class="alert-error" style="margin-bottom:14px">${esc(err.message)}</div>`;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng ký & Tạo lộ trình ngay';
      }
    }
    return;
  }

  if (form.id === 'change-password-form') {
    const fd = new FormData(form);
    try {
      await api('/api/auth/password', {
        method: 'PUT',
        body: {
          currentPassword: fd.get('currentPassword'),
          newPassword: fd.get('newPassword'),
        },
      });
      form.reset();
      toast('Đã đổi mật khẩu thành công!');
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'add-meal-form') {
    const fd = new FormData(form);
    try {
      await api('/api/nutrition/logs', {
        method: 'POST',
        body: {
          date: state.nutrition.date,
          mealSlot: fd.get('mealSlot'),
          foodId: fd.get('foodId'),
          grams: Number(fd.get('grams')),
        },
      });
      state.nutrition = await api(`/api/nutrition/logs?date=${encodeURIComponent(state.nutrition.date)}`);
      toast('Đã thêm món vào nhật ký');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'custom-food-form') {
    const fd = new FormData(form);
    try {
      const res = await api('/api/foods', {
        method: 'POST',
        body: Object.fromEntries(fd.entries()),
      });
      const foodRes = await api('/api/foods');
      state.foods = foodRes.foods;
      state.nutritionDraft.foodId = res.food.id;
      state.nutritionDraft.grams = res.food.servingGrams;
      toast('Đã lưu món ăn riêng');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'nutrition-calc-form' || form.id === 'profile-form') {
    const fd = new FormData(form);
    try {
      const res = await api('/api/profile', {
        method: 'PUT',
        body: Object.fromEntries(fd.entries()),
      });
      state.user = res.user;
      state.profile = res.profile;
      state.nutrition.targets = res.targets;
      state.nutritionPreview = null;
      toast('Đã cập nhật hồ sơ & mục tiêu calo');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'ex-video-form') {
    const exId = form.dataset.exId;
    const fd = new FormData(form);
    const videoUrl = String(fd.get('videoUrl') || '').trim();
    try {
      const res = await api(`/api/exercises/${encodeURIComponent(exId)}/video`, {
        method: 'PUT',
        body: { videoUrl, title: videoUrl },
      });
      const ex = state.exercises.find((item) => item.id === exId);
      if (ex) ex.customVideo = res.customVideo;
      toast('Đã lưu video hướng dẫn cho bài tập này!');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'split-gen-form') {
    const fd = new FormData(form);
    try {
      const res = await api('/api/splits/generate', {
        method: 'POST',
        body: Object.fromEntries(fd.entries()),
      });
      state.splitDraft = res.plan;
      toast('Đã tạo gợi ý lịch tập mới — xem và bấm Lưu để kích hoạt');
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
  }
});

boot();
