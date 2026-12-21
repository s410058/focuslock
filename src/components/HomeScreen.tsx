import React, { useEffect, useState } from 'react';
import {
  Shield,
  BookOpen,
  Languages,
  ChevronRight,
  Moon,
  Sun,
  Plus,
  Check,
  Play,
  Timer,
  X,
} from 'lucide-react';
import type { AppRoute, FocusTask, ThemeMode } from '../types';

interface HomeScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  blockedApps: string[];
  enLearned: number;
  jaLearned: number;
  dailyGoal: number;
  tasks: FocusTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, estimated: number) => void;
  onStartTaskFocus: (task: FocusTask) => void;
  onNavigate: (route: AppRoute) => void;
}

const WEEKDAYS = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

export function HomeScreen({
  theme,
  onToggleTheme,
  blockedApps,
  enLearned,
  jaLearned,
  dailyGoal,
  tasks,
  onToggleTask,
  onAddTask,
  onStartTaskFocus,
  onNavigate,
}: HomeScreenProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [estimated, setEstimated] = useState(2);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const dateText = `${now.getMonth() + 1} 月 ${now.getDate()} 日 · ${WEEKDAYS[now.getDay()]}`;
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const timeText = `${hh}:${mm}`;

  const blockedSummary =
    blockedApps.length === 0
      ? '目前未選擇任何封鎖 App'
      : blockedApps.length <= 2
      ? `已選 ${blockedApps.join('、')}`
      : `已選 ${blockedApps[0]}、${blockedApps[1]} 等 ${blockedApps.length} 個`;

  const remainingCount = tasks.filter((t) => !t.completed).length;

  function handleSubmitTask(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddTask(trimmed, estimated);
    setNewTaskTitle('');
    setEstimated(2);
    setIsModalOpen(false);
  }

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {/* Top Header — faithful to Stitch HomeOverview */}
      <header className="flex items-start justify-between gap-4 pt-2 lg:pt-0">
        <div className="flex flex-col gap-1">
          <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {dateText}
          </span>
          <h1 className="font-mono text-[32px] lg:text-[40px] leading-tight font-semibold tracking-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
            {timeText}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('timer')}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <Timer className="w-4 h-4" />
            <span>開始專注</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="切換深色或淺色模式"
            aria-pressed={theme === 'dark'}
            className="inline-flex lg:hidden items-center justify-center w-11 h-11 shrink-0 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-primary dark:text-dark-primary hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant active:scale-95 transition-colors duration-150 shadow-sm cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Primary 3 Stitch Interactive Cards */}
      <section aria-label="核心學習與專注功能" className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5">
        {/* Focus App Selection Card */}
        <button
          type="button"
          onClick={() => onNavigate('app-blocker')}
          className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm hover:border-light-primary/40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-150 flex items-center lg:flex-col lg:items-start justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center lg:flex-col lg:items-start gap-4 min-w-0">
            <span className="w-11 h-11 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </span>
            <div className="flex flex-col gap-1 min-w-0">
              <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                專注封鎖 App
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate lg:whitespace-normal">
                {blockedSummary}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 lg:w-full lg:justify-between lg:pt-2 shrink-0">
            <span className="font-mono text-[13px] font-medium tabular-nums text-light-primary dark:text-dark-primary">
              {blockedApps.length} 個
            </span>
            <ChevronRight className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
          </div>
        </button>

        {/* English Vocabulary Card */}
        <button
          type="button"
          onClick={() => onNavigate('english')}
          className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm hover:border-light-primary/40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-150 flex items-center lg:flex-col lg:items-start justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center lg:flex-col lg:items-start gap-4 min-w-0">
            <span className="w-11 h-11 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-secondary dark:text-dark-secondary flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </span>
            <div className="flex flex-col gap-1 min-w-0">
              <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                英文
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate lg:whitespace-normal">
                多益核心字彙 · 今日複習進度
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 lg:w-full lg:justify-between lg:pt-2 shrink-0">
            <span className="font-mono text-[13px] font-medium tabular-nums text-light-secondary dark:text-dark-secondary">
              {enLearned} / {dailyGoal}
            </span>
            <ChevronRight className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
          </div>
        </button>

        {/* Japanese Learning Card */}
        <button
          type="button"
          onClick={() => onNavigate('japanese')}
          className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm hover:border-light-primary/40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-150 flex items-center lg:flex-col lg:items-start justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center lg:flex-col lg:items-start gap-4 min-w-0">
            <span className="w-11 h-11 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5" />
            </span>
            <div className="flex flex-col gap-1 min-w-0">
              <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                日文
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate lg:whitespace-normal">
                五十音對照 · 單字四選一測驗
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 lg:w-full lg:justify-between lg:pt-2 shrink-0">
            <span className="font-mono text-[13px] font-medium tabular-nums text-light-primary dark:text-dark-primary">
              {jaLearned} / {dailyGoal}
            </span>
            <ChevronRight className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
          </div>
        </button>
      </section>

      {/* Today's Focus Tasks Section (from Stitch modal & task list logic) */}
      <section aria-label="今日專注任務" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              今日任務
            </h2>
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              剩餘 {remainingCount} 項待完成
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-xs font-semibold hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>新增任務</span>
          </button>
        </div>

        <ul className="flex flex-col gap-2.5">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={`rounded-2xl p-4 border transition-colors duration-150 flex items-center justify-between gap-4 ${
                task.completed
                  ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant/25 dark:border-dark-outline-variant/25'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={task.completed ? '取消完成' : '標記任務完成'}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors duration-150 cursor-pointer ${
                    task.completed
                      ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-dark-primary'
                  }`}
                >
                  {task.completed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </button>

                <div className="flex flex-col gap-0.5 min-w-0">
                  <span
                    className={`font-title text-[15px] font-semibold truncate ${
                      task.completed
                        ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Timer className="w-3.5 h-3.5 text-light-secondary dark:text-dark-secondary" />
                    {task.completedPomodoros} / {task.estimated} 顆
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartTaskFocus(task)}
                aria-label={`開始專注：${task.title}`}
                className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary active:scale-95 transition-colors duration-150 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Quick Add Task Modal (matches Stitch modal markup) */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-task-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-light-on-surface/40 dark:bg-black/60 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-6 shadow-xl border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="add-task-dialog-title"
                className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                新增今日任務
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="關閉新增任務視窗"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTask} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-task-input"
                  className="font-label text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  任務名稱
                </label>
                <input
                  id="new-task-input"
                  type="text"
                  autoFocus
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="例如：完成英文聽力兩回練習"
                  className="w-full rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-4 py-2.5 font-body text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  預計番茄鐘數量
                </span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setEstimated(num)}
                      className={`px-4 py-2 rounded-full font-mono text-[13px] font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                        estimated === num
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container'
                      }`}
                    >
                      {num} 顆
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-1 inline-flex items-center justify-center px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
              >
                加入今日清單
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
