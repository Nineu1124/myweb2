const key = "nineu.ambient.paused.v1";
const changed = "nineu:ambient";
let paused = false;

export function ambientPaused() {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return paused;
  }
}

export function refreshAmbient() {
  window.dispatchEvent(new Event(changed));
}

export function pauseAmbient(value: boolean) {
  paused = value;
  try {
    if (value) sessionStorage.setItem(key, "1");
    else sessionStorage.removeItem(key);
  } catch {
    // This page can still be paused in storage-restricted browsers.
  }
  refreshAmbient();
}

// A clock for one visible piece of artwork. Time spent behind a modal or in
// another tab doesn't count towards a shooting star's flight or a reel turn.
// A painter can hold a still frame for longer by returning a delay in seconds.
export function ambientClock(
  element: Element,
  fps: number,
  paint: (seconds: number) => void | number,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let disposed = false;
  let timer = 0;
  let elapsed = 0;
  let previous = 0;
  let delay = 0;
  function tick() {
    const now = performance.now();
    // A slow initial paint can stall timers for seconds on mobile WebKit.
    // Keep deliberate holds, but never skip a whole gesture to catch up.
    elapsed += Math.min(now - previous, delay + 50);
    previous = now;
    const hold = paint(elapsed / 1000) ?? 0;
    delay = 1000 * Math.max(1 / fps, hold);
    timer = window.setTimeout(tick, delay);
  }
  function sync() {
    if (disposed) return;
    clearTimeout(timer);
    if (reduced.matches || ambientPaused()) {
      elapsed = 0;
      paint(0);
    } else if (visible && !document.hidden && !document.querySelector("dialog[open]")) {
      previous = performance.now();
      tick();
    }
  }
  const observer = new IntersectionObserver((entries) => {
    // The canvas can leave and re-enter the viewport during one layout.
    // Each clock observes a single element, so the last entry is current.
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  });
  paint(0);
  observer.observe(element);
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pageshow", sync);
  window.addEventListener(changed, sync);
  return () => {
    disposed = true;
    clearTimeout(timer);
    observer.disconnect();
    reduced.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("pageshow", sync);
    window.removeEventListener(changed, sync);
  };
}
