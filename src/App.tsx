import type { FC } from 'react';

import { Notebook } from './components/Notebook';

import { useReducedMotion } from './hooks/useReducedMotion';

/**
 * The root: the doodle notebook, with the reduced-motion preference threaded into its engine.
 * @returns The site
 */
export const App: FC = () => {
  const reducedMotion = useReducedMotion();
  return <Notebook reducedMotion={reducedMotion} />;
};
