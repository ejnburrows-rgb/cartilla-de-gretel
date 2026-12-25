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
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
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
          setActiveId((curr) => (curr === slotId ? null : curr));
        };

        audio.onended = clear;
        audio.onerror = () => {
          setLastStatus("silent");
          timerRef.current = window.setTimeout(clear, 650);
        };

        const maybePromise = audio.play();
        if (maybePromise && typeof maybePromise.catch === "function") {
          maybePromise.catch(() => {
            // Autoplay blocked or file unavailable: remain silent with visual ripple only.
            setLastStatus("silent");
            timerRef.current = window.setTimeout(clear, 650);
          });
        }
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
