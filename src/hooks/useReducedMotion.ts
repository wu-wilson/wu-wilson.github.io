import { useEffect, useState } from 'react';

/** The media query for the visitor's reduced-motion preference. */
const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Track the visitor's reduced-motion preference, re-rendering when it changes.
 * @returns `true` while the visitor prefers reduced motion
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia(QUERY).matches);

  useEffect(() => {
    const list = window.matchMedia(QUERY);
    const handleChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    setReduced(list.matches);
    list.addEventListener('change', handleChange);
    return () => list.removeEventListener('change', handleChange);
  }, []);

  return reduced;
}
