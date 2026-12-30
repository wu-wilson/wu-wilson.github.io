import type { FC } from 'react';

import type { LabelledLink } from '../constants/content';

interface ScribbleLinkProps extends LabelledLink {
  className?: string;
}

export const ScribbleLink: FC<ScribbleLinkProps> = ({ href, label, className }) => {
  const opensNewTab = !href.startsWith('mailto:');
  return (
    <a
      href={href}
      className={className}
      {...(opensNewTab ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {label}
      <svg
        className="scribble"
        viewBox="0 0 60 5"
        preserveAspectRatio="none"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      >
        <path d="M1.5 3.1 Q16 0.9 30 2.7 Q44 4.5 58.5 1.9" vectorEffect="non-scaling-stroke" />
      </svg>
    </a>
  );
};
