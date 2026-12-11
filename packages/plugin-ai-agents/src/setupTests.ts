import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/',
});

(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
(globalThis as any).HTMLElement = dom.window.HTMLElement;
// MUI's Modal/Portal machinery (used by Dialog) checks `instanceof
// DocumentFragment` when mounting into a container.
(globalThis as any).DocumentFragment = dom.window.DocumentFragment;

// react-aria (behind @backstage/ui) reaches for many DOM globals (`Image`,
// `SVGElement`, `Element`, `getComputedStyle`, the `*Event` classes, ...).
// Expose the jsdom ones that Node does not define itself, like
// jest-environment-jsdom does; Node's own globals (fetch, URL, timers,
// console, ...) stay untouched.
for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (key in globalThis) continue;
  const descriptor = Object.getOwnPropertyDescriptor(dom.window, key);
  if (descriptor) {
    Object.defineProperty(globalThis, key, {
      ...descriptor,
      configurable: true,
    });
  }
}
// Node defines these natively, but jsdom's `dispatchEvent` only accepts its
// own event classes, so code that does `el.dispatchEvent(new CustomEvent())`
// needs the jsdom ones.
for (const key of ['Event', 'CustomEvent'] as const) {
  (globalThis as any)[key] = (dom.window as any)[key];
}

// navigator is read-only in Node, so use Object.defineProperty
try {
  Object.defineProperty(globalThis, 'navigator', {
    value: dom.window.navigator,
    configurable: true,
  });
} catch (e) {
  // Already defined, skip
}

(globalThis as any).matchMedia =
  (globalThis as any).matchMedia ??
  ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));

// MUI's TextareaAutosize (multiline TextField) schedules via rAF on unmount;
// jsdom in Node does not provide it.
(globalThis as any).requestAnimationFrame =
  (globalThis as any).requestAnimationFrame ??
  ((cb: FrameRequestCallback) => setTimeout(cb, 0));
(globalThis as any).cancelAnimationFrame =
  (globalThis as any).cancelAnimationFrame ??
  ((id: number) => clearTimeout(id));
// BUI 0.20's react-aria reads rAF from `window`, not the Node global.
(globalThis as any).window.requestAnimationFrame = (
  globalThis as any
).requestAnimationFrame;
(globalThis as any).window.cancelAnimationFrame = (
  globalThis as any
).cancelAnimationFrame;

// jsdom has no matchMedia; MUI's useMediaQuery and reduced-motion checks need it.
if (typeof (globalThis as any).window?.matchMedia !== 'function') {
  (globalThis as any).window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  });
}
