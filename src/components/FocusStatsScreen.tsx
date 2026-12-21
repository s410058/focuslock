import { useMemo, useState } from 'react';
import { Clock, Shield } from 'lucide-react';
import {
  MONTHLY_APP_BLOCKS,
  MONTHLY_TREND_BASELINE,
  WEEKLY_TREND_BASELINE,
} from '../data/appsAndStats';
import { AppIconByName } from './AppIcon';

interface FocusStatsScreenProps {
  extraFocusMinutes: number;
  extraPomodoros: number;
  extraBlocksTotal: number;
  appExtraBlocks: Record<string, number>;
}

export function FocusStatsScreen({
  extraFocusMinutes,
  extraPomodoros,
  extraBlocksTotal,
  appExtraBlocks,
}: FocusStatsScreenProps) {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const [selectedBarIdx, setSelectedBarIdx] = useState<number>(3);

  const extraHours = extraFocusMinutes / 60;

  const chartPoints = useMemo(() => {
    const base = range === 'week' ? WEEKLY_TREND_BASELINE : MONTHLY_TREND_BASELINE;
    return base.map((pt, idx) => {
      if (idx === base.length - 1) {
        return {
          ...pt,
          pomodoros: pt.pomodoros + extraPomodoros,
          hours: Number((pt.hours + extraHours).toFixed(1)),
        };
      }
      return pt;
    });
  }, [range, extraHours, extraPomodoros]);

  const maxHours = Math.max(...chartPoints.map((p) => p.hours), 1);
  const safeSelectedIdx = Math.min(selectedBarIdx, chartPoints.length - 1);
  const activePoint = chartPoints[safeSelectedIdx];

  const totalHours =
    range === 'week'
      ? (14.5 + extraHours).toFixed(1)
      : (58.2 + extraHours).toFixed(1);
  const totalBlocks =
    range === 'week' ? 47 + extraBlocksTotal : 184 + extraBlocksTotal;
  const savedHours =
    range === 'week'
      ? (3.2 + extraBlocksTotal * 0.07).toFixed(1)
      : (12.6 + extraBlocksTotal * 0.07).toFixed(1);
  const avgDaily =
    range === 'week'
      ? ((14.5 + extraHours) / 7).toFixed(1)
      : ((58.2 + extraHours) / 30).toFixed(1);

  const breakdownApps = useMemo(() => {
    const base = [
      {
        name: 'Instagram',
        count: (range === 'week' ? 19 : MONTHLY_APP_BLOCKS.Instagram) + (appExtraBlocks.Instagram || 0),
        barClass: 'bg-light-primary dark:bg-dark-primary',
      },
      {
        name: 'Threads',
        count: (range === 'week' ? 14 : MONTHLY_APP_BLOCKS.Threads) + (appExtraBlocks.Threads || 0),
        barClass: 'bg-light-primary-container dark:bg-dark-primary-container',
      },
      {
        name: 'YouTube',
        count: (range === 'week' ? 9 : MONTHLY_APP_BLOCKS.YouTube) + (appExtraBlocks.YouTube || 0),
        barClass: 'bg-light-secondary dark:bg-dark-secondary',
      },
      {
        name: 'TikTok',
        count: (range === 'week' ? 5 : MONTHLY_APP_BLOCKS.TikTok) + (appExtraBlocks.TikTok || 0),
        barClass: 'bg-accent-coral',
      },
    ];
    const maxCount = Math.max(...base.map((a) => a.count), 1);
    return base.map((item) => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100),
    }));
  }, [range, appExtraBlocks]);

  const subtitleText =
    activePoint.isPeak
      ? `${activePoint.day}表現最佳 · 共 ${activePoint.pomodoros} 顆番茄鐘（${activePoint.hours}h）`
      : `${activePoint.day} · ${activePoint.pomodoros} 顆番茄鐘（${activePoint.hours}h）`;

  function handleRangeChange(next: 'week' | 'month') {
    setRange(next);
    setSelectedBarIdx(next === 'week' ? 3 : 1);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 pt-2 lg:pt-0">
        <div className="flex flex-col gap-0.5">
          <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            連續專注 6 天
          </span>
          <h1 className="font-display text-[28px] lg:text-[34px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            專注統計
          </h1>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
          role="group"
          aria-label="切換統計區間"
        >
          <button
            type="button"
            onClick={() => handleRangeChange('week')}
            aria-pressed={range === 'week'}
            className={`px-4 py-1.5 rounded-full font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              range === 'week'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            本週
          </button>
          <button
            type="button"
            onClick={() => handleRangeChange('month')}
            aria-pressed={range === 'month'}
            className={`px-4 py-1.5 rounded-full font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              range === 'month'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            本月
          </button>
        </div>
      </header>

      {/* Key Metrics */}
      <section aria-label="核心專注數據" className="grid grid-cols-2 gap-4 items-stretch">
        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              累計專注時長
            </span>
            <Clock className="w-[18px] h-[18px] text-light-primary dark:text-dark-primary shrink-0" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[28px] leading-tight font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {totalHours}h
            </span>
            <span className="font-body text-xs text-light-primary dark:text-dark-primary">
              {range === 'week' ? '較上週 +18%' : '較上月 +24%'}
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              成功擋下分心
            </span>
            <Shield className="w-[18px] h-[18px] text-light-secondary dark:text-dark-secondary shrink-0" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[28px] leading-tight font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {totalBlocks} 次
            </span>
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              省下約 {savedHours} 小時
            </span>
          </div>
        </article>
      </section>

      {/* Chart & Breakdown responsive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Focus Trend Bar Chart */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 sm:p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col justify-between gap-6">
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
                {range === 'week' ? '每日專注趨勢' : '每週專注趨勢'}
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {subtitleText}
              </p>
            </div>
            <span className="font-mono text-[13px] font-medium tabular-nums text-light-primary dark:text-dark-primary shrink-0">
              日均 {avgDaily}h
            </span>
          </header>

          <div
            className={`grid ${
              range === 'week' ? 'grid-cols-7' : 'grid-cols-4'
            } items-end gap-2 sm:gap-3 pt-2`}
            role="list"
            aria-label="專注時數長條圖"
          >
            {chartPoints.map((pt, idx) => {
              const active = idx === safeSelectedIdx;
              const heightPct = Math.max(18, Math.round((pt.hours / maxHours) * 100));
              return (
                <button
                  key={pt.day}
                  type="button"
                  role="listitem"
                  onClick={() => setSelectedBarIdx(idx)}
                  aria-pressed={active}
                  className="flex flex-col items-center gap-2.5 group cursor-pointer"
                >
                  <div className="w-full h-36 flex items-end justify-center">
                    <span
                      style={{ height: `${heightPct}%` }}
                      className={`${
                        range === 'week' ? 'w-5 sm:w-6' : 'w-9 sm:w-11'
                      } rounded-t-lg transition-all duration-200 ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary'
                          : 'bg-light-surface-variant dark:bg-dark-surface-variant group-hover:bg-light-primary/60 dark:group-hover:bg-dark-primary/60'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-label text-xs font-semibold tabular-nums ${
                      active
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {pt.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </article>

        {/* Blocked Apps Breakdown */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 sm:p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
              最常被擋下的 App
            </h2>
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              專注期間觸發次數
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {breakdownApps.map((app) => (
              <div key={app.name} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                      <AppIconByName name={app.name} className="w-4 h-4" />
                    </span>
                    <span className="font-label text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {app.name}
                    </span>
                  </div>
                  <span className="font-mono text-[13px] font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {app.count} 次
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${app.barClass}`}
                    style={{ width: `${app.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
