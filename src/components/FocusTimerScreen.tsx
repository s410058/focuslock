import { useEffect, useState } from 'react';
import {
  Timer,
  RotateCcw,
  PauseCircle,
  PlayCircle,
  Check,
  Shield,
  Lock,
  Coffee,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
import { TIMER_CHIP_APPS } from '../data/appsAndStats';
import type { AppRoute } from '../types';
import { AppIconByName } from './AppIcon';

interface FocusTimerScreenProps {
  activeTaskTitle: string | null;
  blockedApps: string[];
  onToggleBlockedApp: (appName: string) => void;
  onSessionComplete: (minutes: number) => void;
  onShieldIntercept: (appName: string) => void;
  enLearned: number;
  dailyGoal: number;
  onNavigate: (route: AppRoute) => void;
  onShowToast: (msg: string) => void;
}

const CIRCUMFERENCE = 2 * Math.PI * 104;
const FOCUS_DURATIONS = [25, 45, 60] as const;
const BREAK_DURATIONS = [5, 10, 15] as const;

export function FocusTimerScreen({
  activeTaskTitle,
  blockedApps,
  onToggleBlockedApp,
  onSessionComplete,
  onShieldIntercept,
  enLearned,
  dailyGoal,
  onNavigate,
  onShowToast,
}: FocusTimerScreenProps) {
  const [focusMins, setFocusMins] = useState<number>(25);
  const [breakMins, setBreakMins] = useState<number>(5);
  const [isBreakMode, setIsBreakMode] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(true);
  const [completedRounds, setCompletedRounds] = useState(2);
  const [shieldModalApp, setShieldModalApp] = useState<string | null>(null);

  const isForceLocked = isRunning && !isBreakMode && remainingSeconds > 0;

  useEffect(() => {
    if (!isRunning || remainingSeconds <= 0) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (!isBreakMode) {
            setCompletedRounds((r) => r + 1);
            onSessionComplete(Math.round(totalSeconds / 60));
            onShowToast(`太棒了！完成本次專注，可以休息 ${breakMins} 分鐘`);
          } else {
            setIsBreakMode(false);
            onShowToast('休息結束，隨時可以開始下一輪專注');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, remainingSeconds, isBreakMode, breakMins, totalSeconds, onSessionComplete, onShowToast]);

  const displayMins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const displaySecs = String(remainingSeconds % 60).padStart(2, '0');
  const timerText = `${displayMins}:${displaySecs}`;

  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 1;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const roundDisplay = Math.min(5, completedRounds + 1);
  const statusBadgeText =
    remainingSeconds === 0 && !isBreakMode
      ? `已完成第 ${Math.max(1, completedRounds)} 顆番茄鐘`
      : remainingSeconds === 0 && isBreakMode
      ? `休息結束 · 準備第 ${roundDisplay} / 5 顆`
      : isBreakMode
      ? isRunning
        ? '短休息中 · 放鬆一下'
        : '休息已暫停'
      : isRunning
      ? `深度專注中 · 第 ${roundDisplay} / 5 顆`
      : remainingSeconds === totalSeconds
      ? `準備就緒 · 第 ${roundDisplay} / 5 顆`
      : `已暫停 · 第 ${roundDisplay} / 5 顆`;

  const phaseLabel = isBreakMode
    ? `休息時間 ${breakMins}:00`
    : `專注目標 ${Math.floor(totalSeconds / 60)}:00`;

  function handleSelectFocusDuration(mins: number) {
    setFocusMins(mins);
    setIsBreakMode(false);
    setTotalSeconds(mins * 60);
    setRemainingSeconds(mins * 60);
    setIsRunning(true);
    onShowToast(`已切換為 ${mins} 分鐘專注`);
  }

  function handleSelectBreakDuration(mins: number) {
    setBreakMins(mins);
    if (isBreakMode) {
      setTotalSeconds(mins * 60);
      setRemainingSeconds(mins * 60);
    }
    onShowToast(`已設定休息時長為 ${mins} 分鐘`);
  }

  function handlePrimaryToggle() {
    if (remainingSeconds === 0 && !isBreakMode) {
      setIsBreakMode(true);
      setTotalSeconds(breakMins * 60);
      setRemainingSeconds(breakMins * 60);
      setIsRunning(true);
      onShowToast(`開始休息 ${breakMins} 分鐘`);
      return;
    }
    if (remainingSeconds === 0 && isBreakMode) {
      setIsBreakMode(false);
      setTotalSeconds(focusMins * 60);
      setRemainingSeconds(focusMins * 60);
      setIsRunning(true);
      onShowToast(`開始 ${focusMins} 分鐘專注`);
      return;
    }
    const next = !isRunning;
    setIsRunning(next);
    if (next) {
      onShowToast(isBreakMode ? '繼續休息倒數' : '繼續專注計時');
    } else {
      onShowToast('已暫停計時');
    }
  }

  function handleReset() {
    setIsBreakMode(false);
    setTotalSeconds(focusMins * 60);
    setRemainingSeconds(focusMins * 60);
    setIsRunning(false);
    onShowToast(`已重設為 ${focusMins}:00`);
  }

  function handleFinishEarly() {
    if (remainingSeconds === 0) return;
    setRemainingSeconds(0);
    setIsRunning(false);
    if (!isBreakMode) {
      setCompletedRounds((r) => r + 1);
      onSessionComplete(Math.round(totalSeconds / 60));
      onShowToast(`已提前完成，可開始 ${breakMins} 分鐘休息`);
    } else {
      setIsBreakMode(false);
      onShowToast('已結束休息，隨時可開始下一輪');
    }
  }

  function handleAppChipClick(appName: string) {
    const isBlocked = blockedApps.includes(appName);
    if (isForceLocked && isBlocked) {
      setShieldModalApp(appName);
      onShieldIntercept(appName);
      return;
    }
    onToggleBlockedApp(appName);
    onShowToast(
      !isBlocked
        ? isForceLocked
          ? `已加入強制鎖定 ${appName}`
          : `已加入封鎖 ${appName}`
        : `已解除封鎖 ${appName}`
    );
  }

  const displayedApps = Array.from(new Set([...TIMER_CHIP_APPS, ...blockedApps])).slice(0, 8);
  const blockedActiveCount = displayedApps.filter((a) => blockedApps.includes(a)).length;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Top Status Header */}
      <header className="w-full flex flex-col items-center text-center gap-1.5 pt-2 lg:pt-0">
        <div className="inline-flex items-center gap-2 text-light-primary dark:text-dark-primary">
          <Timer className="w-4 h-4" />
          <span className="font-label text-xs font-semibold">{statusBadgeText}</span>
        </div>
        {activeTaskTitle && (
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            目前任務：{activeTaskTitle}
          </p>
        )}
      </header>

      {/* Responsive split on desktop: timer left, shield controls right */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
        {/* Left: Circular Timer + Controls */}
        <section
          aria-label="番茄鐘倒數計時"
          className="flex flex-col items-center justify-center gap-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-6 sm:p-8 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm lg:shadow-sm"
        >
          <div className="relative w-60 h-60 flex items-center justify-center">
            <svg className="w-60 h-60 -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
              <circle
                cx="120"
                cy="120"
                r="104"
                fill="none"
                className="stroke-light-surface-container-high dark:stroke-dark-surface-container-high"
                strokeWidth="12"
              />
              <circle
                cx="120"
                cy="120"
                r="104"
                fill="none"
                className={`${
                  isBreakMode
                    ? 'stroke-light-secondary dark:stroke-dark-secondary'
                    : 'stroke-light-primary dark:stroke-dark-primary'
                } transition-all duration-300`}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
              <span className="font-mono text-[38px] leading-none font-semibold tracking-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {timerText}
              </span>
              <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {phaseLabel}
              </span>
            </div>
          </div>

          {/* Duration Switcher */}
          <div className="flex items-center justify-center gap-2" role="group" aria-label="切換專注時長">
            {FOCUS_DURATIONS.map((mins) => {
              const active = !isBreakMode && focusMins === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectFocusDuration(mins)}
                  aria-pressed={active}
                  className={`px-4 py-1.5 rounded-full font-mono text-[13px] font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {mins}m
                </button>
              );
            })}
          </div>

          {/* Primary Controls */}
          <div className="w-full flex items-center justify-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={handleReset}
              aria-label="重新開始本次計時"
              className="inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-primary dark:text-dark-primary hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant active:scale-95 transition-colors duration-150 shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handlePrimaryToggle}
              className="flex-1 max-w-xs inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-150 cursor-pointer"
            >
              {remainingSeconds === 0 && !isBreakMode ? (
                <>
                  <Coffee className="w-5 h-5" />
                  <span className="font-label text-sm font-semibold whitespace-nowrap">
                    開始休息 ({breakMins}m)
                  </span>
                </>
              ) : isRunning ? (
                <>
                  <PauseCircle className="w-5 h-5" />
                  <span className="font-label text-sm font-semibold whitespace-nowrap">
                    {isBreakMode ? '暫停休息' : '暫停專注'}
                  </span>
                </>
              ) : (
                <>
                  <PlayCircle className="w-5 h-5" />
                  <span className="font-label text-sm font-semibold whitespace-nowrap">
                    {isBreakMode
                      ? '繼續休息'
                      : remainingSeconds === totalSeconds
                      ? '開始專注'
                      : '繼續專注'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleFinishEarly}
              aria-label="提前完成本次番茄鐘"
              className="inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-primary dark:text-dark-primary hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant active:scale-95 transition-colors duration-150 shadow-sm cursor-pointer"
            >
              <Check className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* Right: Active Distraction Shield + Break Strip + Vocab Suggestion */}
        <section aria-label="分心防護運作狀態" className="w-full flex flex-col gap-4">
          <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5" />
                </span>
                <div className="flex flex-col min-w-0">
                  <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {isForceLocked
                      ? '強制鎖定運作中'
                      : isBreakMode
                      ? '休息中 · 已暫時解鎖'
                      : '分心防護已暫停'}
                  </h2>
                  <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {isForceLocked
                      ? '專注中無法解除 · 點擊可預覽攔截畫面'
                      : '目前可自由調整要封鎖的 App'}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[13px] font-medium tabular-nums text-light-primary dark:text-dark-primary shrink-0">
                {isForceLocked ? `已鎖 ${blockedActiveCount} 個` : `${blockedActiveCount} 個`}
              </span>
            </header>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="強制鎖定 App 清單">
              {displayedApps.map((appName) => {
                const selected = blockedApps.includes(appName);
                return (
                  <button
                    key={appName}
                    type="button"
                    onClick={() => handleAppChipClick(appName)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                      selected
                        ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary border-light-primary/40 dark:border-dark-primary/40'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant/40 dark:border-dark-outline-variant/40 hover:bg-light-surface-container'
                    }`}
                  >
                    {selected && isForceLocked ? (
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AppIconByName name={appName} className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{appName}</span>
                  </button>
                );
              })}
            </div>
          </article>

          {/* Break Duration Strip */}
          <div className="w-full bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-2xl px-4 py-3 flex items-center justify-between gap-3 border border-light-outline-variant/30 dark:border-dark-outline-variant/30">
            <div className="flex items-center gap-2 min-w-0">
              <Coffee className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0" />
              <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                休息時長
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label="選擇休息時長">
              {BREAK_DURATIONS.map((mins) => {
                const active = breakMins === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleSelectBreakDuration(mins)}
                    aria-pressed={active}
                    className={`px-3 py-1 rounded-full font-mono text-xs font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {mins}m
                  </button>
                );
              })}
            </div>
          </div>

          {/* Break-Time Vocab Suggestion */}
          <button
            type="button"
            onClick={() => onNavigate('english')}
            className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-4 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm hover:border-light-primary/40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-150 flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-secondary dark:text-dark-secondary flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  休息時背個單字
                </span>
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  多益核心字彙 · {enLearned} / {dailyGoal}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
          </button>
        </section>
      </div>

      {/* Mock App Force-Lock Shield Modal */}
      {shieldModalApp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shield-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShieldModalApp(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/55 dark:bg-black/70 backdrop-blur-sm p-5"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-6 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-xl flex flex-col items-center text-center gap-4">
            <span className="w-14 h-14 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center">
              <Lock className="w-7 h-7" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h3
                id="shield-modal-title"
                className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                「{shieldModalApp}」已強制鎖定
              </h3>
              <p className="font-body text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                深度專注進行中（剩餘 {timerText}），本輪結束後才會自動解鎖。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShieldModalApp(null)}
              className="w-full inline-flex items-center justify-center px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-sm font-semibold shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-150 cursor-pointer"
            >
              回到專注
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
