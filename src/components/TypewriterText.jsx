import { useEffect, useRef, useState } from 'react';

const DEFAULT_SPEED = 20;

export default function TypewriterText({ text = '', className = '', speed = DEFAULT_SPEED, onProgress }) {
  const fullText = String(text ?? '');
  const [visibleText, setVisibleText] = useState('');
  const [done, setDone] = useState(false);
  const timerRef = useRef(null);
  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (timerRef.current) window.clearInterval(timerRef.current);
    setVisibleText('');
    setDone(false);

    if (!fullText) {
      setDone(true);
      return undefined;
    }

    if (reducedMotion) {
      setVisibleText(fullText);
      setDone(true);
      return undefined;
    }

    let index = 0;
    timerRef.current = window.setInterval(() => {
      index += 1;
      setVisibleText(fullText.slice(0, index));
      progressRef.current?.();

      if (index >= fullText.length) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
        setDone(true);
      }
    }, speed);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [fullText, speed]);

  return (
    <p className={className}>
      {!done && <span className="sr-only">{fullText}</span>}
      <span aria-hidden="true">{visibleText}</span>
      {!done && <span className="typing-cursor" aria-hidden="true">|</span>}
    </p>
  );
}
