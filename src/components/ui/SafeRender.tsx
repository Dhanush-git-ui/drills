import { Component, Suspense } from 'react';
import type { ReactNode } from 'react';

/** Leaves out an optional 3D part that can't load, instead of blanking the whole page. */
export default class SafeRender extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}
