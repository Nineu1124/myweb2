"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { Dialog, Passage } from "./Projection";
import { remember, usePlayback, useWorld } from "./World";
import { phases, times, type Phase } from "../_lib/light";
import { ambientClock } from "../_lib/ambient";
import { cue, songs } from "../_lib/score";
import { pens, postcard } from "../_lib/art";
import { catColors, catPortrait, closeEyes, drawCat } from "../_lib/cat";

export function PrintView({
  phase,
  view = 0,
  cat = false,
  pet = false,
}: {
  phase: Phase;
  view?: number;
  cat?: boolean;
  pet?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    const p = pens(g);
    postcard(p, 0, 0, 168, 58, phase, view);
    if (cat) {
      p.box(0, 50, 168, 8, "#131124");
      p.box(0, 50, 168, 1, "#f9ad86");
      drawCat(p, 84, 51, { scale: 2, pet });
    }
  }, [phase, view, cat, pet]);
  return <canvas className="postcard" ref={ref} width={168} height={58} aria-hidden="true" />;
}
export function Mixer({
  windowOnly = false,
  player = false,
}: {
  windowOnly?: boolean;
  player?: boolean;
}) {
  const { time, phase, mode: preferred, volume, song, endings } = useWorld();
  const playback = usePlayback();
  const unsupported = playback === "unavailable";
  const mode = unsupported ? "off" : preferred;
  const status =
    mode === "off"
      ? "静音"
      : !volume
        ? "音量为零"
        : playback !== "running"
          ? "轻触启用"
          : mode === "fx"
            ? "仅音效"
            : "正在播放";
  const switchOn = (setting: Parameters<typeof remember>[0]) => {
    if (!window.AudioContext) return;
    remember(setting);
    cue("wire");
  };
  return (
    <div className="mixer">
      {!player && (
        <>
          <PrintView phase={phase} view={phase === "day" ? 1 : 0} />
          <div className="meter-label">
            窗外{" "}
            <span>
              {time === "auto" ? "当地时间 · " : "已固定 · "}
              {phases[phase]}
            </span>
          </div>
          <div className="deck-row sky-keys" aria-label="天色" role="group">
            {times.map((k) => (
              <button key={k} aria-pressed={time === k} onClick={() => remember({ time: k })}>
                {phases[k]}
              </button>
            ))}
          </div>
        </>
      )}
      {!windowOnly && (
        <div data-own-sound="">
          <div className="meter-label">
            声音{" "}
            {unsupported ? (
              <span role="status">浏览器没有可用的声音输出。</span>
            ) : (
              <span>{status}</span>
            )}
          </div>
          <div className="deck-row" role="group" aria-label="声音">
            {(["off", "fx", "all"] as const).map((m, i) => (
              <button key={m} aria-pressed={mode === m} onClick={() => switchOn({ mode: m })}>
                {["静音", "仅音效", "音乐和音效"][i]}
              </button>
            ))}
          </div>
          <div className="tunes">
            {songs.slice(0, endings & 4 ? 3 : 2).map((name, i) => (
              <button
                key={name}
                aria-pressed={mode === "all" && i === song}
                onClick={() => switchOn({ mode: "all", song: i })}
              >
                <i className="vinyl" aria-hidden="true" />
                <span>
                  <small>{String(i + 1).padStart(2, "0")}</small> {name}
                </span>
              </button>
            ))}
          </div>
          <label className="fader">
            音量
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={volume}
              onChange={(e) => remember({ volume: e.currentTarget.valueAsNumber })}
            />
            <span>{volume}%</span>
          </label>
        </div>
      )}
    </div>
  );
}
export function Tape({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const { mode, volume } = useWorld();
  const playing = usePlayback() === "running" && mode === "all" && volume > 0;
  return (
    <>
      <button
        className={"reel tape enhanced" + (compact ? " compact" : "")}
        aria-label="磁带，声音与天色"
        title="声音与天色"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <i className="cassette" aria-hidden="true">
          <i />
          <i />
        </i>
        {!compact && <span lang="en">TAPE 1124</span>}
        {playing && <i className="levels" aria-hidden="true" />}
      </button>
      {open && (
        <Dialog title="声音与天色" code="TAPE 1124" onDismiss={() => setOpen(false)}>
          <Mixer />
        </Dialog>
      )}
    </>
  );
}

export function CatVisit({ room = false }: { room?: boolean }) {
  const {
    affection: n,
    follows,
    phase,
    hour,
    temporary,
    endings,
    studies,
    screened,
    projected,
  } = useWorld();
  const [reply, say] = useState(0);
  const [gift, show] = useState(false);
  const words = [
    "嗯？你也听到那台游戏机在响吗？",
    "再往左一点。对，就是耳朵后面。",
    "喂，别把我的围巾揉成一团。",
    "嘘。我从书架后边捡到了这个。给你。",
  ];
  const away: Record<string, string> = {
    "/projects/tsukiori/": "我只踩过一次键盘。怎么有三份改动？",
    "/projects/white-sail-bay/": "把那格空着，回港的时候我要坐。",
    "/projects/lodestar/": "第一声是试音。听见第二声，我才进服。",
    "/projects/abyss/": "回到开罐头之前。那就能再吃一回。",
    "/projects/ninth-pixel/": "片名里那颗红点，总比放映机先下班。",
    "/projects/echoes/": "我走的是左边那条路。自己的脚步声也会跟回来。",
    "/projects/talking-bot/": "让它学猫叫？这个插件得问我。",
    "/projects/": "有台小电脑也在看你。要不，去敲敲它？",
    "/archive/": "胶片卡住了？我刚才真的没碰它。",
    "/notes/": "我替你压着书页，你慢慢读。",
    "/contact/": "天线朝着湖那边，能收到你的信。",
    "/notes/delete-the-universe/": "天上的球少了四个，倒是给我添了根电线杆。",
    "/notes/a-cat-on-a-wire/": "那五行是我的爪子。借过一下，我想伸个懒腰。",
    "/notes/one-free-slot/": "别急着把黄箱子挪走。下面压着我的鱼干。",
    "/notes/two-agents/": "你们俩一人一份。键盘归我。",
    "/notes/1440-cards/": "抽到鱼了叫我。",
    "/notes/the-ninth-pixel/": "这篇我看过。写到观众那段，说的肯定是我。",
  };
  const greet =
    away[window.location.pathname] ??
    (projected
      ? "那只坐在我旁边的猫，是从放映机里跑出来的。"
      : endings === 7
        ? "你把三通电话都听完了。去房间里关灯吧，这次我来放。"
        : endings & 4
          ? "唱片架上第三张是我录的。听完别告诉别人。"
          : endings & 2
            ? "快看窗外。末班车又要过桥了。"
            : endings & 1
              ? "你送回来的那颗红点，现在睡在电脑屏幕里。"
              : studies === 511
                ? "架上摆满了。小钉能挨着我坐吗？"
                : screened
                  ? "你也看见最后一排的家伙了？它刚刚还坐在这里。"
                  : hour === 3
                    ? "刚刚有两只猫？你数错了。"
                    : endings
                      ? "你接过那通电话了。我在这头听见了。"
                      : n > 5
                        ? "又是你。今天给你留了个靠窗的位置。"
                        : hour < 5 && phase === "night"
                          ? "……天还没亮呢。"
                          : room
                            ? "他在写代码。我在替他看着这间屋子。"
                            : "嘘，电线杆上只能坐一只。");
  function pet() {
    cue("purr");
    remember({ affection: Math.min(99, n + 1) });
    say((x) => x + 1);
    show(false);
  }
  return (
    <div className="visit" data-own-sound="">
      <div key={reply + (gift ? 1000 : 0)} className="pet-frame">
        <PrintView
          phase={gift ? "dusk" : phase}
          view={gift ? 1 : 0}
          cat={!gift}
          pet={reply > 0 && reply % 2 === 1}
        />
      </div>
      <div className="meter-label">
        {gift ? "口袋里的相片" : n >= 3 ? "老朋友" : n ? "认得你了" : "初次见面"}{" "}
        <span aria-label={"熟悉度 " + Math.min(n, 3)}>
          {" "}
          {[0, 1, 2].map((i) => (
            <i key={i} className={"pixel-heart" + (i < n ? " lit" : "")} />
          ))}
        </span>
      </div>
      <p role="status">
        {gift
          ? "背面写着「如果电话响了，带上两盘磁带。它在等你一起回家。」"
          : reply
            ? words[n === 3 ? 3 : (reply - 1) % 3]
            : greet}
      </p>
      <div className="deck-row cat-actions">
        <button onClick={pet}>摸摸头</button>
        <button
          aria-pressed={follows}
          onClick={() => {
            remember({ follows: !follows });
            cue("purr");
          }}
        >
          {follows ? "留在这里" : "跟我走"}
        </button>
        {n >= 3 && (
          <button
            aria-pressed={gift}
            onClick={() => {
              show(!gift);
              cue("found");
            }}
          >
            {gift ? "收起照片" : "看照片"}
          </button>
        )}
      </div>
      {follows && <p className="aside-print">我跟着你。换个页面也能在磁带旁边找到我。</p>}
      {(n >= 3 || !room) && (
        <div className="cat-routes">
          {n >= 3 && (
            <Passage className="cat-route" href="/about/?room=photo-4#room">
              翻看黑猫留下的相片 →
            </Passage>
          )}
          {!room && (
            <Passage className="cat-route" href="/about/?room=game#room">
              打开房间里的游戏机 →
            </Passage>
          )}
        </div>
      )}
      {temporary && <p>浏览器没有保存这次相遇。</p>}
    </div>
  );
}

export function CatCall({ home = false }: { home?: boolean }) {
  const [open, setOpen] = useState(false);
  const { follows } = useWorld();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (g) {
      const pen = pens(g);
      return ambientClock(g.canvas, 6, (t) => {
        g.clearRect(0, 0, 26, 20);
        pen.oval(15, 11, 10, 8, "#b08177");
        pen.sprite(7, 2, catPortrait, catColors);
        if (t % 4 > 3.72) closeEyes(pen, 7, 2);
      });
    }
  }, [follows, open]);
  if (!home && !follows && !open) return null;
  return (
    <>
      <button
        className={"cat-call enhanced " + (home ? "perch" : "following")}
        id="black-cat"
        aria-label="和黑猫打招呼"
        aria-haspopup="dialog"
        title="和黑猫打招呼"
        data-own-sound=""
        onClick={() => {
          cue("purr");
          setOpen(true);
        }}
      >
        {!home && <canvas aria-hidden="true" ref={ref} width="26" height="20" />}
      </button>
      {open && (
        <Dialog code="NO. 09" title="电线杆上的黑猫" onDismiss={() => setOpen(false)}>
          <CatVisit />
        </Dialog>
      )}
    </>
  );
}
