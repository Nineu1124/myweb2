"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  clearShipLog,
  formatLogDate,
  PORT_LABELS,
  readShipLog,
  registerVisit,
  shipLogHeadline,
  subscribeShipLog,
  type ShipLogSnapshot,
} from "../_lib/ship-log";

/**
 * SHIP'S LOG readout.
 *
 * Hydration safety: state starts as `null`, so the static export and the first
 * client render both produce nothing. Storage is only read inside an effect,
 * which runs after hydration has already matched. There is no `typeof window`
 * branch during render anywhere in this component — that pattern is what
 * actually causes mismatches, because the server and the first client pass
 * would disagree.
 *
 * The readout is a plain button, not a live region: it settles in once on
 * arrival and stays put, like the rest of the telemetry. Announcing "第 3 次
 * 靠港" unprompted would be the creepy version of this feature.
 */
export default function ShipLog({ variant = "hud" }: { variant?: "hud" | "compact" }) {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [retired, setRetired] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // The log is external state, so it is subscribed to rather than copied into
  // component state. The server snapshot is null, which is also what the first
  // client render returns — storage is never read during render, so there is
  // nothing for hydration to disagree about.
  const stored = useSyncExternalStore(
    subscribeShipLog,
    readShipLog,
    () => null as ShipLogSnapshot | null,
  );
  const log = retired ? null : stored;

  // Counting the visit is a side effect, not a render input: registerVisit
  // notifies subscribers, which is what re-renders this component.
  useEffect(() => {
    registerVisit();
  }, []);

  // Wait for the cockpit to finish booting rather than racing it with a fixed
  // timeout — BootSequence owns `data-boot` on <html> and removes it when the
  // dissolve is over, whether that took 1.9s or the 120ms fast path.
  useEffect(() => {
    let timer = 0;
    const arm = () => {
      timer = window.setTimeout(() => setVisible(true), 420);
    };

    if (!document.documentElement.dataset.boot) {
      arm();
      return () => window.clearTimeout(timer);
    }

    const observer = new MutationObserver(() => {
      if (document.documentElement.dataset.boot) return;
      observer.disconnect();
      arm();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-boot"] });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // Dismiss the detail panel. Non-capture, so InstructionOverlay (which binds
  // Escape in the capture phase) still wins when both happen to be open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const onClear = useCallback(() => {
    clearShipLog();
    setCleared(true);
    setOpen(false);
    // Hold the confirmation briefly, then retire the readout for this page
    // load. Re-registering immediately would undo the clear.
    window.setTimeout(() => setRetired(true), 6000);
  }, []);

  if (!log) return null;

  const headline = shipLogHeadline(log);
  const seenCount = log.sectionsSeen.length;

  return (
    <div
      ref={rootRef}
      className={`ship-log ship-log-${variant}${visible ? " is-visible" : ""}${open ? " is-open" : ""}`}
    >
      <button
        ref={triggerRef}
        type="button"
        className="ship-log-line"
        aria-expanded={open}
        aria-controls={`ship-log-panel-${variant}`}
        aria-label={cleared ? "本地航行日志已清除" : `${headline.label}。展开日志详情`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="ship-log-tag" aria-hidden="true">
          {cleared ? "LOG" : headline.tag}
        </span>
        <span className="ship-log-text" aria-hidden="true">
          {cleared ? "本地日志已清除" : headline.text}
        </span>
      </button>

      {open && !cleared ? (
        <div
          id={`ship-log-panel-${variant}`}
          className="ship-log-panel"
          role="group"
          aria-label="航行日志详情"
        >
          <p className="ship-log-panel-head">
            航行日志 <small>SHIP&apos;S LOG</small>
          </p>

          <dl className="ship-log-rows">
            <div>
              <dt>首次靠港</dt>
              <dd>{log.available ? formatLogDate(log.firstSeen) : "——"}</dd>
            </div>
            <div>
              <dt>靠港次数</dt>
              <dd>{log.visits}</dd>
            </div>
            <div>
              <dt>已登陆</dt>
              <dd>{seenCount} / 4 星球</dd>
            </div>
            <div>
              <dt>最后停泊</dt>
              <dd>{log.lastPort ? PORT_LABELS[log.lastPort] : "尚未离港"}</dd>
            </div>
            <div>
              <dt>W-00 信标</dt>
              <dd>{log.eggFound ? "在册" : "未发现"}</dd>
            </div>
          </dl>

          <p className="ship-log-privacy">
            {log.available
              ? "这份日志只写在这台设备的浏览器里，不上传、不共享、不用于统计。"
              : "当前浏览器未允许写入本地存储，本次记录不会被保存。"}
          </p>

          <button type="button" className="ship-log-clear" onClick={onClear}>
            [清除本地日志]::clear()
          </button>
        </div>
      ) : null}

      {cleared ? (
        <p className="ship-log-cleared" role="status">
          本地日志已清除。离开本页后，下次抵达会重新建档。
        </p>
      ) : null}
    </div>
  );
}
