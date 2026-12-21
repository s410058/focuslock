import React from 'react';
import {
  Home,
  Timer,
  BarChart3,
  Shield,
  BookOpen,
  Languages,
  Sun,
  Moon,
} from 'lucide-react';
import type { AppRoute, ThemeMode } from '../types';

interface NavigationProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  blockedCount: number;
  enLearned: number;
  jaLearned: number;
  dailyGoal: number;
}

const PRIMARY_TABS: Array<{ key: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'home', label: '首頁', icon: Home },
  { key: 'timer', label: '專注', icon: Timer },
  { key: 'stats', label: '統計', icon: BarChart3 },
];

export function BottomNav({
  route,
  onNavigate,
}: Pick<NavigationProps, 'route' | 'onNavigate'>) {
  const showBottomNav = route === 'home' || route === 'timer' || route === 'stats';
  if (!showBottomNav) return null;

  return (
    <nav
      aria-label="主要導覽"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 px-5 py-2 transition-colors duration-150"
    >
      <ul className="max-w-md mx-auto grid grid-cols-3 items-center gap-2">
        {PRIMARY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = route === tab.key;
          return (
            <li key={tab.key}>
              <button
                type="button"
                onClick={() => onNavigate(tab.key)}
                aria-current={active ? 'page' : undefined}
                className={`w-full min-h-[48px] flex flex-col items-center justify-center gap-1 py-1.5 rounded-full transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'text-light-primary dark:text-dark-primary bg-light-surface-variant/60 dark:bg-dark-surface-variant/40'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" />
                <span className="font-label text-[11px] font-semibold tracking-wide leading-none whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function DesktopSidebar({
  route,
  onNavigate,
  theme,
  onToggleTheme,
  blockedCount,
  enLearned,
  jaLearned,
  dailyGoal,
}: NavigationProps) {
  const isLight = theme === 'light';

  return (
    <aside
      aria-label="側邊導覽列"
      className="hidden lg:flex flex-col justify-between w-64 shrink-0 border-r border-light-outline-variant/40 dark:border-dark-outline-variant/40 bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-5 py-7 sticky top-0 h-screen transition-colors duration-150"
    >
      <div className="flex flex-col gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center justify-between text-left group cursor-pointer"
        >
          <span className="font-display text-xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            靜刻 JingKe
          </span>
        </button>

        <div className="flex flex-col gap-1.5">
          <span className="px-3 pb-1 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
            主要導覽
          </span>
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = route === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onNavigate(tab.key)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5 pt-4 border-t border-light-outline-variant/30 dark:border-dark-outline-variant/30">
          <span className="px-3 pb-1 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
            學習與防護
          </span>
          <button
            type="button"
            onClick={() => onNavigate('app-blocker')}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer ${
              route === 'app-blocker'
                ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Shield className="w-[18px] h-[18px] shrink-0" />
              <span className="whitespace-nowrap truncate">專注封鎖 App</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-light-primary dark:text-dark-primary shrink-0">
              {blockedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('english')}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer ${
              route === 'english'
                ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <BookOpen className="w-[18px] h-[18px] shrink-0" />
              <span className="whitespace-nowrap truncate">英文</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-light-secondary dark:text-dark-secondary shrink-0">
              {enLearned}/{dailyGoal}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('japanese')}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer ${
              route === 'japanese'
                ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Languages className="w-[18px] h-[18px] shrink-0" />
              <span className="whitespace-nowrap truncate">日文</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-light-primary dark:text-dark-primary shrink-0">
              {jaLearned}/{dailyGoal}
            </span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-pressed={!isLight}
        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-light-outline-variant/50 dark:border-dark-outline-variant/50 bg-light-surface-container-low dark:bg-dark-surface-container text-sm font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
      >
        <span className="flex items-center gap-2.5">
          {isLight ? (
            <Moon className="w-4 h-4 text-light-primary" />
          ) : (
            <Sun className="w-4 h-4 text-dark-primary" />
          )}
          <span>{isLight ? '深色模式' : '淺色模式'}</span>
        </span>
      </button>
    </aside>
  );
}
