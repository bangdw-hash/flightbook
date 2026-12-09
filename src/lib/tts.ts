let _voice: SpeechSynthesisVoice | null = null;

function getEnVoice(): SpeechSynthesisVoice | null {
  if (!window.speechSynthesis) return null;
  if (_voice) return _voice;
  const voices = window.speechSynthesis.getVoices();
  _voice =
    voices.find((v) => v.lang === "en-US" && v.localService) ??
    voices.find((v) => v.lang.startsWith("en-") && v.localService) ??
    voices.find((v) => v.lang.startsWith("en")) ??
    null;
  return _voice;
}

export function speak(text: string, rate = 0.9): void {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = rate;
  const v = getEnVoice();
  if (v) utter.voice = v;
  window.speechSynthesis.speak(utter);
}

export function stopTts(): void {
  window.speechSynthesis?.cancel();
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && Boolean(window.speechSynthesis);
}

// Reload voices after they load asynchronously (Chrome)
if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    _voice = null;
    getEnVoice();
  };
}
