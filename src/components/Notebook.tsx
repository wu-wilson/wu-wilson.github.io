import { useRef, type FC } from 'react';

import { Captions } from './Captions';
import { DoodleStage } from './DoodleStage';
import { ResumeLink } from './ResumeLink';
import { ScrollHint } from './ScrollHint';

import { useNotebookFilm } from '../hooks/useNotebookFilm';

interface NotebookProps {
  reducedMotion: boolean;
}

export const Notebook: FC<NotebookProps> = ({ reducedMotion }) => {
  const stageRef = useRef<HTMLElement>(null);
  useNotebookFilm(stageRef, reducedMotion);

  return (
    <main
      ref={stageRef}
      className="graph-paper"
      style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}
    >
      <DoodleStage />
      <Captions />
      <ScrollHint />
      <ResumeLink />
    </main>
  );
};
