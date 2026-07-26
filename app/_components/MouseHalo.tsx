"use client";

import { useEffect, useRef, useState } from "react";

// Cursor halo: a breathing ring that trails the pointer plus a ripple burst on
// press, echoing the ship-HUD targeting reticle. Desktop fine-pointer only.
export default function MouseHalo() {
  const haloRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ripple, setRipple] = useState(0);

  useEffect(() => {
    const supports = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(supports.matches && !reduced.matches);
    update();
    supports.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      supports.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const node = haloRef.current;
    if (!node) return;

    let frame = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let settled = true;

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      node.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.4) {
        frame = window.requestAnimationFrame(tick);
      } else {
        settled = true;
        // Park the rings once the cursor stops: permanent motion sitting under
        // the user's gaze competes with everything else on the page.
        node.dataset.idle = "true";
      }
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      node.dataset.active = "true";
      delete node.dataset.idle;
      if (settled) {
        settled = false;
        frame = window.requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      delete node.dataset.active;
    };
    // Ripple is a confirmation, so it fires on hitting something interactive —
    // not on every press, which made each map drag start with a burst.
    const onDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button, [role='tab'], input, summary")) {
        setRipple((value) => value + 1);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={haloRef} className="mouse-halo" aria-hidden="true">
      <i className="halo-ring ring-slow" />
      <i className="halo-ring ring-fast" />
      <i className="halo-dot" />
      {ripple > 0 && <i key={ripple} className="halo-ripple" />}
    </div>
  );
}
