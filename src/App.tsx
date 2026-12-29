import type { FC } from 'react';

import { Notebook } from './components/Notebook';

import { useReducedMotion } from './hooks/useReducedMotion';

export const App: FC = () => {
  const reducedMotion = useReducedMotion();
  return <Notebook reducedMotion={reducedMotion} />;
};
