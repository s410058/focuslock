import { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { ENGLISH_DECK_META, ENGLISH_DECKS } from '../data/englishVocab';
import type { EnglishDeckKey, EnglishWord } from '../types';
import { shuffleArray, speakText } from '../utils/helpers';

interface EnglishStudyScreenProps {
  learnedCount: number;
  dailyGoal: number;
  onCorrectAnswer: () => void;
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

const DECK_KEYS: EnglishDeckKey[] = ['toeic', 'daily', 'design'];
const LETTERS = ['A', 'B', 'C', 'D'];

export function EnglishStudyScreen({
  learnedCount,
  dailyGoal,
  onCorrectAnswer,
  onShowToast,
  onBack,
}: EnglishStudyScreenProps) {
  const [deckKey, setDeckKey] = useState<EnglishDeckKey>('toeic');
  const [mode, setMode] = useState<'en2zh' | 'zh2en'>('en2zh');
  const [wordIndex, setWordIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [answeredTotal, setAnsweredTotal] = useState(0);
  const [seed, setSeed] = useState(0);

  const list = ENGLISH_DECKS[deckKey];
  const currentItem: EnglishWord = list[wordIndex % list.length];

  const { choices, correctIdx } = useMemo(() => {
    const distractors = shuffleArray(list.filter((w) => w.en !== currentItem.en)).slice(0, 3);
    const mixed = shuffleArray([currentItem, ...distractors]);
    return {
      choices: mixed,
      correctIdx: mixed.findIndex((c) => c.en === currentItem.en),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckKey, wordIndex, mode, seed]);

  const answered = selectedIdx !== null;
  const pct = Math.min(100, Math.round((learnedCount / dailyGoal) * 100));

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (answered) return;
      setSelectedIdx(idx);
      setAnsweredTotal((n) => n + 1);

      if (idx === correctIdx) {
        setCorrectTotal((n) => n + 1);
        onCorrectAnswer();
        const reachedGoal = learnedCount + 1 >= dailyGoal && learnedCount < dailyGoal;
        onShowToast(
          reachedGoal ? '太棒了！今日 15 個單字目標已達成' : `答對了！${currentItem.en}`
        );
      } else {
        onShowToast(`正確答案：${mode === 'en2zh' ? currentItem.zh : currentItem.en}`);
      }
    },
    [answered, correctIdx, currentItem, dailyGoal, learnedCount, mode, onCorrectAnswer, onShowToast]
  );

  function handleNext() {
    setSelectedIdx(null);
    setWordIndex((i) => i + 1);
    setSeed((s) => s + 1);
  }

  function handleSkip() {
    const skipped = currentItem.en;
    setSelectedIdx(null);
    setWordIndex((i) => i + 1);
    setSeed((s) => s + 1);
    onShowToast(`已略過「${skipped}」，稍後再考`);
  }

  function handleSwitchDeck(key: EnglishDeckKey) {
    setDeckKey(key);
    setWordIndex(0);
    setSelectedIdx(null);
    setSeed((s) => s + 1);
  }

  function handleSwitchMode(nextMode: 'en2zh' | 'zh2en') {
    setMode(nextMode);
    setSelectedIdx(null);
    setSeed((s) => s + 1);
  }

  function handleSpeak() {
    speakText(currentItem.en, 'en-US');
    onShowToast(`正在播放發音：${currentItem.en}`);
  }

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
              英文
            </h1>
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              中翻英 · 英翻中四選一測驗
            </span>
          </div>
        </div>

        <span className="font-mono text-[13px] font-medium tabular-nums text-light-primary dark:text-dark-primary shrink-0">
          {learnedCount} / {dailyGoal}
        </span>
      </header>

      {/* Deck Selector, Direction Toggle & Progress Bar */}
      <section aria-label="單字庫分類與測驗模式" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="選擇單字庫">
            {DECK_KEYS.map((key) => {
              const active = deckKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSwitchDeck(key)}
                  aria-pressed={active}
                  className={`px-4 py-1.5 rounded-full font-label text-xs font-semibold shrink-0 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {ENGLISH_DECK_META[key].label}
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
              onClick={() => handleSwitchMode('en2zh')}
              aria-pressed={mode === 'en2zh'}
              className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                mode === 'en2zh'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              英翻中
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('zh2en')}
              aria-pressed={mode === 'zh2en'}
              className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                mode === 'zh2en'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              中翻英
            </button>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
          <div
            className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* Interactive 4-Choice Quiz Card */}
      <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-3xl p-5 sm:p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-sm flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="font-mono font-medium text-light-secondary dark:text-dark-secondary">
              {currentItem.pos}
            </span>
            <span aria-hidden="true">·</span>
            <span>{mode === 'en2zh' ? '英翻中' : '中翻英'}</span>
            <span aria-hidden="true">·</span>
            <span>{ENGLISH_DECK_META[deckKey].label}</span>
          </div>

          {(mode === 'en2zh' || answered) && (
            <button
              type="button"
              onClick={handleSpeak}
              aria-label="播放單字發音"
              className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary active:scale-95 transition-colors duration-150 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Prompt */}
        <div className="flex flex-col items-center text-center gap-1.5 py-3">
          <h2
            className={`${
              mode === 'en2zh'
                ? 'font-display text-[32px] sm:text-[36px] font-bold tracking-tight'
                : 'font-headline text-2xl sm:text-[26px] font-bold'
            } text-light-on-surface dark:text-dark-on-surface text-balance`}
          >
            {mode === 'en2zh' ? currentItem.en : currentItem.zh}
          </h2>
          <span className="font-mono text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {mode === 'en2zh' ? currentItem.phonetic : '請選出對應的英文單字'}
          </span>
        </div>

        {/* 4 Options */}
        <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="測驗選項">
          {choices.map((choice, idx) => {
            const isCorrectOption = idx === correctIdx;
            const isSelected = idx === selectedIdx;
            const state: 'idle' | 'correct' | 'wrong' = !answered
              ? 'idle'
              : isCorrectOption
              ? 'correct'
              : isSelected
              ? 'wrong'
              : 'idle';

            const containerClass =
              state === 'correct'
                ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : state === 'wrong'
                ? 'bg-light-error-container dark:bg-dark-error-container border-light-error dark:border-dark-error text-light-on-error-container dark:text-dark-on-error-container'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container-high hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-light-on-surface dark:text-dark-on-surface';

            const letterClass =
              state === 'correct'
                ? 'bg-light-on-primary/20 dark:bg-dark-on-primary/20 text-light-on-primary dark:text-dark-on-primary'
                : state === 'wrong'
                ? 'bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant';

            return (
              <button
                key={`${choice.en}-${idx}`}
                type="button"
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors duration-150 ${
                  answered ? 'cursor-default' : 'cursor-pointer'
                } ${containerClass}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full font-mono text-xs font-medium flex items-center justify-center shrink-0 ${letterClass}`}
                  >
                    {LETTERS[idx]}
                  </span>
                  <span
                    className={
                      mode === 'zh2en'
                        ? 'font-mono text-sm font-medium'
                        : 'font-body text-sm font-normal'
                    }
                  >
                    {mode === 'en2zh' ? choice.zh : choice.en}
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

        {/* Answer Explanation */}
        {answered && (
          <div className="border-t border-light-outline-variant/30 dark:border-dark-outline-variant/30 pt-4 flex flex-col gap-1.5 text-left">
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <p className="font-title text-base font-semibold text-light-primary dark:text-dark-primary">
                {currentItem.en} · {currentItem.zh}
              </p>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                {currentItem.phonetic}
              </span>
            </div>
            <p className="font-body text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {currentItem.ex}
            </p>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {currentItem.exZh}
            </p>
          </div>
        )}
      </article>

      {/* Navigation Controls */}
      <section aria-label="測驗操作" className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container active:scale-[0.98] transition-colors duration-150 shadow-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="font-label text-sm font-semibold">略過此題</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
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
            {correctTotal} / {answeredTotal}
          </span>
        </div>
      </section>
    </div>
  );
}
