import { EXERCISES } from '../data/exercises.js';

const EXERCISES_BY_ID = new Map(EXERCISES.map((ex) => [ex.id, ex]));

/**
 * Equipment fallback mapping when the user trains with limited gear
 * (e.g. dumbbells-only home gym or pure bodyweight).
 */
const EQUIPMENT_FALLBACKS = {
  dumbbells: {
    'barbell-bench-press': 'incline-dumbbell-press',
    'cable-chest-fly': 'push-up',
    'lat-pulldown': 'one-arm-dumbbell-row',
    'barbell-bent-over-row': 'one-arm-dumbbell-row',
    'seated-cable-row': 'one-arm-dumbbell-row',
    'face-pull': 'dumbbell-lateral-raise',
    'overhead-barbell-press': 'dumbbell-shoulder-press',
    'reverse-pec-deck': 'dumbbell-lateral-raise',
    'barbell-bicep-curl': 'incline-dumbbell-curl',
    'cable-tricep-pushdown': 'dumbbell-tricep-extension',
    'overhead-tricep-extension': 'dumbbell-tricep-extension',
    'barbell-back-squat': 'bulgarian-split-squat',
    'leg-press': 'bulgarian-split-squat',
    'leg-extension': 'bulgarian-split-squat',
    'romanian-deadlift': 'dumbbell-rdl',
    'lying-leg-curl': 'dumbbell-rdl',
    'barbell-hip-thrust': 'single-leg-glute-bridge',
    'standing-calf-raise': 'single-leg-calf-raise',
    'cable-crunch': 'hanging-leg-raise',
  },
  bodyweight: {
    'barbell-bench-press': 'push-up',
    'incline-dumbbell-press': 'chest-dip',
    'cable-chest-fly': 'push-up',
    'lat-pulldown': 'pull-up',
    'barbell-bent-over-row': 'pull-up',
    'seated-cable-row': 'pull-up',
    'one-arm-dumbbell-row': 'pull-up',
    'face-pull': 'plank',
    'overhead-barbell-press': 'chest-dip',
    'dumbbell-shoulder-press': 'push-up',
    'dumbbell-lateral-raise': 'plank',
    'reverse-pec-deck': 'pull-up',
    'barbell-bicep-curl': 'pull-up',
    'incline-dumbbell-curl': 'pull-up',
    'hammer-curl': 'pull-up',
    'cable-tricep-pushdown': 'chest-dip',
    'overhead-tricep-extension': 'push-up',
    'dumbbell-tricep-extension': 'chest-dip',
    'barbell-back-squat': 'bodyweight-split-squat',
    'bulgarian-split-squat': 'bodyweight-split-squat',
    'leg-press': 'bodyweight-split-squat',
    'leg-extension': 'bodyweight-split-squat',
    'romanian-deadlift': 'single-leg-glute-bridge',
    'dumbbell-rdl': 'single-leg-glute-bridge',
    'lying-leg-curl': 'single-leg-glute-bridge',
    'barbell-hip-thrust': 'single-leg-glute-bridge',
    'standing-calf-raise': 'single-leg-calf-raise',
    'cable-crunch': 'hanging-leg-raise',
  },
};

export const SPLIT_CATALOG = {
  full_body: {
    name: 'Full Body 3 buổi/tuần (Toàn thân)',
    idealDays: 3,
    rationale: 'Mỗi nhóm cơ được kích thích 3 lần/tuần với thời gian phục hồi xen kẽ tối ưu, cực kỳ hiệu quả cho người bận rộn hoặc mới/trung bình.',
    weekMap: ['Tập A', 'Nghỉ', 'Tập B', 'Nghỉ', 'Tập C', 'Nghỉ / Cardio', 'Nghỉ'],
    days: [
      {
        id: 'fb-a',
        name: 'Buổi A — Squat + Đẩy ngang + Kéo dọc',
        focus: 'Đùi trước, Ngực, Xô, Tay sau, Core',
        items: [
          { exerciseId: 'barbell-back-squat', sets: 4, repRange: '6-8', restSec: 180 },
          { exerciseId: 'barbell-bench-press', sets: 4, repRange: '6-10', restSec: 150 },
          { exerciseId: 'lat-pulldown', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'dumbbell-lateral-raise', sets: 3, repRange: '12-15', restSec: 60 },
          { exerciseId: 'cable-tricep-pushdown', sets: 3, repRange: '10-15', restSec: 60 },
          { exerciseId: 'plank', sets: 3, repRange: '45-60s', restSec: 60 },
        ],
      },
      {
        id: 'fb-b',
        name: 'Buổi B — Hinge + Đẩy vai + Kéo ngang',
        focus: 'Đùi sau, Mông, Vai, Lưng giữa, Tay trước',
        items: [
          { exerciseId: 'romanian-deadlift', sets: 4, repRange: '6-10', restSec: 150 },
          { exerciseId: 'overhead-barbell-press', sets: 4, repRange: '6-8', restSec: 150 },
          { exerciseId: 'seated-cable-row', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'leg-press', sets: 3, repRange: '10-12', restSec: 120 },
          { exerciseId: 'barbell-bicep-curl', sets: 3, repRange: '8-12', restSec: 75 },
          { exerciseId: 'standing-calf-raise', sets: 3, repRange: '15-20', restSec: 60 },
        ],
      },
      {
        id: 'fb-c',
        name: 'Buổi C — Đơn chân + Ngực trên + Lưng trên',
        focus: 'Ngực trên, Xô, Đùi, Mông, Bụng',
        items: [
          { exerciseId: 'incline-dumbbell-press', sets: 4, repRange: '8-12', restSec: 120 },
          { exerciseId: 'pull-up', sets: 3, repRange: '6-12', restSec: 120 },
          { exerciseId: 'bulgarian-split-squat', sets: 3, repRange: '8-12', restSec: 90 },
          { exerciseId: 'barbell-hip-thrust', sets: 3, repRange: '8-12', restSec: 120 },
          { exerciseId: 'face-pull', sets: 3, repRange: '15-20', restSec: 60 },
          { exerciseId: 'hanging-leg-raise', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
    ],
  },
  upper_lower: {
    name: 'Upper / Lower 4 buổi/tuần (Thân trên / Thân dưới)',
    idealDays: 4,
    rationale: 'Tỉ lệ vàng giữa khối lượng tập và hồi phục: mỗi nhóm cơ được tập 2 lần/tuần với 3 ngày nghỉ trọn vẹn để cơ bắp phát triển tối đa.',
    weekMap: ['Upper 1', 'Lower 1', 'Nghỉ', 'Upper 2', 'Lower 2', 'Nghỉ / Cardio', 'Nghỉ'],
    days: [
      {
        id: 'ul-upper-1',
        name: 'Upper 1 — Sức mạnh Ngực & Lưng',
        focus: 'Ngực, Lưng, Vai, Tay',
        items: [
          { exerciseId: 'barbell-bench-press', sets: 4, repRange: '6-8', restSec: 150 },
          { exerciseId: 'barbell-bent-over-row', sets: 4, repRange: '6-10', restSec: 120 },
          { exerciseId: 'dumbbell-shoulder-press', sets: 3, repRange: '8-12', restSec: 120 },
          { exerciseId: 'lat-pulldown', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'barbell-bicep-curl', sets: 3, repRange: '10-12', restSec: 75 },
          { exerciseId: 'cable-tricep-pushdown', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'ul-lower-1',
        name: 'Lower 1 — Trọng tâm Đùi trước & Squat',
        focus: 'Đùi trước, Đùi sau, Mông, Bắp chân, Core',
        items: [
          { exerciseId: 'barbell-back-squat', sets: 4, repRange: '5-8', restSec: 180 },
          { exerciseId: 'romanian-deadlift', sets: 3, repRange: '8-10', restSec: 150 },
          { exerciseId: 'leg-press', sets: 3, repRange: '10-12', restSec: 120 },
          { exerciseId: 'lying-leg-curl', sets: 3, repRange: '10-15', restSec: 75 },
          { exerciseId: 'standing-calf-raise', sets: 4, repRange: '12-20', restSec: 60 },
          { exerciseId: 'hanging-leg-raise', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'ul-upper-2',
        name: 'Upper 2 — Phì đại Ngực trên, Xô & Vai',
        focus: 'Ngực trên, Xô, Vai ngang/sau, Tay',
        items: [
          { exerciseId: 'incline-dumbbell-press', sets: 4, repRange: '8-12', restSec: 120 },
          { exerciseId: 'pull-up', sets: 4, repRange: '6-12', restSec: 120 },
          { exerciseId: 'cable-chest-fly', sets: 3, repRange: '12-15', restSec: 75 },
          { exerciseId: 'seated-cable-row', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'dumbbell-lateral-raise', sets: 4, repRange: '12-20', restSec: 60 },
          { exerciseId: 'overhead-tricep-extension', sets: 3, repRange: '10-15', restSec: 75 },
          { exerciseId: 'hammer-curl', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'ul-lower-2',
        name: 'Lower 2 — Trọng tâm Đùi sau & Mông',
        focus: 'Mông, Đùi sau, Đùi trước, Bắp chân, Bụng',
        items: [
          { exerciseId: 'barbell-hip-thrust', sets: 4, repRange: '8-12', restSec: 120 },
          { exerciseId: 'bulgarian-split-squat', sets: 3, repRange: '8-12', restSec: 90 },
          { exerciseId: 'lying-leg-curl', sets: 3, repRange: '10-15', restSec: 75 },
          { exerciseId: 'leg-extension', sets: 3, repRange: '12-15', restSec: 60 },
          { exerciseId: 'standing-calf-raise', sets: 4, repRange: '15-20', restSec: 60 },
          { exerciseId: 'cable-crunch', sets: 3, repRange: '12-15', restSec: 60 },
        ],
      },
    ],
  },
  ppl_ul: {
    name: 'PPL + Upper/Lower 5 buổi/tuần (Lai tối ưu)',
    idealDays: 5,
    rationale: 'Kết hợp 2 ngày Upper/Lower đầu tuần (nặng, sức mạnh) và 3 ngày Push/Pull/Legs cuối tuần (bơm cơ, tăng volume chuẩn cho người tập 5 buổi).',
    weekMap: ['Upper', 'Lower', 'Nghỉ', 'Push', 'Pull', 'Legs', 'Nghỉ'],
    days: [
      {
        id: 'pplul-upper',
        name: 'Day 1 — Upper (Sức mạnh thân trên)',
        focus: 'Ngực, Lưng, Vai',
        items: [
          { exerciseId: 'barbell-bench-press', sets: 4, repRange: '5-8', restSec: 150 },
          { exerciseId: 'barbell-bent-over-row', sets: 4, repRange: '6-8', restSec: 120 },
          { exerciseId: 'overhead-barbell-press', sets: 3, repRange: '6-8', restSec: 150 },
          { exerciseId: 'lat-pulldown', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'dumbbell-lateral-raise', sets: 3, repRange: '12-15', restSec: 60 },
        ],
      },
      {
        id: 'pplul-lower',
        name: 'Day 2 — Lower (Sức mạnh thân dưới)',
        focus: 'Đùi trước, Đùi sau, Bắp chân, Core',
        items: [
          { exerciseId: 'barbell-back-squat', sets: 4, repRange: '5-8', restSec: 180 },
          { exerciseId: 'romanian-deadlift', sets: 4, repRange: '6-10', restSec: 150 },
          { exerciseId: 'leg-press', sets: 3, repRange: '10-12', restSec: 120 },
          { exerciseId: 'standing-calf-raise', sets: 4, repRange: '12-20', restSec: 60 },
          { exerciseId: 'hanging-leg-raise', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'pplul-push',
        name: 'Day 3 — Push (Ngực, Vai, Tay sau)',
        focus: 'Ngực trên, Vai giữa, Tay sau',
        items: [
          { exerciseId: 'incline-dumbbell-press', sets: 4, repRange: '8-12', restSec: 120 },
          { exerciseId: 'chest-dip', sets: 3, repRange: '8-12', restSec: 120 },
          { exerciseId: 'cable-chest-fly', sets: 3, repRange: '12-15', restSec: 75 },
          { exerciseId: 'dumbbell-lateral-raise', sets: 4, repRange: '15-20', restSec: 60 },
          { exerciseId: 'cable-tricep-pushdown', sets: 3, repRange: '10-15', restSec: 60 },
          { exerciseId: 'overhead-tricep-extension', sets: 3, repRange: '10-15', restSec: 75 },
        ],
      },
      {
        id: 'pplul-pull',
        name: 'Day 4 — Pull (Lưng, Vai sau, Tay trước)',
        focus: 'Xô, Lưng giữa, Vai sau, Tay trước',
        items: [
          { exerciseId: 'pull-up', sets: 4, repRange: '6-12', restSec: 120 },
          { exerciseId: 'seated-cable-row', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'one-arm-dumbbell-row', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'face-pull', sets: 3, repRange: '15-20', restSec: 60 },
          { exerciseId: 'incline-dumbbell-curl', sets: 3, repRange: '10-12', restSec: 75 },
          { exerciseId: 'hammer-curl', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'pplul-legs',
        name: 'Day 5 — Legs (Phì đại Đùi & Mông)',
        focus: 'Mông, Đùi sau, Đùi trước, Bắp chân',
        items: [
          { exerciseId: 'barbell-hip-thrust', sets: 4, repRange: '8-12', restSec: 120 },
          { exerciseId: 'bulgarian-split-squat', sets: 3, repRange: '8-12', restSec: 90 },
          { exerciseId: 'lying-leg-curl', sets: 3, repRange: '10-15', restSec: 75 },
          { exerciseId: 'leg-extension', sets: 3, repRange: '12-15', restSec: 60 },
          { exerciseId: 'standing-calf-raise', sets: 4, repRange: '15-20', restSec: 60 },
          { exerciseId: 'cable-crunch', sets: 3, repRange: '12-15', restSec: 60 },
        ],
      },
    ],
  },
  ppl: {
    name: 'Push / Pull / Legs 6 buổi/tuần (PPL x2)',
    idealDays: 6,
    rationale: 'Phân tách chuẩn theo chức năng chuyển động Đẩy – Kéo – Chân giúp mỗi nhóm cơ nhận 14-18 set chất lượng cao mỗi tuần mà buổi tập không bị quá tải.',
    weekMap: ['Push 1', 'Pull 1', 'Legs 1', 'Push 2', 'Pull 2', 'Legs 2', 'Nghỉ'],
    days: [
      {
        id: 'ppl-push-1',
        name: 'Push 1 — Ngực ngang + Vai + Tay sau',
        focus: 'Ngực, Vai trước/giữa, Tay sau',
        items: [
          { exerciseId: 'barbell-bench-press', sets: 4, repRange: '6-8', restSec: 150 },
          { exerciseId: 'overhead-barbell-press', sets: 3, repRange: '6-8', restSec: 150 },
          { exerciseId: 'incline-dumbbell-press', sets: 3, repRange: '8-12', restSec: 120 },
          { exerciseId: 'dumbbell-lateral-raise', sets: 4, repRange: '12-20', restSec: 60 },
          { exerciseId: 'cable-tricep-pushdown', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'ppl-pull-1',
        name: 'Pull 1 — Xô rộng + Lưng giữa + Tay trước',
        focus: 'Xô, Lưng giữa, Vai sau, Tay trước',
        items: [
          { exerciseId: 'pull-up', sets: 4, repRange: '6-12', restSec: 120 },
          { exerciseId: 'barbell-bent-over-row', sets: 4, repRange: '6-10', restSec: 120 },
          { exerciseId: 'face-pull', sets: 3, repRange: '15-20', restSec: 60 },
          { exerciseId: 'barbell-bicep-curl', sets: 3, repRange: '8-12', restSec: 75 },
          { exerciseId: 'hammer-curl', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'ppl-legs-1',
        name: 'Legs 1 — Squat nặng + Đùi sau',
        focus: 'Đùi trước, Đùi sau, Bắp chân, Core',
        items: [
          { exerciseId: 'barbell-back-squat', sets: 4, repRange: '5-8', restSec: 180 },
          { exerciseId: 'romanian-deadlift', sets: 3, repRange: '8-10', restSec: 150 },
          { exerciseId: 'leg-extension', sets: 3, repRange: '12-15', restSec: 60 },
          { exerciseId: 'standing-calf-raise', sets: 4, repRange: '12-20', restSec: 60 },
          { exerciseId: 'hanging-leg-raise', sets: 3, repRange: '10-15', restSec: 60 },
        ],
      },
      {
        id: 'ppl-push-2',
        name: 'Push 2 — Ngực trên + Vai & Tay sau cô lập',
        focus: 'Ngực trên, Vai, Tay sau',
        items: [
          { exerciseId: 'incline-dumbbell-press', sets: 4, repRange: '8-12', restSec: 120 },
          { exerciseId: 'dumbbell-shoulder-press', sets: 3, repRange: '8-12', restSec: 120 },
          { exerciseId: 'cable-chest-fly', sets: 3, repRange: '12-15', restSec: 75 },
          { exerciseId: 'dumbbell-lateral-raise', sets: 4, repRange: '15-20', restSec: 60 },
          { exerciseId: 'overhead-tricep-extension', sets: 3, repRange: '10-15', restSec: 75 },
        ],
      },
      {
        id: 'ppl-pull-2',
        name: 'Pull 2 — Kéo cáp + Cô lập tay trước',
        focus: 'Xô, Lưng giữa, Vai sau, Tay trước',
        items: [
          { exerciseId: 'lat-pulldown', sets: 4, repRange: '10-12', restSec: 90 },
          { exerciseId: 'seated-cable-row', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'one-arm-dumbbell-row', sets: 3, repRange: '10-12', restSec: 90 },
          { exerciseId: 'reverse-pec-deck', sets: 3, repRange: '12-15', restSec: 60 },
          { exerciseId: 'incline-dumbbell-curl', sets: 3, repRange: '10-12', restSec: 75 },
        ],
      },
      {
        id: 'ppl-legs-2',
        name: 'Legs 2 — Mông, Đùi sau & Đơn chân',
        focus: 'Mông, Đùi sau, Đùi trước, Bắp chân, Bụng',
        items: [
          { exerciseId: 'barbell-hip-thrust', sets: 4, repRange: '8-12', restSec: 120 },
          { exerciseId: 'bulgarian-split-squat', sets: 3, repRange: '8-12', restSec: 90 },
          { exerciseId: 'lying-leg-curl', sets: 3, repRange: '10-15', restSec: 75 },
          { exerciseId: 'leg-press', sets: 3, repRange: '10-15', restSec: 120 },
          { exerciseId: 'standing-calf-raise', sets: 4, repRange: '15-20', restSec: 60 },
          { exerciseId: 'cable-crunch', sets: 3, repRange: '12-15', restSec: 60 },
        ],
      },
    ],
  },
};

/**
 * Selects the default split key when splitType is 'auto'.
 */
export function chooseSplitType(daysPerWeek) {
  const days = Number(daysPerWeek) || 4;
  if (days <= 3) return 'full_body';
  if (days === 4) return 'upper_lower';
  if (days === 5) return 'ppl_ul';
  return 'ppl';
}

/**
 * Generates an executable workout split adapted to equipment, experience, and goal.
 */
export function buildSplitTemplate({
  daysPerWeek = 4,
  experience = 'intermediate',
  goal = 'recomp',
  equipment = 'full_gym',
  splitType = 'auto',
} = {}) {
  const chosenKey = splitType !== 'auto' && SPLIT_CATALOG[splitType]
    ? splitType
    : chooseSplitType(daysPerWeek);

  const template = SPLIT_CATALOG[chosenKey];
  const fallbackMap = EQUIPMENT_FALLBACKS[equipment] || {};

  const days = template.days.map((day) => {
    const seen = new Set();
    const exercises = [];

    for (const item of day.items) {
      const mappedId = fallbackMap[item.exerciseId] || item.exerciseId;
      const exMeta = EXERCISES_BY_ID.get(mappedId);
      if (!exMeta) continue;

      // Avoid duplicates inside the same day after equipment fallback
      if (seen.has(mappedId)) continue;
      seen.add(mappedId);

      let sets = item.sets;
      if (experience === 'beginner') sets = Math.max(2, sets - 1);
      if (experience === 'advanced' && exercises.length < 3) sets = Math.min(5, sets + 1);
      if (goal === 'cut' && exercises.length >= 4) sets = Math.max(2, sets - 1);

      exercises.push({
        exerciseId: mappedId,
        name: exMeta.viName,
        enName: exMeta.name,
        primaryMuscle: exMeta.primaryMuscle,
        sets,
        repRange: item.repRange,
        restSec: item.restSec,
        rpeTarget: exMeta.rpeTarget,
      });
    }

    const estimatedMin = Math.round(
      exercises.reduce((sum, ex) => sum + ex.sets * (0.75 + ex.restSec / 60), 8)
    );

    return {
      id: day.id,
      name: day.name,
      focus: day.focus,
      estimatedMin,
      exercises,
    };
  });

  const volumeSummary = analyzeWeeklyVolume(days);

  return {
    splitType: chosenKey,
    name: template.name,
    daysPerWeek: days.length,
    rationale: template.rationale,
    weekMap: template.weekMap,
    days,
    volumeSummary,
  };
}

/**
 * Counts weekly effective sets per muscle group (1.0 primary, 0.5 secondary).
 */
export function analyzeWeeklyVolume(days = []) {
  const counts = {};
  for (const day of days) {
    for (const item of day.exercises || []) {
      const ex = EXERCISES_BY_ID.get(item.exerciseId);
      if (!ex) continue;
      const sets = Number(item.sets) || 0;
      counts[ex.primaryMuscle] = (counts[ex.primaryMuscle] || 0) + sets;
      for (const sec of ex.secondaryMuscles || []) {
        counts[sec] = (counts[sec] || 0) + sets * 0.5;
      }
    }
  }

  return Object.entries(counts)
    .map(([muscle, rawSets]) => {
      const weeklySets = Math.round(rawSets * 10) / 10;
      let zone = 'optimal';
      if (weeklySets < 6) zone = 'low';
      else if (weeklySets < 10) zone = 'maintenance';
      else if (weeklySets > 22) zone = 'high';
      return { muscle, weeklySets, zone };
    })
    .sort((a, b) => b.weeklySets - a.weeklySets);
}
