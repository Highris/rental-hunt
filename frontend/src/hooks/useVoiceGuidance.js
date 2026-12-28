import { useCallback, useEffect, useRef, useState } from "react";

const MUTE_KEY = "rental-hunt-voice-muted";

/** Speaks turn instructions out loud, with a mute switch. */
export function useVoiceGuidance() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [muted, setMuted] = useState(() => window.localStorage.getItem(MUTE_KEY) === "true");
  const unlocked = useRef(false);

  useEffect(() => {
    window.localStorage.setItem(MUTE_KEY, String(muted));
    if (muted && supported) window.speechSynthesis.cancel();
  }, [muted, supported]);

  // Phones only allow speech after the user taps something, so call this on Start.
  const unlock = useCallback(() => {
    if (!supported || unlocked.current) return;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    unlocked.current = true;
  }, [supported]);

  const speak = useCallback(
    (text, { interrupt = false } = {}) => {
      if (!supported || muted || !text) return;
      if (interrupt) window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.lang = "en-KE";
      window.speechSynthesis.speak(utterance);
    },
    [supported, muted]
  );

  const stop = useCallback(() => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  return { speak, stop, unlock, muted, setMuted, supported };
}