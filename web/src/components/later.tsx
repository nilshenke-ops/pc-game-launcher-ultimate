// Parts nobody sees in the first second (start animation, friends' calls, the island) come after the page stands – the start is quicker that way.
import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";

const idle = (f: () => void) => { const w = window as unknown as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => number }; if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 1200 }); else window.setTimeout(f, 300); };
/** A component that is loaded when the browser has nothing else to do, at the latest after about a second. A failed load tries again. */
export function later<P extends object = object>(load: () => Promise<{ default: unknown }>): ComponentType<P> {
  type M = { default: ComponentType<P> };
  const C = lazy(() => (load() as Promise<M>).catch(() => new Promise<M>((r) => window.setTimeout(() => (load() as Promise<M>).then(r, () => r({ default: () => null })), 4000)))) as unknown as ComponentType<P>;
  return function Later(p: P) {
    const [on, setOn] = useState(false);
    useEffect(() => { let here = true; idle(() => { if (here) setOn(true); }); return () => { here = false; }; }, []);
    return on ? <Suspense fallback={null}><C {...p} /></Suspense> : null;
  };
}
