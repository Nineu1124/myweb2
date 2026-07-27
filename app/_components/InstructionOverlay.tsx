"use client";

import { useEffect, useRef } from "react";

const GUIDES = [
  {
    id: "drag",
    command: "> drag.viewport",
    caption: "按住空白处拖动，平移舷窗视野。",
    pictogram: (
      <span className="guide-stage guide-drag" aria-hidden="true">
        <i className="guide-star star-a" />
        <i className="guide-star star-b" />
        <i className="guide-star star-c" />
        <i className="guide-planet" />
        <i className="guide-cursor" />
      </span>
    ),
  },
  {
    id: "click",
    command: "> planet.select",
    caption: "点击行星查看简报，点击 EXPLORE 进入栏目。",
    pictogram: (
      <span className="guide-stage guide-click" aria-hidden="true">
        <i className="guide-planet" />
        <i className="guide-pulse" />
        <i className="guide-panel" />
      </span>
    ),
  },
  {
    id: "console",
    command: "> console.open",
    caption: "点击中央 CONSOLE 圆环，打开世界控制台。",
    pictogram: (
      <span className="guide-stage guide-console" aria-hidden="true">
        <i className="guide-ring ring-a" />
        <i className="guide-ring ring-b" />
        <i className="guide-core" />
      </span>
    ),
  },
  {
    id: "archive",
    command: "> archive.navigate",
    // Kept in lockstep with ArchiveExperience's actual bindings: horizontal
    // wheel / SHIFT+wheel / arrow keys switch worlds, vertical scroll now
    // reaches the deep archive below the stage.
    caption: "档案页 SHIFT+滚轮或 ← → 切换世界，向下滚动进入深层档案。",
    pictogram: (
      <span className="guide-stage guide-archive" aria-hidden="true">
        <i className="guide-world w-a" />
        <i className="guide-world w-b" />
        <i className="guide-world w-c" />
        <i className="guide-world w-d" />
        <i className="guide-arrow" />
      </span>
    ),
  },
  {
    id: "hud",
    command: "> hud.readout --verify",
    caption: "HUD 是真仪表：星图按你的本地恒星时旋转，航行日志只写在你自己的浏览器里。",
    pictogram: (
      <span className="guide-stage guide-hud" aria-hidden="true">
        <i className="guide-dial" />
        <i className="guide-needle" />
        <i className="guide-readline line-a" />
        <i className="guide-readline line-b" />
      </span>
    ),
  },
];

export default function InstructionOverlay({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
        "button, [href], [tabindex]:not([tabindex='-1'])",
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      // A click on the dialog body can move focus to <body>; pull the next Tab
      // back inside instead of letting it escape behind the modal.
      if (!dialogRef.current?.contains(active)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    // Capture phase so Escape is settled here before any other window handler.
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <div className="instruction-overlay" role="presentation" onClick={onClose}>
      <div
        ref={dialogRef}
        className="instruction-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="操作说明"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="instruction-head">
          <p className="instruction-eyebrow">NINEU FLIGHT MANUAL</p>
          <h2>操作说明</h2>
          <button ref={closeRef} type="button" className="instruction-close" onClick={onClose}>
            [返回]::close()
          </button>
        </header>

        <ul className="instruction-grid">
          {GUIDES.map((guide) => (
            <li key={guide.id} className={`instruction-card card-${guide.id}`}>
              {guide.pictogram}
              <code>{guide.command}</code>
              <p>{guide.caption}</p>
            </li>
          ))}
        </ul>

        <footer className="instruction-foot">
          <span>[ESC]::close()</span>
          <span>[?]::open()</span>
        </footer>
      </div>
    </div>
  );
}
