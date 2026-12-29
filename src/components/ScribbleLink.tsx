import type { CSSProperties, FC } from 'react';

interface ScribbleLinkProps {
  href: string;
  label: string;
  className?: string;
  style?: CSSProperties;
}

export const ScribbleLink: FC<ScribbleLinkProps> = ({ href, label, className, style }) => {
  const opensNewTab = !href.startsWith('mailto:');
  return (
    <a
      href={href}
      className={className}
      style={style}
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
