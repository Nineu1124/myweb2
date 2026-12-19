"use client";

import {
  Suspense,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { tap } from "../_lib/motion";
import { catCut } from "../_lib/cat-cut";
import { sectionCut } from "../_lib/section-cut";
import { useWorld } from "./World";
import { refreshAmbient } from "../_lib/ambient";
import { MENU_ORDER, PROOF_ROUTES, SECTIONS } from "../_lib/site-content";
type ProjectionState = { ready: boolean; proof: boolean; room: string | null };
const initial: ProjectionState = { ready: false, proof: false, room: null };
const ProjectionContext = createContext(initial);
export const useProjection = () => useContext(ProjectionContext);

const changed = "nineu:projection";
let temporaryQuery: string | undefined;
let pending: { from: string; to: string } | null = null;
function subscribe(update: () => void) {
  function restore() {
    temporaryQuery = undefined;
    pending = null;
    update();
  }
  window.addEventListener(changed, update);
  window.addEventListener("pageshow", restore);
  window.addEventListener("popstate", restore);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("pageshow", restore);
    window.removeEventListener("popstate", restore);
  };
}
const readQuery = () => temporaryQuery ?? window.location.search;
const readAddress = () => location.origin + location.pathname + readQuery();
const serverQuery = () => null;
function changeOption(key: "view" | "room", value: string | null, push: boolean) {
  const url = new URL(window.location.href);
  url.search = readQuery();
  if (value === null) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  try {
    if (push) window.history.pushState({ nineuRoom: true }, "", url);
    else window.history.replaceState(window.history.state, "", url);
    temporaryQuery = undefined;
  } catch {
    temporaryQuery = url.search;
  }
  window.dispatchEvent(new Event(changed));
}

export function replaceOption(key: "view" | "room", value: string | null) {
  changeOption(key, value, false);
}
export function openObject(id: string) {
  changeOption("room", id, true);
}
export function closeObject() {
  if (history.state?.nineuRoom && temporaryQuery === undefined) history.back();
  else replaceOption("room", null);
}

// Referrers only improve orientation on local journeys. Direct links and
// privacy-restricted browsers always have a normal, static way back.
export function previousPage() {
  const source = history.state?.nineuFrom ?? document.referrer;
  if (typeof source !== "string" || !source.startsWith(location.origin + "/")) return null;
  return new URL(source);
}

// Keep focus with the browser history entry. No referrer, query or
// navigation history needs to be copied to persistent storage.
function rememberLink(event: React.MouseEvent<HTMLDivElement>) {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
    return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (
    !link ||
    link.target ||
    (link.pathname === location.pathname && link.search === location.search) ||
    link.origin !== location.origin
  )
    return;
  const modal = link.closest("dialog");
  pending = { from: location.href, to: link.href };
  const returnTo = {
    index: Array.from(document.links).indexOf(link),
    target: link.pathname + link.hash,
    modal: !!modal,
    opener: modal?.dataset.opener,
    scrollY: window.scrollY,
  };
  try {
    history.replaceState({ ...history.state, nineuReturn: returnTo }, "");
  } catch {
    /* Some webviews block history writes. */
  }
}

function restoreReadingPosition(restored: boolean, clientNavigation = false) {
  const navigation = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (restored || (!clientNavigation && navigation?.type === "back_forward")) {
    const saved = history.state?.nineuReturn;
    if (!saved || document.querySelector("dialog[open]")) return;
    // A dialog's links disappear on a cold back navigation. Their index
    // can now point at an entirely unrelated address in the page behind it.
    const anchor = document.links[saved.index];
    if (saved.modal) {
      if (saved.opener) document.getElementById(saved.opener)?.focus({ preventScroll: true });
    } else if (
      anchor &&
      anchor.pathname + anchor.hash === saved.target &&
      anchor.getClientRects().length
    )
      anchor.focus({ preventScroll: true });
    return;
  }
  const source = previousPage();
  if (
    (!clientNavigation && navigation?.type !== "navigate") ||
    !source ||
    document.querySelector("dialog[open]")
  )
    return;
  if (!location.hash && location.pathname === "/") {
    const section = MENU_ORDER.find((key) => source.pathname.startsWith(SECTIONS[key].href));
    if (section) document.getElementById(section)?.focus({ preventScroll: true });
    return;
  }
  const heading = location.hash
    ? document.getElementById(location.hash.slice(1))
    : document.querySelector("main:not(.screen) h1");
  if (heading instanceof HTMLElement) {
    if (heading.tabIndex < 0) heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

// Only this observer needs useSearchParams. Keep the page's complete HTML
// outside the Suspense boundary on a static export or without JavaScript.
function RouteSync() {
  const pathname = usePathname();
  const search = useSearchParams();
  const previous = useRef(pathname);
  useLayoutEffect(() => {
    const entered = pending?.to === location.href ? pending : null;
    const from = previous.current;
    const switched = from !== pathname;
    previous.current = pathname;
    if (!switched && !entered) return;
    pending = null;
    temporaryQuery = undefined;
    if (entered) {
      try {
        history.replaceState({ ...history.state, nineuFrom: entered.from }, "");
      } catch {
        /* The destination remains usable with restricted history. */
      }
    }
    window.dispatchEvent(new Event(changed));
    if (entered) {
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ block: "start" });
      else window.scrollTo(0, 0);
    } else if (typeof history.state?.nineuReturn?.scrollY === "number") {
      window.scrollTo(0, history.state.nineuReturn.scrollY);
    }
    restoreReadingPosition(!entered, true);
    if (switched) {
      const order = (path: string) =>
        MENU_ORDER.findIndex((key) => path.startsWith(SECTIONS[key].href));
      const destination = order(pathname);
      const reverse = from.startsWith(pathname) || (destination >= 0 && destination < order(from));
      const views = search.getAll("view");
      const proof = PROOF_ROUTES.has(pathname) && views.length === 1 && views[0] === "proof";
      if (from !== "/" && destination >= 0) {
        const key = MENU_ORDER[destination];
        if (pathname === SECTIONS[key].href || key === "projects" || key === "notes")
          return sectionCut(key, proof);
      }
      return catCut(reverse, proof);
    }
  }, [pathname, search]);
  return null;
}

export function Projection({ children }: { children: ReactNode }) {
  const { phase } = useWorld();
  const address = useSyncExternalStore(subscribe, readAddress, serverQuery);
  const query = address === null ? null : new URL(address).search;
  const params = new URLSearchParams(query ?? "");
  const views = params.getAll("view");
  const rooms = params.getAll("room");
  const supported =
    query !== null && PROOF_ROUTES.has(window.location.pathname.replace(/\/?$/, "/"));
  const state = {
    ready: query !== null,
    proof: supported && views.length === 1 && views[0] === "proof",
    room: rooms.length === 1 ? rooms[0] : null,
  };

  useEffect(() => {
    if (!state.ready) return;
    restoreReadingPosition(false);
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) restoreReadingPosition(true);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [state.ready]);
  return (
    <ProjectionContext.Provider value={state}>
      <div
        className={state.proof ? "cinema proof" : "cinema"}
        data-ready={state.ready || undefined}
        data-phase={phase}
        onPointerDownCapture={(e) => {
          if (e.button === 0 && e.isPrimary) tap(e.target, e.clientX, e.clientY);
        }}
        onClickCapture={(e) => {
          if (e.detail === 0) tap(e.target);
          rememberLink(e);
          // WebKit does not always give a tapped button focus. Establish the
          // return target before the modal mounts, also for nested pixel art.
          if (e.target instanceof Element)
            e.target
              .closest<HTMLElement>('button[aria-haspopup="dialog"]')
              ?.focus({ preventScroll: true });
        }}
      >
        <a className="skip" href="#main">
          跳到主要内容
        </a>
        {children}
        <Suspense fallback={null}>
          <RouteSync />
        </Suspense>
      </div>
    </ProjectionContext.Provider>
  );
}

// Next prefetches the static route payloads. External links and local
// fragments keep their native behaviour, including modifier clicks.
export function Passage({ href, children, ...props }: ComponentProps<"a"> & { href: string }) {
  const { proof, ready } = useProjection();
  if (href.startsWith("https://"))
    return (
      <a {...props} href={href} target="_blank" rel="noreferrer">
        {children}
        <span className="exit-arrow" aria-hidden="true" />
        <span className="sr">（在新标签页打开）</span>
      </a>
    );
  let destination = href;
  // The film itself has no annotated cut. Resume the audience's side
  // on the way out without adding a public query to the secret route.
  const fromScreening =
    ready && location.pathname === "/archive/after-hours/" ? previousPage() : null;
  const side = fromScreening?.searchParams.getAll("view");
  const resume = side?.length === 1 && side[0] === "proof";
  if ((proof || resume) && href.startsWith("/") && !href.startsWith("/archive/after-hours/")) {
    const url = new URL(href, "https://nineuu.xyz");
    url.searchParams.set("view", "proof");
    destination = url.pathname + url.search + url.hash;
  }
  if (!destination.startsWith("/"))
    return (
      <a {...props} href={destination}>
        {children}
      </a>
    );
  return (
    <Link {...props} href={destination} scroll={false}>
      {children}
    </Link>
  );
}

export function ProofSwitch({ onFlip }: { onFlip?: (on: boolean) => void }) {
  const { proof } = useProjection();
  return (
    <label className="toggle enhanced">
      <input
        type="checkbox"
        aria-label="显示作者批注"
        checked={proof}
        onChange={(e) => {
          const on = e.currentTarget.checked;
          onFlip?.(on);
          replaceOption("view", on ? "proof" : null);
        }}
      />
      <i aria-hidden="true" />
      <span>
        <span className="toggle-prefix">显示作者</span>批注
      </span>
    </label>
  );
}

export function Dialog({
  title,
  code,
  onDismiss,
  children,
  returnId,
}: {
  title: string;
  code: string;
  onDismiss: () => void;
  children: ReactNode;
  returnId?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Show the dialog and move focus in the same paint as the interaction.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const active = document.activeElement;
    const before =
      returnId && active?.getAttribute("data-alternate") !== returnId
        ? document.getElementById(returnId)
        : active;
    if (before?.id) dialog.dataset.opener = before.id;
    dialog.showModal();
    refreshAmbient();
    const saved = history.state?.nineuReturn;
    const link =
      saved?.modal && returnId
        ? Array.from(dialog.querySelectorAll("a")).find((a) => a.pathname + a.hash === saved.target)
        : null;
    (
      link ??
      dialog.querySelector<HTMLElement>("[data-first]") ??
      dialog.querySelector("button")
    )?.focus();
    return () => {
      dialog.close();
      refreshAmbient();
      if (before instanceof HTMLElement && before.isConnected)
        before.focus({ preventScroll: true });
    };
  }, [returnId]);
  return (
    <dialog
      className="short"
      ref={ref}
      aria-labelledby="short-title"
      onCancel={(e) => {
        e.preventDefault();
        onDismiss();
      }}
      onKeyDown={(e) => {
        // Some mobile engines skip links when tabbing in a native dialog.
        if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey) return;
        const controls = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>("button:enabled,a[href],input:enabled"),
        ).filter((el) => el.getClientRects().length);
        if (!controls.length) return;
        const index = controls.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        controls[(index + controls.length + (e.shiftKey ? -1 : 1)) % controls.length].focus();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
    >
      <div className="short-paper">
        <header>
          <span>{code}</span>
          <button onClick={onDismiss} aria-label="关闭">
            返回 ×
          </button>
        </header>
        <div className="short-copy">
          <h2 id="short-title">{title}</h2>
          {children}
        </div>
      </div>
    </dialog>
  );
}
