import { useRef, type FC } from 'react';

import { Captions } from './Captions';
import { DoodleStage } from './DoodleStage';
import { ScribbleLink } from './ScribbleLink';
import { ScrollHint } from './ScrollHint';

import { useNotebookFilm } from '../hooks/useNotebookFilm';

import { RESUME } from '../constants/content';

export const Notebook: FC = () => {
  const stageRef = useRef<HTMLElement>(null);
  useNotebookFilm(stageRef);

  return (
    <main
      ref={stageRef}
      className="graph-paper"
      style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}
    >
      <DoodleStage />
      <Captions />
      <ScrollHint />
      <ScribbleLink className="resume-link" {...RESUME} />
    </main>
  );
};
