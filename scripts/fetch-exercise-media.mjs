import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';
const db = JSON.parse(readFileSync(join(ROOT, 'data', 'free-exercise-db.json'), 'utf8'));
const byId = new Map(db.map((e) => [e.id, e]));

const MAP = {
  'barbell-bench-press': 'Barbell_Bench_Press_-_Medium_Grip',
  'incline-dumbbell-press': 'Incline_Dumbbell_Press',
  'cable-chest-fly': 'Cable_Crossover',
  'push-up': 'Pushups',
  'chest-dip': 'Dips_-_Chest_Version',
  'pull-up': 'Pullups',
  'lat-pulldown': 'Wide-Grip_Lat_Pulldown',
  'barbell-bent-over-row': 'Bent_Over_Barbell_Row',
  'seated-cable-row': 'Seated_Cable_Rows',
  'one-arm-dumbbell-row': 'One-Arm_Dumbbell_Row',
  'face-pull': 'Face_Pull',
  'overhead-barbell-press': 'Standing_Military_Press',
  'dumbbell-shoulder-press': 'Dumbbell_Shoulder_Press',
  'dumbbell-lateral-raise': 'Side_Lateral_Raise',
  'reverse-pec-deck': 'Reverse_Flyes',
  'barbell-bicep-curl': 'Barbell_Curl',
  'incline-dumbbell-curl': 'Incline_Dumbbell_Curl',
  'hammer-curl': 'Hammer_Curls',
  'cable-tricep-pushdown': 'Triceps_Pushdown',
  'overhead-tricep-extension': 'Cable_Rope_Overhead_Triceps_Extension',
  'barbell-back-squat': 'Barbell_Full_Squat',
  'leg-press': 'Leg_Press',
  'bulgarian-split-squat': 'Split_Squat_with_Dumbbells',
  'leg-extension': 'Leg_Extensions',
  'romanian-deadlift': 'Romanian_Deadlift',
  'lying-leg-curl': 'Lying_Leg_Curls',
  'barbell-hip-thrust': 'Barbell_Hip_Thrust',
  'standing-calf-raise': 'Standing_Calf_Raises',
  'hanging-leg-raise': 'Hanging_Leg_Raise',
  'cable-crunch': 'Cable_Crunch',
  'plank': 'Plank',
  'dumbbell-rdl': 'Stiff-Legged_Dumbbell_Deadlift',
  'dumbbell-tricep-extension': 'Seated_Triceps_Press',
  'bodyweight-split-squat': 'Split_Squats',
  'single-leg-glute-bridge': 'Single_Leg_Glute_Bridge',
  'single-leg-calf-raise': 'Calf_Raise_On_A_Dumbbell',
};

const out = {};
let failed = 0;
for (const [myId, srcId] of Object.entries(MAP)) {
  const src = byId.get(srcId);
  if (!src) {
    console.log('MISSING source', myId, srcId);
    failed++;
    continue;
  }
  const dir = join(ROOT, 'public', 'media', 'exercises', myId);
  mkdirSync(dir, { recursive: true });
  const images = [];
  for (let i = 0; i < src.images.length; i++) {
    const res = await fetch(`${BASE}/${src.images[i]}`);
    if (!res.ok) {
      console.log('IMG FAIL', myId, src.images[i], res.status);
      failed++;
      continue;
    }
    writeFileSync(join(dir, `${i}.jpg`), Buffer.from(await res.arrayBuffer()));
    images.push(`/media/exercises/${myId}/${i}.jpg`);
  }
  out[myId] = {
    sourceId: srcId,
    images,
    primaryMuscles: src.primaryMuscles,
    secondaryMuscles: src.secondaryMuscles,
    level: src.level,
    equipment: src.equipment,
    mechanic: src.mechanic,
    force: src.force,
  };
  console.log('OK', myId, images.length, 'img');
}

writeFileSync(join(ROOT, 'src', 'data', 'exerciseMedia.json'), JSON.stringify(out, null, 1));
console.log('done, failures:', failed);
