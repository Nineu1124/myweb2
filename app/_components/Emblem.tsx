"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { Dialog, useProjection } from "./Projection";
import { ambientClock } from "../_lib/ambient";

// Each row is a scan line. Empty pixels let the projection surface show through.
const stamps = {
  "ninth-pixel": [
    "  #############   ",
    " #ppppppppppppp#  ",
    " #p:::::::::::p#  ",
    " #p:    ooo  :p#  ",
    " #p:   opppo :p#  ",
    " #p:  #oppo##:p#  ",
    " #p: ##poo#  :p#  ",
    " #p:  ####   :p#  ",
    " #p:::::::::::p#  ",
    " #ppppppppppppp#  ",
    " #ttttttt:::prr#  ",
    "  #############   ",
    "     #ppppp#      ",
    "   ##ttttttt##    ",
    "  #############   ",
  ],
  echoes: [
    "        r        ",
    "       rpr       ",
    "        r        ",
    "   ##       ##   ",
    "  #pp#     #pp#  ",
    "  #tt#######tt#  ",
    "  #ppppppppppp#  ",
    "  #:t#######t:#  ",
    "  #pt# o o #tp#  ",
    "  #pt#  o  #tp#  ",
    "  #:t# o o #t:#  ",
    "  #pt#     #tp#  ",
    " ##tt#######tt## ",
    " #ppppppppppppp# ",
    "##ttttttttttttt##",
    "#################",
  ],
  "talking-bot": [
    "        rrr      ",
    "        rpr      ",
    "        rrr      ",
    "         p       ",
    "   ############  ",
    "  #pppppppppppp# ",
    "  #p::::::::::p# ",
    "oo#p: oo  oo :p#o",
    "ot#p: oo  oo :p#t",
    "oo#p:        :p#o",
    "  #p:  oooo  :p# ",
    "  #p::::::::::p# ",
    "   #tttttttttt#  ",
    "    ##########   ",
    "       #tt#      ",
    "    ###pppp###   ",
  ],
  operator: [
    "   p         p   ",
    "   pp       pp   ",
    "   prp     prp   ",
    "   prrppppprrp   ",
    "  ppppptptppppp  ",
    "  pppppptpppppp  ",
    "  :::::::::::::  ",
    "  :rprrr:opooo:  ",
    "  :rrrrr:ooooo:  ",
    " #p:::::p:::::p# ",
    "  ppptpp:ppptpp  ",
    " #ppppp:p:ppppp# ",
    "   tpppppppppt   ",
    "    :rrr:rrr:    ",
    "   :::r:::r:::   ",
    "  :::pptptpp:::  ",
    "  pppp:::::pppp  ",
  ],
  book: [
    "   ppppppppppp   ",
    "  p::::::::::pp  ",
    "  p:ooooooo::tp  ",
    "  p::::::::::tp  ",
    "  p:ppppppp::tp  ",
    "  p::::::::::tp  ",
    "  p:pppp:::::tp  ",
    "  p::::::::::tp  ",
    "  p:pppppp:::tp  ",
    "  p::::::::::tp  ",
    "  ptttttttttttp  ",
    " pppppppppppppp  ",
    " ptttttttttrrtp  ",
    "  ppppppppprrpp  ",
    "           rr    ",
  ],
  signal: [
    "              r  ",
    "             rpr ",
    "           o  r  ",
    "   p     o       ",
    "   pp  o         ",
    "  op p           ",
    "  ooo p          ",
    "  otootp         ",
    "  ottooop        ",
    "   ottoooop      ",
    "    ooooopp      ",
    "     tt          ",
    "    tppp         ",
    "   tppppp        ",
    "  pppppppp       ",
  ],
};
type Kind = keyof typeof stamps;
const sides = {
  "ninth-pixel": ["01", "监视器", "屏幕上是你现在看到的画面。", "慢了半秒。画面里的你还没点我。"],
  echoes: ["02", "空展厅", "你冲着遗迹喊了一声。", "回声先到了。它叫你小声点，电影已经开始了。"],
  "talking-bot": [
    "03",
    "小钉的场记单",
    "检测到八名演员，一名观众。",
    "正在更正。检测到八名演员，两名观众。",
  ],
  operator: ["04", "检票猫", "一人一票。抱着猫进场也得买两张。", "我？我在上班。"],
  book: [
    "05",
    "夹在书里的纸条",
    "如果你翻到这一页，记得替我把灯关了。",
    "纸背有一排小脚印。每一个都是正方形。",
  ],
  signal: [
    "06",
    "一条迟到的消息",
    "你听见了自己的声音。",
    "「别急着散场。刚刚坐在旁边的家伙，忘了拿走影子。」",
  ],
} as const;

function Drawing({ kind, alternate = false }: { kind: Kind; alternate?: boolean }) {
  const { proof } = useProjection();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, 44, 26);
    const ink: Record<string, string> = {
      "#": "#735467",
      p: "#f6efd8",
      t: proof ? "#4f9897" : "#c88680",
      o: "#91e5dc",
      r: "#ff857b",
      ":": "#363146",
    };
    const rows = stamps[kind];
    for (const [x, y] of [
      [5, 11],
      [36, 6],
      [39, 17],
      [10, 4],
    ]) {
      g.fillStyle = proof ? ink.o : ink.t;
      g.fillRect(x - 1, y, 3, 1);
      g.fillRect(x, y - 1, 1, 3);
    }
    g.fillStyle = ink["#"];
    for (let i = 0; i < 16; i++) g.fillRect(5 + i * 2, 23, i % 3 === 0 ? 1 : 2, 1);
    rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (!ink[ch]) return;
        g.fillStyle = ink[ch];
        g.fillRect(13 + x, 5 + y, 1, 1);
      }),
    );
    // Keep the dialogue drawings still so the second line has its own reveal.
    if (g.canvas.closest(".prop")) {
      const base = g.getImageData(0, 0, 44, 26);
      const dot = (x: number, y: number, color: string, w = 1, h = 1) => {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
      };
      return ambientClock(g.canvas, 6, (seconds) => {
        g.putImageData(base, 0, 0);
        const cycle = 4 + Number(sides[kind][0]) * 0.38;
        const t = seconds % cycle;
        if (t < 0.8) return 0.8 - t;
        const frame = Math.floor((t - 0.8) * 6);
        if (frame >= 9) return cycle - t + 0.8;
        switch (kind) {
          case "ninth-pixel":
            if (frame < 7) dot(17, 8 + frame, "#91e5dc88", 9);
            break;
          case "echoes":
            // The little light above the gate floats up a pixel and settles.
            if (frame > 1 && frame < 7) {
              g.clearRect(19, 4, 5, 5);
              dot(20, 5, ink.r, 3);
              dot(21, 4, ink.r, 1, 3);
              dot(21, 5, ink.p);
              dot(21, 14, ink.p);
            }
            break;
          case "talking-bot":
            if (frame === 3 || frame === 5) dot(19, 12, ink[":"], 6);
            dot(22, 6, frame < 4 ? ink.o : ink.p);
            break;
          case "operator": {
            const x = Math.floor(frame / 2);
            for (const side of [16, 22]) {
              dot(side + x, 12, ink.p);
              dot(side + Math.max(0, x - 1), 13, "#ffffff99");
            }
            break;
          }
          case "book":
            dot(17 + (frame % 7), 7, ink.p);
            if (frame < 5) dot(25, 20, ink.r, 2);
            break;
          case "signal": {
            const step = frame % 5;
            dot(20 + 2 * step, 9 - step, ink.p, 2);
            if (step === 4) dot(27, 6, ink.p, 3);
            break;
          }
        }
      });
    }
    if (alternate) {
      g.fillStyle = ink.r;
      if (kind === "ninth-pixel") {
        g.fillStyle = "#13101d";
        g.fillRect(16, 7, 10, 6);
        g.fillStyle = ink.r;
        g.fillRect(20, 9, 3, 3);
      } else if (kind === "operator") {
        g.fillRect(32, 6, 2, 2);
        g.fillRect(35, 6, 2, 2);
        g.fillRect(32, 7, 5, 2);
        g.fillRect(33, 9, 3, 1);
        g.fillRect(34, 10, 1, 1);
      } else if (kind === "talking-bot") {
        g.fillStyle = ink.p;
        g.fillRect(23, 11, 2, 3);
        g.fillStyle = ink.r;
        g.fillRect(23, 12, 2, 1);
      } else if (kind === "book") {
        for (let i = 0; i < 4; i++) g.fillRect(26 - i * 3, 10 + i * 2, 2, 2);
      } else if (kind === "echoes") {
        g.fillRect(20, 16, 3, 4);
      } else {
        for (let i = 0; i < 4; i++) g.fillRect(13 + i * 2, 9 - i, 1, 2 + i);
      }
    }
  }, [kind, proof, alternate]);
  return <canvas ref={ref} aria-hidden="true" className="sprite" width={44} height={26} />;
}

export function Emblem({ kind, decoration = false }: { kind: Kind; decoration?: boolean }) {
  const [line, setLine] = useState(0);
  const [number, title, first, second] = sides[kind];
  if (decoration)
    return (
      <span className="emblem">
        <Drawing kind={kind} />
      </span>
    );
  return (
    <>
      <button
        className="emblem prop enhanced"
        aria-label={"敲一敲" + title}
        aria-haspopup="dialog"
        onClick={() => setLine(1)}
      >
        <Drawing kind={kind} />
      </button>
      {line > 0 && (
        <Dialog title={title} code={"N–1124 / B-SIDE " + number} onDismiss={() => setLine(0)}>
          <div className="outtake" key={line}>
            <Drawing kind={kind} alternate={line === 2} />
            <p aria-live="polite">{line === 1 ? first : second}</p>
          </div>
          <button className="action" onClick={() => setLine(line === 1 ? 2 : 0)}>
            {line === 1 ? "然后呢？" : "收好，回去 →"}
          </button>
        </Dialog>
      )}
    </>
  );
}
