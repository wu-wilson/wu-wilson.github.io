import { Component, type ReactNode } from 'react';

import { CONTACT_LINKS, OPENING_LINE, RESUME } from '../constants/content';

interface ErrorBoundaryProps {
  children: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="graph-paper fallback">
        <h1>{OPENING_LINE}</h1>
        {[...CONTACT_LINKS, RESUME].map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </main>
    );
  }
}
