import { useEffect, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { installPictureAudio, stopPicturePlayback, type PictureAudioStatus } from '@/lib/picture-audio';

/** Passive vocabulary support: never creates a completion requirement. */
export function PictureAudioLifecycle() {
  const href = useRouterState({ select: state => state.location.href });
  const [message, setMessage] = useState('');
  useEffect(() => installPictureAudio(), []);
  useEffect(() => { stopPicturePlayback(); setMessage(''); return stopPicturePlayback; }, [href]);
  useEffect(() => {
    let hide: number | undefined;
    const update = (event: Event) => {
      const status = (event as CustomEvent<PictureAudioStatus>).detail;
      window.clearTimeout(hide);
      if (status === "missing-recording" || status === "muted") {
        hide = window.setTimeout(() => setMessage(""), 3000);
      }
      setMessage(status === 'missing-recording' ? 'El audio de este dibujo aún no está disponible.' : status === 'muted' ? 'El sonido está silenciado.' : '');
    };
    window.addEventListener('cartilla:picture-audio-status', update);
    return () => {
      window.clearTimeout(hide);
      window.removeEventListener('cartilla:picture-audio-status', update);
    };
  }, [href]);
  return message ? <p className="picture-audio-status" role="status" aria-live="polite">{message}</p> : null;
}
