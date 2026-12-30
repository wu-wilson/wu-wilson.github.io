import type { CSSProperties, FC } from 'react';

import { ScribbleLink } from './ScribbleLink';

import { CONTACT_LINKS, OPENING_LINE, PROJECTS, WORK_HISTORY } from '../constants/content';

const workLineStyle: CSSProperties = { fontSize: '0.85em', color: 'rgb(var(--ink-soft))' };

const stackStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
};

const CONTACT_LINE_HEIGHT = 2;

const contactStyle: CSSProperties = {
  ...stackStyle,
  fontSize: '0.85em',
  lineHeight: CONTACT_LINE_HEIGHT,
  gap: `max(2px, var(--tap-size) - ${CONTACT_LINE_HEIGHT}em)`,
};

export const Captions: FC = () => (
  <>
    <div data-ann={0}>
      <h1>{OPENING_LINE}</h1>
    </div>

    <div data-ann={1}>
      <span>
        i built <ScribbleLink href={PROJECTS.krawly.href} label={PROJECTS.krawly.label} />, a
        crawler that maps any website and flags what's broken.
      </span>
    </div>

    <div data-ann={2}>
      <span>
        then came <ScribbleLink href={PROJECTS.typurr.href} label={PROJECTS.typurr.label} />, a
        typing test where you earn kibble to unlock cats.
      </span>
    </div>

    <div data-ann={3}>
      <span>
        and <ScribbleLink href={PROJECTS.parrot.href} label={PROJECTS.parrot.label} />, a claude
        code plugin that repeats myself so i don't have to.
      </span>
    </div>

    <div data-ann={4}>
      <div style={stackStyle}>
        <span>when i'm not building those, i'm building at work.</span>
        {WORK_HISTORY.map((line) => (
          <span key={line} style={workLineStyle}>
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
        <div style={contactStyle}>
          {CONTACT_LINKS.map((link) => (
            <ScribbleLink key={link.href} href={link.href} label={link.label} />
          ))}
        </div>
      </div>
    </div>
  </>
);
