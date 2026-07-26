"use client";

import { useEffect, useState, type CSSProperties } from "react";
import LogoMark from "./LogoMark";

const BOOT_SEEN_KEY = "nineu-boot-seen";
const BLOCK_COUNT = 96; // 12 x 8 pixel dissolve grid

const CODE_LINES = [
  "> init nineu.core --channel personal-orbit",
  "[ok] star.map loaded :: 4 worlds indexed",
  "[ok] hud.telemetry linked @ 60fps",
  "> mount /soup /horizon /fog /chess",
  "[sync] idea.engine ......... 96%",
  "[sync] build.pipeline ...... 82%",
  "[sync] link.network ........ 88%",
  "> calibrate viewport --drag enabled",
  "[ok] pixel.font rendered (zpix)",
  "> verify visitor.signal",
  "[ok] signal accepted // welcome aboard",
  "$ access --grant",
];

// Deterministic pseudo-random so the SSR markup matches hydration exactly.
function blockDelay(index: number) {
  const noise = ((index * 2654435761) % 97) / 97;
  return Math.round(noise * 640) / 1000;
}

// sessionStorage throws in browsers that block all storage; never let that
// take down the whole tree or wedge the overlay open.
function readBootSeen() {
  try {
    return window.sessionStorage.getItem(BOOT_SEEN_KEY) === "yes";
  } catch {
    return false;
  }
}

function writeBootSeen() {
  try {
    window.sessionStorage.setItem(BOOT_SEEN_KEY, "yes");
  } catch {
    // Storage unavailable — the boot will simply replay next load.
  }
}

type BootPhase = "boot" | "exit" | "done";

export default function BootSequence() {
  const [phase, setPhase] = useState<BootPhase>("boot");

  useEffect(() => {
    if (phase !== "boot") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fast = reducedMotion || readBootSeen();

    const finish = () => {
      setPhase("exit");
      writeBootSeen();
    };

    const timer = window.setTimeout(finish, fast ? 120 : 1900);
    const skip = (event: Event) => {
      if (event instanceof KeyboardEvent && (event.metaKey || event.ctrlKey || event.altKey)) return;
      finish();
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "exit") return;
    const timer = window.setTimeout(() => setPhase("done"), 760);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "done") return;
    document.documentElement.dataset.boot = "active";
    return () => {
      delete document.documentElement.dataset.boot;
    };
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div className={`boot-sequence${phase === "exit" ? " is-exit" : ""}`} aria-hidden="true">
      <div className="boot-blocks">
        {Array.from({ length: BLOCK_COUNT }, (_, index) => (
          <i key={index} style={{ "--boot-delay": `${blockDelay(index)}s` } as CSSProperties} />
        ))}
      </div>

      <div className="boot-codewall">
        {CODE_LINES.map((line, index) => (
          <span key={line} style={{ "--boot-line": index } as CSSProperties}>
            {line}
          </span>
        ))}
      </div>

      <div className="boot-center">
        <LogoMark className="boot-logo" />
        <p className="boot-brand">
          nineu<b>_</b>
        </p>
        <div className="boot-progress">
          <i />
        </div>
        <p className="boot-status">[LOADING] → ACCESS SYSTEM...</p>
        <p className="boot-skip">CLICK OR PRESS ANY KEY :: skip()</p>
      </div>

      <div className="boot-scanline" />
    </div>
  );
}
