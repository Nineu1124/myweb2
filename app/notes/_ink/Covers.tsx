"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useProjection } from "../../_components/Projection";
import type { NoteId } from "../../_lib/note-routes";
import { Print } from "./Canvas";
import { animateDesk } from "./desk";
import { universe } from "./universe";
import { cat, sitting } from "./cat";
import { bay } from "./bay";
import { initialPort } from "./cargo";
import { trees, showBoth } from "./trees";
import { cards, firstDeal } from "./cards";
import { reel } from "./pixel";
import styles from "../shelf.module.css";

export function Desk() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { proof } = useProjection();
  const [lit, setLit] = useState(true);
  const previous = useRef(lit);
  useLayoutEffect(() => {
    const changed = previous.current !== lit;
    previous.current = lit;
    return animateDesk(ref.current!, proof, lit, changed);
  }, [proof, lit]);
  return (
    <div className={styles.window}>
      <div className={styles.scene}>
        <canvas width={384} height={96} ref={ref} aria-hidden="true" />
        <button
          className={styles.lamp + " enhanced"}
          type="button"
          role="switch"
          aria-label="书桌台灯"
          aria-checked={lit}
          onClick={() => setLit(!lit)}
        />
        <span className="sr" role="status">
          {lit ? "台灯亮着，黑猫坐在窗边。" : "灯灭了。黑猫睡在桌上，书页间亮起一串小爪印。"}
        </span>
      </div>
    </div>
  );
}

const projector = { away: true, count: false };
export function Cover({ id }: { id: NoteId }) {
  switch (id) {
    case "universe":
      return <Print cover illustrator={universe} frame={50} />;
    case "cat":
      return <Print cover illustrator={cat} frame={sitting} />;
    case "bay":
      return <Print cover illustrator={bay} frame={initialPort} />;
    case "trees":
      return <Print cover illustrator={trees} frame={showBoth} />;
    case "cards":
      return <Print cover illustrator={cards} frame={firstDeal} />;
    case "pixel":
      return <Print cover illustrator={reel} frame={projector} />;
  }
}
