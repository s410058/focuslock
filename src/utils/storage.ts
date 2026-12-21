import { DEFAULT_BLOCKED_APPS, INITIAL_TASKS } from '../data/appsAndStats';
import type { FocusTask, ThemeMode } from '../types';

const KEYS = {
  theme: 'jingke_theme',
  blockedApps: 'jingke_blocked_apps',
  enLearned: 'jingke_en_learned',
  jaLearned: 'jingke_ja_learned',
  tasks: 'jingke_tasks',
  extraMinutes: 'jingke_extra_focus_minutes',
  extraPomodoros: 'jingke_extra_pomodoros',
  extraBlocks: 'jingke_extra_blocks',
  appExtraBlocks: 'jingke_app_extra_blocks',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(KEYS.theme);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore
  }
}

export function loadBlockedApps(): string[] {
  try {
    const raw = window.localStorage.getItem(KEYS.blockedApps);
    if (raw === null) return DEFAULT_BLOCKED_APPS;
    // Support both JSON array and legacy comma-separated string from Stitch HTML
    if (raw.startsWith('[')) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : DEFAULT_BLOCKED_APPS;
    }
    return raw ? raw.split(',').filter(Boolean) : [];
  } catch {
    return DEFAULT_BLOCKED_APPS;
  }
}

export function saveBlockedApps(apps: string[]): void {
  writeStorage(KEYS.blockedApps, apps);
}

export function loadEnLearned(): number {
  const val = readStorage<number>(KEYS.enLearned, 6);
  return typeof val === 'number' && !Number.isNaN(val) ? val : 6;
}

export function saveEnLearned(count: number): void {
  writeStorage(KEYS.enLearned, count);
}

export function loadJaLearned(): number {
  const val = readStorage<number>(KEYS.jaLearned, 4);
  return typeof val === 'number' && !Number.isNaN(val) ? val : 4;
}

export function saveJaLearned(count: number): void {
  writeStorage(KEYS.jaLearned, count);
}

export function loadTasks(): FocusTask[] {
  const list = readStorage<FocusTask[]>(KEYS.tasks, INITIAL_TASKS);
  return Array.isArray(list) ? list : INITIAL_TASKS;
}

export function saveTasks(tasks: FocusTask[]): void {
  writeStorage(KEYS.tasks, tasks);
}

export function loadExtraFocusMinutes(): number {
  return readStorage<number>(KEYS.extraMinutes, 0);
}

export function saveExtraFocusMinutes(minutes: number): void {
  writeStorage(KEYS.extraMinutes, minutes);
}

export function loadExtraPomodoros(): number {
  return readStorage<number>(KEYS.extraPomodoros, 0);
}

export function saveExtraPomodoros(count: number): void {
  writeStorage(KEYS.extraPomodoros, count);
}

export function loadAppExtraBlocks(): Record<string, number> {
  return readStorage<Record<string, number>>(KEYS.appExtraBlocks, {});
}

export function saveAppExtraBlocks(map: Record<string, number>): void {
  writeStorage(KEYS.appExtraBlocks, map);
}

export function loadExtraBlocksTotal(): number {
  return readStorage<number>(KEYS.extraBlocks, 0);
}

export function saveExtraBlocksTotal(count: number): void {
  writeStorage(KEYS.extraBlocks, count);
}
