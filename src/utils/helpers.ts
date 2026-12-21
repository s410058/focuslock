export function speakText(text: string, lang: 'en-US' | 'ja-JP'): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = lang === 'ja-JP' ? 0.92 : 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    }
  } catch {
    // speech synthesis unavailable
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
