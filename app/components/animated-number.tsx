import { useEffect, useRef, useState } from "react";
import { toPersianDigits } from "~/shared/persian";

/**
 * Counts up to the given value with an ease-out curve.
 *
 * The first render starts from zero so a freshly loaded dashboard feels alive;
 * later changes (live attendance updates) animate from the previous number.
 * Reduced-motion users jump straight to the final value.
 */
export function AnimatedNumber({
  value,
  duration = 900,
}: {
  value: number;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);
  const frame = useRef(0);

  useEffect(() => {
    const from = previous.current;
    const to = Math.max(0, value);
    previous.current = to;

    if (from === to) {
      setDisplay(to);
      return;
    }

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setDisplay(to);
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [value, duration]);

  return <>{toPersianDigits(display)}</>;
}
