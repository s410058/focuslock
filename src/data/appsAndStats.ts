import type { AppCategory, BlockableApp, DailyStatPoint, FocusTask } from '../types';

export const APP_CATEGORIES: Array<{ key: AppCategory; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'social', label: '社群' },
  { key: 'media', label: '影音' },
  { key: 'comm', label: '通訊' },
  { key: 'other', label: '其他' },
];

export const BLOCKABLE_APPS: BlockableApp[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'social',
    categoryLabel: '社群媒體',
    description: '限時動態與 Reels 短影音',
    iconKey: 'camera',
    defaultBlocked: true,
    weeklyBlocks: 19,
  },
  {
    id: 'threads',
    name: 'Threads',
    category: 'social',
    categoryLabel: '社群媒體',
    description: '文字動態牆與即時串文',
    iconKey: 'message',
    defaultBlocked: true,
    weeklyBlocks: 14,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'media',
    categoryLabel: '影音娛樂',
    description: '推薦影片與 Shorts 連播',
    iconKey: 'video',
    defaultBlocked: true,
    weeklyBlocks: 9,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'media',
    categoryLabel: '影音娛樂',
    description: '高刺激短影音推薦流',
    iconKey: 'music',
    defaultBlocked: true,
    weeklyBlocks: 5,
  },
  {
    id: 'line',
    name: 'LINE',
    category: 'comm',
    categoryLabel: '通訊與通知',
    description: '群組訊息與貼文通知',
    iconKey: 'chat',
    weeklyBlocks: 0,
  },
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'comm',
    categoryLabel: '通訊與通知',
    description: '電子郵件與即時推播',
    iconKey: 'mail',
    weeklyBlocks: 0,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    category: 'social',
    categoryLabel: '社群媒體',
    description: '社團動態與推播提醒',
    iconKey: 'share',
    weeklyBlocks: 0,
  },
  {
    id: 'x',
    name: 'X',
    category: 'social',
    categoryLabel: '社群媒體',
    description: '即時趨勢與追蹤時間軸',
    iconKey: 'globe',
    weeklyBlocks: 0,
  },
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'media',
    categoryLabel: '影音娛樂',
    description: '戲劇與電影自動連播',
    iconKey: 'tv',
    weeklyBlocks: 0,
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'comm',
    categoryLabel: '通訊與通知',
    description: '頻道討論與語音提醒',
    iconKey: 'headphones',
    weeklyBlocks: 0,
  },
  {
    id: 'shopee',
    name: '蝦皮購物',
    category: 'other',
    categoryLabel: '購物與娛樂',
    description: '限時特賣與促銷通知',
    iconKey: 'shopping',
    weeklyBlocks: 0,
  },
  {
    id: 'games',
    name: '休閒遊戲',
    category: 'other',
    categoryLabel: '購物與娛樂',
    description: '體力恢復與每日簽到提醒',
    iconKey: 'gamepad',
    weeklyBlocks: 0,
  },
];

export const DEFAULT_BLOCKED_APPS = ['Instagram', 'Threads', 'YouTube', 'TikTok'];

export const TIMER_CHIP_APPS = ['Instagram', 'Threads', 'YouTube', 'TikTok', 'LINE', 'Gmail'];

export const INITIAL_TASKS: FocusTask[] = [
  {
    id: 'task-1',
    title: '背誦多益核心字彙 15 個',
    estimated: 1,
    completedPomodoros: 0,
    completed: false,
  },
  {
    id: 'task-2',
    title: '完成五十音清音與濁音測驗',
    estimated: 2,
    completedPomodoros: 1,
    completed: false,
  },
  {
    id: 'task-3',
    title: '整理今日閱讀筆記與待辦',
    estimated: 1,
    completedPomodoros: 1,
    completed: true,
  },
];

export const WEEKLY_TREND_BASELINE: DailyStatPoint[] = [
  { day: '週一', shortLabel: '一', pomodoros: 2, hours: 0.8 },
  { day: '週二', shortLabel: '二', pomodoros: 5, hours: 2.1 },
  { day: '週三', shortLabel: '三', pomodoros: 6, hours: 2.5 },
  { day: '週四', shortLabel: '四', pomodoros: 8, hours: 3.3, isPeak: true },
  { day: '週五', shortLabel: '五', pomodoros: 6, hours: 2.5 },
  { day: '週六', shortLabel: '六', pomodoros: 4, hours: 1.7 },
  { day: '週日', shortLabel: '日', pomodoros: 4, hours: 1.6 },
];

export const MONTHLY_TREND_BASELINE: DailyStatPoint[] = [
  { day: '第 1 週', shortLabel: 'W1', pomodoros: 31, hours: 12.9 },
  { day: '第 2 週', shortLabel: 'W2', pomodoros: 38, hours: 15.8, isPeak: true },
  { day: '第 3 週', shortLabel: 'W3', pomodoros: 34, hours: 14.2 },
  { day: '第 4 週', shortLabel: 'W4', pomodoros: 36, hours: 15.3 },
];

export const MONTHLY_APP_BLOCKS: Record<string, number> = {
  Instagram: 74,
  Threads: 52,
  YouTube: 38,
  TikTok: 20,
};
