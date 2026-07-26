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
    if (window.sessionStorage.getItem(storageKey) === "dismissed") {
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

    const initialTimer = window.setTimeout(reveal, 1450);
    const cycleTimer = window.setInterval(reveal, 30000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(cycleTimer);
      hideTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [storageKey]);

  const dismiss = () => {
    setVisible(false);
    setDismissed(true);
    window.sessionStorage.setItem(storageKey, "dismissed");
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
