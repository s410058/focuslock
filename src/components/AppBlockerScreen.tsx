import { useMemo, useState } from 'react';
import { ArrowLeft, Search, Check, Shield } from 'lucide-react';
import { APP_CATEGORIES, BLOCKABLE_APPS } from '../data/appsAndStats';
import type { AppCategory } from '../types';
import { AppIcon } from './AppIcon';

interface AppBlockerScreenProps {
  blockedApps: string[];
  onSave: (apps: string[]) => void;
  onBack: () => void;
}

export function AppBlockerScreen({ blockedApps, onSave, onBack }: AppBlockerScreenProps) {
  const [draft, setDraft] = useState<string[]>(blockedApps);
  const [category, setCategory] = useState<AppCategory>('all');
  const [query, setQuery] = useState('');

  const filteredApps = useMemo(() => {
    return BLOCKABLE_APPS.filter((app) => {
      const matchCat = category === 'all' || app.category === category;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.categoryLabel.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, query]);

  function toggleApp(name: string) {
    setDraft((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  }

  function handleSelectCommon() {
    const common = ['Instagram', 'Threads', 'YouTube', 'TikTok'];
    setDraft(common);
  }

  function handleClear() {
    setDraft([]);
  }

  return (
    <div className="flex flex-col gap-5 pb-24 lg:pb-8">
      {/* Contextual Header */}
      <header className="flex items-center justify-between gap-3 pt-2 lg:pt-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回首頁"
            className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-primary dark:text-dark-primary hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant active:scale-95 transition-colors duration-150 shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
              專注封鎖 App
            </h1>
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              專注期間自動攔截已選取的應用程式
            </span>
          </div>
        </div>

        <span className="font-mono text-[13px] font-medium tabular-nums text-light-primary dark:text-dark-primary shrink-0">
          已選 {draft.length} 個
        </span>
      </header>

      {/* Search & Filter Toolbar */}
      <section className="flex flex-col gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋 App 名稱或類型"
            aria-label="搜尋應用程式"
            className="w-full rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 pl-11 pr-4 py-3 font-body text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="分類篩選">
            {APP_CATEGORIES.map((cat) => {
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  aria-pressed={active}
                  className={`px-3.5 py-1.5 rounded-full font-label text-xs font-semibold shrink-0 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs font-medium">
            <button
              type="button"
              onClick={handleSelectCommon}
              className="text-light-primary dark:text-dark-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              選取常用社群
            </button>
            <span className="text-light-outline-variant" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={handleClear}
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error cursor-pointer whitespace-nowrap"
            >
              清除全部
            </button>
          </div>
        </div>
      </section>

      {/* Apps List */}
      <section aria-label="可封鎖 App 清單">
        {filteredApps.length === 0 ? (
          <div className="rounded-3xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40 p-10 text-center flex flex-col items-center gap-2">
            <Shield className="w-8 h-8 text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/60" />
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              找不到符合「{query}」的應用程式
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredApps.map((app) => {
              const selected = draft.includes(app.name);
              return (
                <li key={app.id}>
                  <button
                    type="button"
                    onClick={() => toggleApp(app.name)}
                    aria-pressed={selected}
                    className={`w-full text-left rounded-2xl p-4 border transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'bg-light-surface-variant/45 dark:bg-dark-surface-variant/35 border-light-primary/50 dark:border-dark-primary/50'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant/40 dark:border-dark-outline-variant/40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150 ${
                          selected
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        <AppIcon iconKey={app.iconKey} className="w-5 h-5" />
                      </span>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {app.name}
                        </span>
                        <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {app.categoryLabel} · {app.description}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors duration-150 ${
                        selected
                          ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Save Sticky Bottom Bar on mobile / inline on desktop */}
      <div className="fixed lg:static bottom-0 left-0 right-0 z-30 p-4 lg:p-0 bg-gradient-to-t from-light-surface via-light-surface to-transparent dark:from-dark-surface dark:via-dark-surface lg:bg-none">
        <div className="max-w-md lg:max-w-none mx-auto flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="w-full lg:w-auto lg:min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-sm font-semibold shadow-md hover:bg-light-primary-container active:scale-[0.98] transition-all duration-150 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>儲存設定（{draft.length} 個）</span>
          </button>
        </div>
      </div>
    </div>
  );
}
