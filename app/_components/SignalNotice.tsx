"use client";

import { useEffect, useState } from "react";

type SignalNoticeProps = {
  storageKey: string;
  title: string;
  message: string;
  code: string;
};

export default function SignalNotice({
  storageKey,
  title,
  message,
  code,
}: SignalNoticeProps) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // sessionStorage throws when the browser blocks all storage; treat that
    // as "not dismissed" instead of letting the whole tree crash.
    let stored: string | null = null;
    try {
      stored = window.sessionStorage.getItem(storageKey);
    } catch {
      stored = null;
    }
    if (stored === "dismissed") {
      return;
    }

    const hideTimers = new Set<number>();
    const reveal = () => {
      setVisible(true);
      const hideTimer = window.setTimeout(() => {
        setVisible(false);
        hideTimers.delete(hideTimer);
      }, 11000);
      hideTimers.add(hideTimer);
    };

    // Shown once per visit, after the page's own landing choreography has
    // finished talking. It used to re-fire every 30s for the whole session —
    // a panel that says the same thing forever is just an interruption.
    const initialTimer = window.setTimeout(reveal, 2600);

    return () => {
      window.clearTimeout(initialTimer);
      hideTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [storageKey]);

  const dismiss = () => {
    setVisible(false);
    setDismissed(true);
    try {
      window.sessionStorage.setItem(storageKey, "dismissed");
    } catch {
      // Storage unavailable — the notice simply reappears next session.
    }
  };

  if (dismissed) return null;

  return (
    <aside
      className={`signal-notice${visible ? " is-visible" : ""}`}
      aria-hidden={!visible}
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="signal-notice-head">
        <span><i aria-hidden="true" /> SYSTEM NOTICE</span>
        <button
          type="button"
          onPointerDown={dismiss}
          onClick={dismiss}
          aria-label="关闭系统提示"
        >
          ×
        </button>
      </div>
      <div className="signal-notice-body">
        <span className="signal-notice-mark" aria-hidden="true">
          <i />
          <b>!</b>
        </span>
        <div>
          <small>{code} / INCOMING</small>
          <strong>{title}</strong>
          <p>{message}</p>
        </div>
      </div>
      <span className="signal-notice-progress" aria-hidden="true" />
    </aside>
  );
}
