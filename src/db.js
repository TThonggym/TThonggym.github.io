import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './auth.js';
import { buildSplitTemplate } from './domain/splits.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DB_PATH = join(__dirname, '..', 'data', 'gym.db');

/**
 * Opens (and initializes if needed) the persistent SQLite database.
 * Uses WAL mode and foreign key constraints for safe multi-user concurrency.
 */
export function openDatabase(dbPath = DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      sex TEXT NOT NULL DEFAULT 'male',
      age INTEGER NOT NULL DEFAULT 25,
      height_cm REAL NOT NULL DEFAULT 172,
      weight_kg REAL NOT NULL DEFAULT 70,
      body_fat_pct REAL,
      activity_level TEXT NOT NULL DEFAULT 'moderate',
      goal TEXT NOT NULL DEFAULT 'recomp',
      experience TEXT NOT NULL DEFAULT 'intermediate',
      days_per_week INTEGER NOT NULL DEFAULT 4,
      equipment TEXT NOT NULL DEFAULT 'full_gym',
      meals_per_day INTEGER NOT NULL DEFAULT 4,
      avatar_data TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS custom_foods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Tự tạo',
      serving_label TEXT NOT NULL DEFAULT '100g',
      serving_grams REAL NOT NULL DEFAULT 100,
      kcal REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS nutrition_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_date TEXT NOT NULL,
      meal_slot TEXT NOT NULL,
      food_id TEXT NOT NULL,
      food_name TEXT NOT NULL,
      grams REAL NOT NULL,
      kcal REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_nutrition_user_date
      ON nutrition_logs(user_id, log_date);
  `);
  try {
    db.exec('ALTER TABLE user_profiles ADD COLUMN avatar_data TEXT');
  } catch {
    // Column already exists on existing databases
  }
  db.exec(`

    CREATE TABLE IF NOT EXISTS water_logs (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_date TEXT NOT NULL,
      ml INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, log_date)
    );

    CREATE TABLE IF NOT EXISTS workout_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      split_type TEXT NOT NULL,
      days_per_week INTEGER NOT NULL,
      schedule_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_plans_user_active
      ON workout_plans(user_id, is_active);

    CREATE TABLE IF NOT EXISTS workout_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id INTEGER REFERENCES workout_plans(id) ON DELETE SET NULL,
      day_name TEXT NOT NULL,
      session_date TEXT NOT NULL,
      duration_min INTEGER NOT NULL DEFAULT 45,
      total_volume_kg REAL NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      entries_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_date
      ON workout_sessions(user_id, session_date);

    CREATE TABLE IF NOT EXISTS exercise_videos (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL,
      video_url TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, exercise_id)
    );
  `);

  return db;
}

/**
 * Seeds two distinct demo user accounts if the database has zero users,
 * so multi-user isolation and realistic data can be inspected immediately.
 */
export function seedDemoUsers(db) {
  const { cnt } = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if (cnt > 0) return;

  const today = new Date().toISOString().slice(0, 10);
  const demos = [
    {
      username: 'minh_cut',
      displayName: 'Minh (Giảm mỡ 4 buổi)',
      password: 'demo1234',
      profile: {
        sex: 'male',
        age: 26,
        height_cm: 173,
        weight_kg: 78,
        body_fat_pct: 21,
        activity_level: 'moderate',
        goal: 'cut',
        experience: 'intermediate',
        days_per_week: 4,
        equipment: 'full_gym',
        meals_per_day: 4,
      },
      meals: [
        { meal_slot: 'Bữa sáng', food_id: 'whole-egg', food_name: 'Trứng gà nguyên quả luộc', grams: 150, kcal: 233, protein: 18.9, carbs: 1.7, fat: 15.9 },
        { meal_slot: 'Bữa trưa', food_id: 'chicken-breast-cooked', food_name: 'Ức gà luộc / áp chảo (không da)', grams: 180, kcal: 297, protein: 55.8, carbs: 0, fat: 6.5 },
        { meal_slot: 'Bữa trưa', food_id: 'white-rice-cooked', food_name: 'Cơm gạo trắng nấu chín', grams: 150, kcal: 195, protein: 4.1, carbs: 42.3, fat: 0.5 },
      ],
      waterMl: 1500,
    },
    {
      username: 'hung_bulk',
      displayName: 'Hùng (Tăng cơ 6 buổi PPL)',
      password: 'demo1234',
      profile: {
        sex: 'male',
        age: 23,
        height_cm: 176,
        weight_kg: 66,
        body_fat_pct: 13,
        activity_level: 'active',
        goal: 'bulk',
        experience: 'intermediate',
        days_per_week: 6,
        equipment: 'full_gym',
        meals_per_day: 5,
      },
      meals: [
        { meal_slot: 'Bữa sáng', food_id: 'rolled-oats', food_name: 'Yến mạch cán dẹt (khô)', grams: 80, kcal: 311, protein: 13.5, carbs: 53.0, fat: 5.5 },
        { meal_slot: 'Bữa sáng', food_id: 'whey-isolate', food_name: 'Whey Protein Isolate (bột)', grams: 30, kcal: 113, protein: 25.8, carbs: 0.9, fat: 0.5 },
        { meal_slot: 'Bữa trưa', food_id: 'lean-beef', food_name: 'Thịt bò thăn nạc áp chảo', grams: 200, kcal: 396, protein: 56.0, carbs: 0, fat: 17.6 },
        { meal_slot: 'Bữa trưa', food_id: 'white-rice-cooked', food_name: 'Cơm gạo trắng nấu chín', grams: 280, kcal: 364, protein: 7.6, carbs: 79.0, fat: 0.8 },
      ],
      waterMl: 2000,
    },
  ];

  const insertUser = db.prepare('INSERT INTO users (username, display_name, password_hash) VALUES (?, ?, ?)');
  const insertProfile = db.prepare(`
    INSERT INTO user_profiles (user_id, sex, age, height_cm, weight_kg, body_fat_pct, activity_level, goal, experience, days_per_week, equipment, meals_per_day)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMeal = db.prepare(`
    INSERT INTO nutrition_logs (user_id, log_date, meal_slot, food_id, food_name, grams, kcal, protein, carbs, fat)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertWater = db.prepare('INSERT INTO water_logs (user_id, log_date, ml) VALUES (?, ?, ?)');
  const insertPlan = db.prepare(`
    INSERT INTO workout_plans (user_id, name, split_type, days_per_week, schedule_json, is_active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

  for (const demo of demos) {
    const res = insertUser.run(demo.username, demo.displayName, hashPassword(demo.password));
    const userId = Number(res.lastInsertRowid);
    const p = demo.profile;
    insertProfile.run(
      userId, p.sex, p.age, p.height_cm, p.weight_kg, p.body_fat_pct,
      p.activity_level, p.goal, p.experience, p.days_per_week, p.equipment, p.meals_per_day
    );
    for (const m of demo.meals) {
      insertMeal.run(userId, today, m.meal_slot, m.food_id, m.food_name, m.grams, m.kcal, m.protein, m.carbs, m.fat);
    }
    insertWater.run(userId, today, demo.waterMl);
    const split = buildSplitTemplate({
      daysPerWeek: p.days_per_week,
      experience: p.experience,
      goal: p.goal,
      equipment: p.equipment,
    });
    insertPlan.run(userId, split.name, split.splitType, split.daysPerWeek, JSON.stringify(split.days));
  }
}
