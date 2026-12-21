import { useCallback, useEffect, useRef, useState } from 'react';
import { AppBlockerScreen } from './components/AppBlockerScreen';
import { EnglishStudyScreen } from './components/EnglishStudyScreen';
import { FocusStatsScreen } from './components/FocusStatsScreen';
import { FocusTimerScreen } from './components/FocusTimerScreen';
import { HomeScreen } from './components/HomeScreen';
import { JapaneseStudyScreen } from './components/JapaneseStudyScreen';
import { BottomNav, DesktopSidebar } from './components/Navigation';
import { Toast } from './components/Toast';
import type { AppRoute, FocusTask, ThemeMode } from './types';
import {
  loadAppExtraBlocks,
  loadBlockedApps,
  loadEnLearned,
  loadExtraBlocksTotal,
  loadExtraFocusMinutes,
  loadExtraPomodoros,
  loadJaLearned,
  loadTasks,
  loadTheme,
  saveAppExtraBlocks,
  saveBlockedApps,
  saveEnLearned,
  saveExtraBlocksTotal,
  saveExtraFocusMinutes,
  saveExtraPomodoros,
  saveJaLearned,
  saveTasks,
  saveTheme,
} from './utils/storage';

const DAILY_GOAL = 15;

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [blockedApps, setBlockedApps] = useState<string[]>(() => loadBlockedApps());
  const [enLearned, setEnLearned] = useState<number>(() => loadEnLearned());
  const [jaLearned, setJaLearned] = useState<number>(() => loadJaLearned());
  const [tasks, setTasks] = useState<FocusTask[]>(() => loadTasks());
  const [activeTaskTitle, setActiveTaskTitle] = useState<string | null>(null);
  const [extraFocusMinutes, setExtraFocusMinutes] = useState<number>(() =>
    loadExtraFocusMinutes()
  );
  const [extraPomodoros, setExtraPomodoros] = useState<number>(() => loadExtraPomodoros());
  const [extraBlocksTotal, setExtraBlocksTotal] = useState<number>(() =>
    loadExtraBlocksTotal()
  );
  const [appExtraBlocks, setAppExtraBlocks] = useState<Record<string, number>>(() =>
    loadAppExtraBlocks()
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      showToast(next === 'dark' ? '已切換為深色模式' : '已切換為淺色模式');
      return next;
    });
  }, [showToast]);

  const handleSaveBlockedApps = useCallback(
    (next: string[]) => {
      setBlockedApps(next);
      saveBlockedApps(next);
      setRoute('home');
      showToast(`已更新專注封鎖清單（${next.length} 個 App）`);
    },
    [showToast]
  );

  const handleToggleBlockedApp = useCallback((appName: string) => {
    setBlockedApps((prev) => {
      const next = prev.includes(appName)
        ? prev.filter((item) => item !== appName)
        : [...prev, appName];
      saveBlockedApps(next);
      return next;
    });
  }, []);

  const handleEnCorrect = useCallback(() => {
    setEnLearned((prev) => {
      const next = Math.min(DAILY_GOAL, prev + 1);
      saveEnLearned(next);
      return next;
    });
  }, []);

  const handleJaCorrect = useCallback(() => {
    setJaLearned((prev) => {
      const next = Math.min(DAILY_GOAL, prev + 1);
      saveJaLearned(next);
      return next;
    });
  }, []);

  const handleToggleTask = useCallback(
    (id: string) => {
      setTasks((prev) => {
        const next = prev.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t
        );
        saveTasks(next);
        const toggled = next.find((t) => t.id === id);
        if (toggled?.completed) {
          showToast(`已完成：${toggled.title}`);
        }
        return next;
      });
    },
    [showToast]
  );

  const handleAddTask = useCallback(
    (title: string, estimated: number) => {
      const newTask: FocusTask = {
        id: `task-${Date.now()}`,
        title,
        estimated,
        completedPomodoros: 0,
        completed: false,
      };
      setTasks((prev) => {
        const next = [newTask, ...prev];
        saveTasks(next);
        return next;
      });
      showToast(`已加入任務：${title}`);
    },
    [showToast]
  );

  const handleStartTaskFocus = useCallback(
    (task: FocusTask) => {
      setActiveTaskTitle(task.title);
      setRoute('timer');
      showToast(`已切換專注任務：${task.title}`);
    },
    [showToast]
  );

  const handleSessionComplete = useCallback((minutes: number) => {
    setExtraFocusMinutes((prev) => {
      const next = prev + minutes;
      saveExtraFocusMinutes(next);
      return next;
    });
    setExtraPomodoros((prev) => {
      const next = prev + 1;
      saveExtraPomodoros(next);
      return next;
    });
  }, []);

  const handleShieldIntercept = useCallback((appName: string) => {
    setExtraBlocksTotal((prev) => {
      const next = prev + 1;
      saveExtraBlocksTotal(next);
      return next;
    });
    setAppExtraBlocks((prev) => {
      const next = { ...prev, [appName]: (prev[appName] || 0) + 1 };
      saveAppExtraBlocks(next);
      return next;
    });
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const showBottomPadding = route === 'home' || route === 'timer' || route === 'stats';

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex transition-colors duration-150">
      <DesktopSidebar
        route={route}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        blockedCount={blockedApps.length}
        enLearned={enLearned}
        jaLearned={jaLearned}
        dailyGoal={DAILY_GOAL}
      />

      <main
        className={`flex-1 w-full px-5 py-6 lg:px-10 lg:py-9 ${
          showBottomPadding ? 'pb-28 lg:pb-10' : 'pb-10'
        }`}
      >
        <div className="max-w-md lg:max-w-4xl mx-auto">
          {route === 'home' && (
            <HomeScreen
              theme={theme}
              onToggleTheme={handleToggleTheme}
              blockedApps={blockedApps}
              enLearned={enLearned}
              jaLearned={jaLearned}
              dailyGoal={DAILY_GOAL}
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onStartTaskFocus={handleStartTaskFocus}
              onNavigate={navigate}
            />
          )}

          {route === 'app-blocker' && (
            <AppBlockerScreen
              blockedApps={blockedApps}
              onSave={handleSaveBlockedApps}
              onBack={() => navigate('home')}
            />
          )}

          {route === 'english' && (
            <EnglishStudyScreen
              learnedCount={enLearned}
              dailyGoal={DAILY_GOAL}
              onCorrectAnswer={handleEnCorrect}
              onShowToast={showToast}
              onBack={() => navigate('home')}
            />
          )}

          {route === 'japanese' && (
            <JapaneseStudyScreen
              learnedCount={jaLearned}
              dailyGoal={DAILY_GOAL}
              onCorrectAnswer={handleJaCorrect}
              onShowToast={showToast}
              onBack={() => navigate('home')}
            />
          )}

          {route === 'timer' && (
            <FocusTimerScreen
              activeTaskTitle={activeTaskTitle}
              blockedApps={blockedApps}
              onToggleBlockedApp={handleToggleBlockedApp}
              onSessionComplete={handleSessionComplete}
              onShieldIntercept={handleShieldIntercept}
              enLearned={enLearned}
              dailyGoal={DAILY_GOAL}
              onNavigate={navigate}
              onShowToast={showToast}
            />
          )}

          {route === 'stats' && (
            <FocusStatsScreen
              extraFocusMinutes={extraFocusMinutes}
              extraPomodoros={extraPomodoros}
              extraBlocksTotal={extraBlocksTotal}
              appExtraBlocks={appExtraBlocks}
            />
          )}
        </div>
      </main>

      <BottomNav route={route} onNavigate={navigate} />
      <Toast message={toastMessage} />
    </div>
  );
}
