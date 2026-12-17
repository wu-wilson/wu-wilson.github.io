import type { CSSProperties, FC } from 'react';

import { ScribbleLink } from './ScribbleLink';

import { CONTACT_LINKS, PROJECTS, WORK_HISTORY } from '../constants/content';

/** A dimmed `.85em` sub-line for the work-history entries. */
const subLineStyle: CSSProperties = { fontSize: '0.85em', color: 'rgb(var(--ink-soft))' };

/** A `.85em` contact link, its taller line keeping each stacked link a 24px tap target on a phone. */
const linkSubStyle: CSSProperties = { fontSize: '0.85em', lineHeight: 2 };

/** Column wrapper for the multi-line captions (work, contact). */
const stackStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
};

/**
 * The seven captions in scroll order, tagged `data-ann={i}` for the engine to place and wipe in.
 * @returns The caption layer
 */
export const Captions: FC = () => (
  <>
    <div data-ann={0}>
      {/* The page's heading, which Tailwind's preflight strips to a plain caption. */}
      <h1>hi, i'm wilson. i build things.</h1>
    </div>

    <div data-ann={1}>
      <span>
        i built <ScribbleLink href={PROJECTS.krawly.href} label={PROJECTS.krawly.label} />, a
        crawler that maps any website and flags what's broken.
      </span>
    </div>

    <div data-ann={2}>
      <span>
        then came <ScribbleLink href={PROJECTS.tallies.href} label={PROJECTS.tallies.label} />, a
        bill splitter that turns receipts into shareable breakdowns.
      </span>
    </div>

    <div data-ann={3}>
      <span>
        and <ScribbleLink href={PROJECTS.typurr.href} label={PROJECTS.typurr.label} />, a typing
        test where you earn kibble to unlock cats.
      </span>
    </div>

    <div data-ann={4}>
      <div style={stackStyle}>
        <span>when i'm not building those, i'm building at work.</span>
        {WORK_HISTORY.map((line) => (
          <span key={line} style={subLineStyle}>
            {line}
          </span>
        ))}
      </div>
    </div>

    <div data-ann={5}>
      <span>most of it happens over a cup of coffee.</span>
    </div>

    <div data-ann={6}>
      <div style={stackStyle}>
        <span>if you want to build something together, let's talk.</span>
        {CONTACT_LINKS.map((link) => (
          <ScribbleLink key={link.href} href={link.href} label={link.label} style={linkSubStyle} />
        ))}
      </div>
    </div>
  </>
);
