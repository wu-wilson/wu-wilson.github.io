import { useRef, type FC } from 'react';

import { Captions } from './Captions';
import { DoodleStage } from './DoodleStage';
import { ResumeLink } from './ResumeLink';
import { ScrollHint } from './ScrollHint';

import { useNotebookFilm } from '../hooks/useNotebookFilm';

import { SCROLL_LENGTH_VH } from '../constants/animations';

/** Props for {@link Notebook}. */
interface NotebookProps {
  /** When `true`, snap to the scroll position and disable the idle wobble (reduced-motion). */
  reducedMotion: boolean;
}

/**
 * The whole site: an empty scroll track driving a fixed graph-paper stage the engine paints.
 * @param reducedMotion - Forwarded to the engine to drop easing and the boil
 * @returns The scroll track and the stage, rendered once and painted by the engine from then on
 */
export const Notebook: FC<NotebookProps> = ({ reducedMotion }) => {
  const stageRef = useRef<HTMLElement>(null);
  useNotebookFilm(stageRef, reducedMotion);

  return (
    <>
      {/* Empty scroll track — its length sets the pace of the whole story. */}
      <div style={{ height: `${SCROLL_LENGTH_VH}vh` }} />

      <main
        ref={stageRef}
        className="graph-paper"
        style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}
      >
        <DoodleStage />
        <Captions />
        <ScrollHint />
        {/* Last so the one clickable fixture paints above the engine-driven layers. */}
        <ResumeLink />
      </main>
    </>
  );
};
