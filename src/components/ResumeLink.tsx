import type { FC } from 'react';

import { ScribbleLink } from './ScribbleLink';

import { RESUME } from '../constants/content';

export const ResumeLink: FC = () => (
  <ScribbleLink className="resume-link" href={RESUME.href} label={RESUME.label} />
);
