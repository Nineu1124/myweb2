"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { SECTIONS, MENU_ORDER } from "../_lib/site-content";
import { collect } from "./Tickets";
import { Wordmark, SectionIcon, PixelSky } from "./PixelSky";
import { Dialog, Passage, ProofSwitch, replaceOption, useProjection } from "./Projection";
import { Filing, github, Mark } from "./Print";
import { Moon } from "./Moon";
import { Tape, CatCall } from "./Studio";
import { Signal } from "./Signal";
import { ambientPaused, pauseAmbient } from "../_lib/ambient";

const preference = "nineu.shortcuts.off.v1";

function Menu() {
  const [selected, select] = useState(0);
  function onKey(e: KeyboardEvent<HTMLElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    const links = Array.from(e.currentTarget.querySelectorAll("a"));
    const i = links.indexOf(e.target as HTMLAnchorElement);
    if (i < 0) return;
    e.preventDefault();
    links[(i + links.length + (e.key === "ArrowUp" ? -1 : 1)) % links.length].focus();
  }
  return (
    <nav className="menu" aria-label="nineu 的个人作品、笔记与联系方式" onKeyDown={onKey}>
      {MENU_ORDER.map((key, i) => {
        const section = SECTIONS[key];
        return (
          <Passage
            key={key}
            href={section.href}
            id={key}
            className={"choice" + (i === selected ? " on" : "")}
            onFocus={() => select(i)}
            onPointerEnter={() => select(i)}
          >
            <i className="arrow" aria-hidden="true" />
            <SectionIcon section={key} />
            <b>{section.label}</b>
            <small lang="en" aria-hidden="true">
              {section.title}
            </small>
          </Passage>
        );
      })}
    </nav>
  );
}

function fly(root: HTMLElement, on: boolean) {
  const pixel = root.querySelector<HTMLElement>(".matrix i:last-child")!;
  const socket = root.querySelector<HTMLElement>(".toggle i")!;
  const a = pixel.getBoundingClientRect(),
    b = socket.getBoundingClientRect();
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !pixel.animate ||
    a.y < 0 ||
    b.bottom > innerHeight
  )
    return;
  const dot = document.createElement("i");
  dot.className = "fleck";
  dot.setAttribute("aria-hidden", "true");
  root.append(dot);
  const pos = (x: number, y: number) => ({
    transform: `translate(${Math.round(x - 5)}px,${Math.round(y - 5)}px)`,
  });
  const center = (r: DOMRect) => pos(r.left + r.width / 2, r.top + r.height / 2);
  const path = [
    center(a),
    pos(innerWidth / 2 + Math.min(innerWidth * 0.43, 209), a.top + (b.top - a.top) * 0.65),
    center(b),
  ];
  root.classList.add("flying");
  const anim = dot.animate(on ? path : path.reverse(), {
    duration: 420,
    easing: "cubic-bezier(.3,.1,.3,1)",
  });
  // WebKit can defer the finish event on a throttled tab. Always reveal
  // the real checkbox and clear this specific animation before the next one.
  const cleanup = () => {
    if (!dot.isConnected) return;
    window.clearTimeout(expiry);
    anim.onfinish = null;
    anim.oncancel = null;
    anim.cancel();
    dot.remove();
    root.classList.remove("flying");
  };
  const expiry = window.setTimeout(cleanup, 600);
  anim.onfinish = cleanup;
  anim.oncancel = cleanup;
  return cleanup;
}

export default function SpacePortfolio() {
  const { proof, ready } = useProjection();
  const screen = useRef<HTMLElement>(null);
  const flight = useRef<(() => void) | undefined>(undefined);
  const [dialog, setDialog] = useState<"signal" | "help" | null>(null);
  const [awake, setAwake] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const shortcutOff = useRef(false);

  const discover = useCallback(() => {
    flight.current?.();
    collect("pixel");
    setDialog("signal");
  }, []);
  const showHelp = useCallback(() => {
    setDisabled(shortcutOff.current);
    setDialog("help");
  }, []);
  useEffect(() => {
    try {
      shortcutOff.current = sessionStorage.getItem(preference) === "1";
    } catch {
      /* Memory only. */
    }
    let digits = "";
    const reset = () => {
      digits = "";
      flight.current?.();
    };
    function key(e: globalThis.KeyboardEvent) {
      const el = e.target as HTMLElement;
      if (
        e.isComposing ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.defaultPrevented ||
        e.repeat ||
        shortcutOff.current ||
        el.isContentEditable ||
        el.closest("textarea,select,input:not([type=checkbox]),dialog") ||
        document.querySelector("dialog[open]")
      ) {
        digits = "";
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        showHelp();
      }
      digits = /^[0-9]$/.test(e.key) ? (digits + e.key).slice(-4) : "";
      if (digits === "1124") {
        digits = "";
        discover();
      }
    }
    window.addEventListener("keydown", key);
    window.addEventListener("blur", reset);
    window.addEventListener("pagehide", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      reset();
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", reset);
      window.removeEventListener("pagehide", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [discover, showHelp]);
  function sendPixel(on: boolean) {
    flight.current?.();
    if (screen.current) flight.current = fly(screen.current, on);
  }
  function flip() {
    sendPixel(!proof);
    replaceOption("view", proof ? null : "proof");
  }
  function close() {
    setDialog(null);
  }
  return (
    <main id="main" className="screen" ref={screen} tabIndex={-1}>
      <PixelSky />
      <div className="rim" />
      <header className="top">
        <Tape />
        {awake ? (
          <Passage
            className="moonticket"
            href="/archive/#tickets"
            aria-label="第 02 张票根，夜班观众，前往剪辑台"
          >
            <span>票根 02 /&nbsp;</span>夜班观众 →
          </Passage>
        ) : (
          <button
            type="button"
            className="mode enhanced"
            aria-label={proof ? "SIDE B，切回 A 面" : "SIDE A，翻到 B 面"}
            title={proof ? "切回 A 面" : "翻到 B 面"}
            onClick={flip}
          >
            <span lang="en" key={proof ? "b" : "a"}>
              SIDE {proof ? "B" : "A"}
            </span>
          </button>
        )}
      </header>
      <div className="center">
        <div className="brand">
          <Wordmark />
          <button
            type="button"
            className="grid"
            id="pixel"
            disabled={!ready}
            onClick={proof ? discover : flip}
            aria-label={proof ? "把第九颗像素放回右下角" : "把第九颗像素送进批注开关"}
            aria-haspopup={proof ? "dialog" : undefined}
          >
            <Mark />
          </button>
        </div>
        <p className="tagline" aria-live="polite">
          <span key={awake ? "eye" : "title"} lang={awake ? "zh-CN" : "en"}>
            {awake ? "嘘。我也在看你。" : "IDEAS IN MOTION"}
          </span>
        </p>
        <Menu />
        <ProofSwitch onFlip={sendPixel} />
        {proof && (
          <button className="whisper" aria-haspopup="dialog" onClick={discover}>
            这一格空了。
            <br />
            点一下，送它回去。
          </button>
        )}
        <div aria-live="polite" className="sr">
          {proof ? "已显示批注。标志右下角少了一格。" : ""}
        </div>
      </div>
      <CatCall home />
      <Moon
        awake={awake}
        onChange={() => {
          if (!awake) collect("moon");
          setAwake(!awake);
        }}
      />
      <footer className="foot">
        <nav aria-label="放映室工具">
          <Passage href="/archive/">
            <i aria-hidden="true" className="clapper" />
            拼胶片
          </Passage>
          <button id="help" className="enhanced" onClick={showHelp} aria-haspopup="dialog">
            <i className="pad" aria-hidden="true" />
            怎么玩
          </button>
        </nav>
        <span className="credit">
          <Filing detailed />
        </span>
        <Passage href={github}>GitHub</Passage>
      </footer>
      {dialog === "signal" && <Signal close={close} />}
      {dialog === "help" && (
        <Dialog code="TAPE 1124" title="怎么玩" onDismiss={close}>
          <ol>
            <li>菜单里的卡带装着作品，黑猫头像通往我的房间。翻书读笔记，点信封联系我。</li>
            <li>用键盘的话，按 Tab 进菜单，上下选，回车确定。</li>
            <li>左上角的磁带能调声音和天色。电线杆上那只黑猫知道游戏机在哪儿。</li>
            <li>点右上角的 SIDE A，把磁带翻个面。B 面藏着我写给自己的几句批注。</li>
            <li>名字旁边那九格，数过吗？再数一次。也可以试着敲出磁带上的四位数。</li>
            <li>
              想看午夜场，先找齐三张票根。
              <Passage href="/archive/#tickets">胶片盒里有线索。</Passage>
            </li>
          </ol>
          <p className="key-hints">
            <kbd>?</kbd> 打开说明　<kbd>Esc</kbd> 返回
          </p>
          <label className="short-pref">
            <input
              type="checkbox"
              checked={disabled}
              onChange={(e) => {
                const value = e.currentTarget.checked;
                shortcutOff.current = value;
                setDisabled(value);
                try {
                  if (value) sessionStorage.setItem(preference, "1");
                  else sessionStorage.removeItem(preference);
                } catch {
                  /* Memory only. */
                }
              }}
            />
            这次关掉单键和数字暗号
          </label>
          <label className="short-pref">
            <input
              type="checkbox"
              defaultChecked={ambientPaused()}
              onChange={(e) => pauseAmbient(e.currentTarget.checked)}
            />
            暂停待机动画
          </label>
        </Dialog>
      )}
    </main>
  );
}
