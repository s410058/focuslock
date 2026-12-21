import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  ALL_SEION_QUIZ_ITEMS,
  JAPANESE_DECK_META,
  JAPANESE_DECKS,
  KANA_GROUPS,
} from '../data/japaneseData';
import type {
  JapaneseDeckKey,
  JapaneseWord,
  KanaGroupKey,
  KanaItem,
  KanaQuizMode,
  KanaScript,
} from '../types';
import { shuffleArray, speakText } from '../utils/helpers';

interface JapaneseStudyScreenProps {
  learnedCount: number;
  dailyGoal: number;
  onCorrectAnswer: () => void;
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

type JaTab = 'vocab' | 'chart' | 'kanaQuiz';

const DECK_KEYS: JapaneseDeckKey[] = ['n5', 'travel', 'daily'];
const KANA_GROUP_KEYS: KanaGroupKey[] = ['seion', 'dakuten', 'yoon'];
const LETTERS = ['A', 'B', 'C', 'D'];

export function JapaneseStudyScreen({
  learnedCount,
  dailyGoal,
  onCorrectAnswer,
  onShowToast,
  onBack,
}: JapaneseStudyScreenProps) {
  const [activeTab, setActiveTab] = useState<JaTab>('vocab');

  // Panel 1: Vocab Quiz State
  const [deckKey, setDeckKey] = useState<JapaneseDeckKey>('n5');
  const [vocabMode, setVocabMode] = useState<'ja2zh' | 'zh2ja'>('ja2zh');
  const [wordIndex, setWordIndex] = useState(0);
  const [vocabSelectedIdx, setVocabSelectedIdx] = useState<number | null>(null);
  const [vocabCorrect, setVocabCorrect] = useState(0);
  const [vocabAnswered, setVocabAnswered] = useState(0);
  const [vocabSeed, setVocabSeed] = useState(0);

  // Panel 2: Kana Chart State
  const [kanaGroup, setKanaGroup] = useState<KanaGroupKey>('seion');
  const [kanaScript, setKanaScript] = useState<KanaScript>('hiragana');
  const [selectedKana, setSelectedKana] = useState<KanaItem>(
    ALL_SEION_QUIZ_ITEMS[0]
  );

  // Panel 3: Kana Quiz State
  const [kanaQuizMode, setKanaQuizMode] = useState<KanaQuizMode>('hira2romaji');
  const [kanaIndex, setKanaIndex] = useState(0);
  const [kanaSelectedIdx, setKanaSelectedIdx] = useState<number | null>(null);
  const [kanaCorrect, setKanaCorrect] = useState(0);
  const [kanaAnswered, setKanaAnswered] = useState(0);
  const [kanaSeed, setKanaSeed] = useState(0);

  const pct = Math.min(100, Math.round((learnedCount / dailyGoal) * 100));

  // Vocab quiz memo
  const vocabList = JAPANESE_DECKS[deckKey];
  const currentWord: JapaneseWord = vocabList[wordIndex % vocabList.length];
  const { vocabChoices, vocabCorrectIdx } = useMemo(() => {
    const distractors = shuffleArray(
      vocabList.filter((w) => w.ja !== currentWord.ja)
    ).slice(0, 3);
    const mixed = shuffleArray([currentWord, ...distractors]);
    return {
      vocabChoices: mixed,
      vocabCorrectIdx: mixed.findIndex((c) => c.ja === currentWord.ja),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckKey, wordIndex, vocabMode, vocabSeed]);

  // Kana quiz memo
  const currentKana: KanaItem = useMemo(() => {
    const pool = ALL_SEION_QUIZ_ITEMS;
    return pool[(kanaIndex + kanaSeed) % pool.length];
  }, [kanaIndex, kanaSeed]);

  const { kanaChoices, kanaCorrectIdx } = useMemo(() => {
    const distractors = shuffleArray(
      ALL_SEION_QUIZ_ITEMS.filter((k) => k.hira !== currentKana.hira)
    ).slice(0, 3);
    const mixed = shuffleArray([currentKana, ...distractors]);
    return {
      kanaChoices: mixed,
      kanaCorrectIdx: mixed.findIndex((c) => c.hira === currentKana.hira),
    };
  }, [currentKana]);

  function handleSelectVocabOption(idx: number) {
    if (vocabSelectedIdx !== null) return;
    setVocabSelectedIdx(idx);
    setVocabAnswered((n) => n + 1);
    if (idx === vocabCorrectIdx) {
      setVocabCorrect((n) => n + 1);
      onCorrectAnswer();
      onShowToast(`答對了！${currentWord.ja}`);
    } else {
      onShowToast(
        `正確答案：${vocabMode === 'ja2zh' ? currentWord.zh : currentWord.kana}`
      );
    }
  }

  function handleNextVocab() {
    setVocabSelectedIdx(null);
    setWordIndex((i) => i + 1);
    setVocabSeed((s) => s + 1);
  }

  function handleSkipVocab() {
    const skipped = currentWord.ja;
    setVocabSelectedIdx(null);
    setWordIndex((i) => i + 1);
    setVocabSeed((s) => s + 1);
    onShowToast(`已略過「${skipped}」，稍後再考`);
  }

  function handleSelectKanaOption(idx: number) {
    if (kanaSelectedIdx !== null) return;
    setKanaSelectedIdx(idx);
    setKanaAnswered((n) => n + 1);
    if (idx === kanaCorrectIdx) {
      setKanaCorrect((n) => n + 1);
      onCorrectAnswer();
      onShowToast(`答對了！${currentKana.hira} · ${currentKana.romaji}`);
    } else {
      onShowToast(`正確答案：${currentKana.hira} · ${currentKana.kata} (${currentKana.romaji})`);
    }
  }

  function handleNextKana() {
    setKanaSelectedIdx(null);
    setKanaIndex((i) => i + 1);
    setKanaSeed((s) => s + 3);
  }

  function handleTapKanaCell(item: KanaItem) {
    setSelectedKana(item);
    speakText(item.hira, 'ja-JP');
  }

  const groupData = KANA_GROUPS[kanaGroup];
  const isVocabAnswered = vocabSelectedIdx !== null;
  const isKanaAnswered = kanaSelectedIdx !== null;

  return (
    <div className="flex flex-col gap-5 pb-8 lg:max-w-2xl lg:mx-auto w-full">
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
              日文
            </h1>
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              五十音對照 · 單字四選一測驗
            </span>
          </div>
        </div>

        <span className="font-mono text-[13px] font-medium tabular-nums text-light-primary dark:text-dark-primary shrink-0">
          {learnedCount} / {dailyGoal}
        </span>
      </header>

      {/* Unified 3-Mode Tab Bar */}
      <section aria-label="日文學習模式切換" className="flex flex-col gap-3">
        <div
          className="grid grid-cols-3 p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
          role="tablist"
          aria-label="日文學習分頁"
        >
          {(
            [
              { key: 'vocab', label: '日文單字' },
              { key: 'chart', label: '五十音表' },
              { key: 'kanaQuiz', label: '假名測驗' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`py-2 rounded-full font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
          <div
            className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* PANEL 1: 日文單字四選一測驗 */}
      {activeTab === 'vocab' && (
        <section aria-label="日文單字四選一測驗" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="選擇單字庫">
              {DECK_KEYS.map((key) => {
                const active = deckKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setDeckKey(key);
                      setWordIndex(0);
                      setVocabSelectedIdx(null);
                      setVocabSeed((s) => s + 1);
                    }}
                    aria-pressed={active}
                    className={`px-4 py-1.5 rounded-full font-label text-xs font-semibold shrink-0 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {JAPANESE_DECK_META[key].label}
                  </button>
                );
              })}
            </div>

            <div
              className="inline-flex items-center p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
              role="group"
              aria-label="選擇測驗方向"
            >
              <button
                type="button"
                onClick={() => {
                  setVocabMode('ja2zh');
                  setVocabSelectedIdx(null);
                }}
                aria-pressed={vocabMode === 'ja2zh'}
                className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  vocabMode === 'ja2zh'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                日翻中
              </button>
              <button
                type="button"
                onClick={() => {
                  setVocabMode('zh2ja');
                  setVocabSelectedIdx(null);
                }}
                aria-pressed={vocabMode === 'zh2ja'}
                className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  vocabMode === 'zh2ja'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                中翻日
              </button>
            </div>
          </div>

          <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 sm:p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="font-medium text-light-secondary dark:text-dark-secondary">
                  {currentWord.pos}
                </span>
                <span aria-hidden="true">·</span>
                <span>{vocabMode === 'ja2zh' ? '日翻中' : '中翻日'}</span>
              </div>

              {(vocabMode === 'ja2zh' || isVocabAnswered) && (
                <button
                  type="button"
                  onClick={() => {
                    speakText(currentWord.kana, 'ja-JP');
                    onShowToast(`正在播放發音：${currentWord.ja}`);
                  }}
                  aria-label="播放日文發音"
                  className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary active:scale-95 transition-colors duration-150 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="flex flex-col items-center text-center gap-1.5 py-3">
              <h2 className="font-display text-[30px] sm:text-[34px] font-bold text-light-on-surface dark:text-dark-on-surface text-balance">
                {vocabMode === 'ja2zh' ? currentWord.kana : currentWord.zh}
              </h2>
              <span className="font-mono text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {vocabMode === 'ja2zh' ? currentWord.romaji : '請選出對應的日文單字'}
              </span>
            </div>

            <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="單字測驗選項">
              {vocabChoices.map((choice, idx) => {
                const isCorrectOption = idx === vocabCorrectIdx;
                const isSelected = idx === vocabSelectedIdx;
                const state: 'idle' | 'correct' | 'wrong' = !isVocabAnswered
                  ? 'idle'
                  : isCorrectOption
                  ? 'correct'
                  : isSelected
                  ? 'wrong'
                  : 'idle';

                const cls =
                  state === 'correct'
                    ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : state === 'wrong'
                    ? 'bg-light-error-container dark:bg-dark-error-container border-light-error dark:border-dark-error text-light-on-error-container dark:text-dark-on-error-container'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-high hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-light-on-surface dark:text-dark-on-surface';

                return (
                  <button
                    key={`${choice.ja}-${idx}`}
                    type="button"
                    disabled={isVocabAnswered}
                    onClick={() => handleSelectVocabOption(idx)}
                    className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors duration-150 ${
                      isVocabAnswered ? 'cursor-default' : 'cursor-pointer'
                    } ${cls}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full font-mono text-xs font-medium flex items-center justify-center shrink-0 ${
                          state === 'correct'
                            ? 'bg-light-on-primary/20 text-light-on-primary dark:bg-dark-on-primary/20 dark:text-dark-on-primary'
                            : state === 'wrong'
                            ? 'bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error'
                            : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {LETTERS[idx]}
                      </span>
                      <span className="font-body text-sm">
                        {vocabMode === 'ja2zh'
                          ? choice.zh
                          : `${choice.ja}（${choice.kana}）`}
                      </span>
                    </div>
                    {state === 'correct' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                    {state === 'wrong' && (
                      <XCircle className="w-5 h-5 shrink-0 text-light-error dark:text-dark-error" />
                    )}
                  </button>
                );
              })}
            </div>

            {isVocabAnswered && (
              <div className="border-t border-light-outline-variant/30 dark:border-dark-outline-variant/30 pt-4 flex flex-col gap-1.5 text-left">
                <div className="flex items-baseline justify-between gap-3 flex-wrap">
                  <p className="font-title text-base font-semibold text-light-primary dark:text-dark-primary">
                    {currentWord.ja} · {currentWord.zh}
                  </p>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {currentWord.reading}
                  </span>
                </div>
                <p className="font-body text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {currentWord.ex}
                </p>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {currentWord.exZh}
                </p>
              </div>
            )}
          </article>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={handleSkipVocab}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container active:scale-[0.98] transition-colors duration-150 shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="font-label text-sm font-semibold">略過此題</span>
              </button>
              <button
                type="button"
                onClick={handleNextVocab}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-150 cursor-pointer"
              >
                <span className="font-label text-sm font-semibold">下一題</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-2xl px-4 py-3 flex items-center justify-between gap-2 border border-light-outline-variant/30 dark:border-dark-outline-variant/30">
              <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                本輪答對題數
              </span>
              <span className="font-mono text-[13px] font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {vocabCorrect} / {vocabAnswered}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* PANEL 2: 五十音對照表 */}
      {activeTab === 'chart' && (
        <section aria-label="五十音對照表" className="flex flex-col gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="選擇五十音分類">
            {KANA_GROUP_KEYS.map((key) => {
              const active = kanaGroup === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setKanaGroup(key)}
                  aria-pressed={active}
                  className={`px-4 py-1.5 rounded-full font-label text-xs font-semibold shrink-0 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {KANA_GROUPS[key].label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div
              className="inline-flex items-center p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
              role="group"
              aria-label="切換平假名或片假名"
            >
              <button
                type="button"
                onClick={() => setKanaScript('hiragana')}
                aria-pressed={kanaScript === 'hiragana'}
                className={`px-4 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  kanaScript === 'hiragana'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                平假名
              </button>
              <button
                type="button"
                onClick={() => setKanaScript('katakana')}
                aria-pressed={kanaScript === 'katakana'}
                className={`px-4 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  kanaScript === 'katakana'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                片假名
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                speakText(selectedKana.hira, 'ja-JP');
                onShowToast(`發音：${selectedKana.hira} · ${selectedKana.romaji}`);
              }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-mono text-[13px] font-medium active:scale-95 transition-colors duration-150 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>
                {selectedKana.hira} · {selectedKana.kata} · {selectedKana.romaji}
              </span>
            </button>
          </div>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-4 sm:p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col gap-2">
            <div
              className={`grid ${
                groupData.cols === 5 ? 'grid-cols-5' : 'grid-cols-3'
              } gap-2 text-center pb-2 border-b border-light-outline-variant/30 dark:border-dark-outline-variant/30`}
            >
              {groupData.headers.map((h) => (
                <span
                  key={h}
                  className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {h}
                </span>
              ))}
            </div>

            <div
              className={`grid ${
                groupData.cols === 5 ? 'grid-cols-5' : 'grid-cols-3'
              } gap-2 pt-1`}
            >
              {groupData.items.map((item, idx) => {
                if (!item) {
                  return <div key={`empty-${idx}`} aria-hidden="true" />;
                }
                const isSelected = selectedKana.hira === item.hira;
                return (
                  <button
                    key={item.hira}
                    type="button"
                    onClick={() => handleTapKanaCell(item)}
                    className={`min-h-[58px] rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 active:scale-95 cursor-pointer ${
                      isSelected
                        ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-transparent hover:border-light-primary/40 dark:hover:border-dark-primary/40 text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <span className="font-display text-lg font-bold leading-none">
                      {kanaScript === 'hiragana' ? item.hira : item.kata}
                    </span>
                    <span
                      className={`font-mono text-[11px] leading-none ${
                        isSelected
                          ? 'text-light-on-primary/85 dark:text-dark-on-primary/85'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {item.romaji}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* PANEL 3: 假名四選一測驗 */}
      {activeTab === 'kanaQuiz' && (
        <section aria-label="五十音四選一測驗" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              測驗題型
            </span>
            <div
              className="inline-flex items-center p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
              role="group"
              aria-label="選擇五十音測驗題型"
            >
              {(
                [
                  { key: 'hira2romaji', label: '平假名' },
                  { key: 'kata2romaji', label: '片假名' },
                  { key: 'hira2kata', label: '平對片' },
                ] as const
              ).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setKanaQuizMode(m.key);
                    setKanaSelectedIdx(null);
                  }}
                  aria-pressed={kanaQuizMode === m.key}
                  className={`px-3 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    kanaQuizMode === m.key
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 sm:p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-light-primary dark:text-dark-primary">
                {kanaQuizMode === 'hira2romaji'
                  ? '平假名 → 拼音'
                  : kanaQuizMode === 'kata2romaji'
                  ? '片假名 → 拼音'
                  : '平假名 → 片假名'}
              </span>
              <button
                type="button"
                onClick={() => speakText(currentKana.hira, 'ja-JP')}
                aria-label="播放假名發音"
                className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary active:scale-95 transition-colors duration-150 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center gap-1.5 py-3">
              <h2 className="font-display text-5xl font-bold text-light-on-surface dark:text-dark-on-surface">
                {kanaQuizMode === 'kata2romaji' ? currentKana.kata : currentKana.hira}
              </h2>
              <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {kanaQuizMode === 'hira2kata'
                  ? '請選出對應的片假名'
                  : '請選出對應的羅馬拼音'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="假名測驗選項">
              {kanaChoices.map((choice, idx) => {
                const isCorrectOption = idx === kanaCorrectIdx;
                const isSelected = idx === kanaSelectedIdx;
                const state: 'idle' | 'correct' | 'wrong' = !isKanaAnswered
                  ? 'idle'
                  : isCorrectOption
                  ? 'correct'
                  : isSelected
                  ? 'wrong'
                  : 'idle';

                const cls =
                  state === 'correct'
                    ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : state === 'wrong'
                    ? 'bg-light-error-container dark:bg-dark-error-container border-light-error dark:border-dark-error text-light-on-error-container dark:text-dark-on-error-container'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-high hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-light-on-surface dark:text-dark-on-surface';

                return (
                  <button
                    key={`${choice.hira}-${idx}`}
                    type="button"
                    disabled={isKanaAnswered}
                    onClick={() => handleSelectKanaOption(idx)}
                    className={`min-h-[60px] px-4 py-3.5 rounded-2xl border flex items-center justify-between gap-2 transition-colors duration-150 ${
                      isKanaAnswered ? 'cursor-default' : 'cursor-pointer'
                    } ${cls}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full font-mono text-xs font-medium flex items-center justify-center shrink-0 ${
                          state === 'correct'
                            ? 'bg-light-on-primary/20 text-light-on-primary dark:bg-dark-on-primary/20 dark:text-dark-on-primary'
                            : state === 'wrong'
                            ? 'bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-error'
                            : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {LETTERS[idx]}
                      </span>
                      <span className="font-mono text-2xl font-semibold">
                        {kanaQuizMode === 'hira2kata' ? choice.kata : choice.romaji}
                      </span>
                    </div>
                    {state === 'correct' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                    {state === 'wrong' && (
                      <XCircle className="w-5 h-5 shrink-0 text-light-error dark:text-dark-error" />
                    )}
                  </button>
                );
              })}
            </div>

            {isKanaAnswered && (
              <div className="border-t border-light-outline-variant/30 dark:border-dark-outline-variant/30 pt-4 flex items-center justify-between gap-3">
                <span className="font-title text-base font-semibold text-light-primary dark:text-dark-primary">
                  {currentKana.hira} · {currentKana.kata}
                </span>
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  羅馬拼音：{currentKana.romaji}
                </span>
              </div>
            )}
          </article>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={handleNextKana}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container active:scale-[0.98] transition-colors duration-150 shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="font-label text-sm font-semibold">略過此題</span>
              </button>
              <button
                type="button"
                onClick={handleNextKana}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-150 cursor-pointer"
              >
                <span className="font-label text-sm font-semibold">下一題</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-2xl px-4 py-3 flex items-center justify-between gap-2 border border-light-outline-variant/30 dark:border-dark-outline-variant/30">
              <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                本輪答對題數
              </span>
              <span className="font-mono text-[13px] font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {kanaCorrect} / {kanaAnswered}
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
