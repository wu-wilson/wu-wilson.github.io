import type { FC } from 'react';

import { ScribbleLink } from './ScribbleLink';

import { RESUME } from '../constants/content';

/**
 * The resume link in the page's top-right margin, the one fixture the engine never touches.
 * @returns The corner resume link, laid out by the `.resume-link` rule in `index.css`
 */
export const ResumeLink: FC = () => (
  <ScribbleLink className="resume-link" href={RESUME.href} label={RESUME.label} />
);
