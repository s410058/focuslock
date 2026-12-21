export type AppRoute =
  | 'home'
  | 'timer'
  | 'stats'
  | 'app-blocker'
  | 'english'
  | 'japanese';

export type ThemeMode = 'light' | 'dark';

export interface EnglishWord {
  en: string;
  phonetic: string;
  pos: string;
  zh: string;
  ex: string;
  exZh: string;
}

export type EnglishDeckKey = 'toeic' | 'daily' | 'design';

export interface JapaneseWord {
  ja: string;
  reading: string;
  kana: string;
  romaji: string;
  pos: string;
  zh: string;
  ex: string;
  exZh: string;
}

export type JapaneseDeckKey = 'n5' | 'travel' | 'daily';

export interface KanaItem {
  hira: string;
  kata: string;
  romaji: string;
  row: string;
}

export type KanaGroupKey = 'seion' | 'dakuten' | 'yoon';
export type KanaScript = 'hiragana' | 'katakana';
export type KanaQuizMode = 'hira2romaji' | 'kata2romaji' | 'hira2kata';

export type AppCategory = 'all' | 'social' | 'media' | 'comm' | 'other';

export interface BlockableApp {
  id: string;
  name: string;
  category: Exclude<AppCategory, 'all'>;
  categoryLabel: string;
  description: string;
  iconKey:
    | 'camera'
    | 'message'
    | 'video'
    | 'music'
    | 'chat'
    | 'mail'
    | 'share'
    | 'globe'
    | 'tv'
    | 'headphones'
    | 'shopping'
    | 'gamepad';
  defaultBlocked?: boolean;
  weeklyBlocks: number;
}

export interface FocusTask {
  id: string;
  title: string;
  estimated: number;
  completedPomodoros: number;
  completed: boolean;
}

export interface DailyStatPoint {
  day: string;
  shortLabel: string;
  pomodoros: number;
  hours: number;
  isPeak?: boolean;
}
