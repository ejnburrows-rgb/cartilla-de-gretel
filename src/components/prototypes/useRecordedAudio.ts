import * as React from "react";

/**
 * Recorded Gretel audio playback hook for prototypes.
 * Policy: allowTts = false. Never uses browser/device speech synthesis.
 * If an audio recording is missing, stays completely silent while still
 * triggering a visual audio-ripple highlight for student feedback.
 */
export function useRecordedAudio() {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const timerRef = React.useRef<number | null>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [lastStatus, setLastStatus] = React.useState<"playing" | "silent" | null>(null);

  const stop = React.useCallback(() => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setLastStatus(null);
    setActiveId(null);
  }, []);

  React.useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const play = React.useCallback(
    (slotId: string, audioUrl?: string) => {
      stop();
      setActiveId(slotId);

      if (!audioUrl) {
        setLastStatus("silent");
        timerRef.current = window.setTimeout(() => {
          setActiveId((curr) => (curr === slotId ? null : curr));
        }, 700);
        return;
      }

      try {
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        setLastStatus("playing");

        const clear = () => {
          if (audioRef.current === audio) stop();
        };
        const failed = () => {
          if (audioRef.current !== audio || timerRef.current !== null) return;
          setLastStatus("silent");
          timerRef.current = window.setTimeout(clear, 650);
        };
        audio.onended = clear;
        audio.onerror = failed;
        audio.play()?.catch(failed);
      } catch {
        setLastStatus("silent");
        timerRef.current = window.setTimeout(() => {
          setActiveId((curr) => (curr === slotId ? null : curr));
        }, 650);
      }
    },
    [stop],
  );

  return { play, stop, activeId, lastStatus };
}
