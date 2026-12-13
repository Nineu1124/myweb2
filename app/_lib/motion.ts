// Short interaction effects. Idle scenes use the visibility-aware clock in ambient.ts.
export function still() {
  return document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Run a short sequence at the art's frame rate, with no work between exposures.
export function sequence(steps: number, duration: number, draw: (step: number) => void) {
  if (still()) {
    draw(steps);
    return;
  }
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let timer = 0,
    done = false;
  function stop() {
    clearTimeout(timer);
    preference.removeEventListener("change", finish);
    window.removeEventListener("blur", finish);
    document.removeEventListener("visibilitychange", finish);
    done = true;
  }
  function finish() {
    if (!done) {
      stop();
      draw(steps);
    }
  }
  function tick() {
    const i = Math.floor(((performance.now() - start) * steps) / duration);
    if (i >= steps) return finish();
    draw(i);
    timer = window.setTimeout(
      tick,
      Math.max(4, start + ((i + 1) * duration) / steps - performance.now()),
    );
  }
  preference.addEventListener("change", finish);
  window.addEventListener("blur", finish);
  document.addEventListener("visibilitychange", finish);
  tick();
  return stop;
}

function effect(host: Element, name: string, style: Partial<CSSStyleDeclaration>) {
  const node = document.createElement("i");
  node.setAttribute("aria-hidden", "true");
  node.className = "fx " + name;
  Object.assign(node.style, style);
  const timer = window.setTimeout(remove, 940);
  function remove() {
    clearTimeout(timer);
    node.remove();
    window.removeEventListener("pagehide", remove);
  }
  node.addEventListener("animationend", remove);
  node.addEventListener("animationcancel", remove);
  window.addEventListener("pagehide", remove);
  host.append(node);
}

// Press feedback stays at the pointer even if the pressed element is replaced.
// For keyboard activation, tap the leading edge of the focused control.
export function tap(target: EventTarget | null, x?: number, y?: number) {
  if (!(target instanceof Element) || still()) return;
  const el = target.closest("a,button:enabled,summary,label");
  if (!el) return;
  if (x === undefined || y === undefined) {
    const box = el.getBoundingClientRect();
    x = box.left + 9;
    y = box.top + box.height / 2;
  }
  const parent = el.closest("dialog") ?? document.body;
  effect(parent, "tap-glint", {
    left: Math.round(x) + "px",
    top: Math.round(y) + "px",
  });
}

export function meteor(anchor: Element, id: number) {
  const sky = anchor.closest(".screen");
  if (!sky || still()) return;
  sky.querySelector(".shooting")?.remove();
  const narrow = sky.clientWidth <= 740;
  const left = narrow ? [88, 31, 76, 25] : [87, 35, 79, 25];
  const top = narrow ? [19, 12, 10, 20] : [18, 11, 32, 17];
  effect(sky, "shooting", { left: left[id] + "%", top: top[id] + "%" });
}
