import { useEffect, useRef, useState } from "react";
import { EMOTES, isDuet } from "../../shared/balance";
import { fmt, gameName, money, T } from "../i18n";
import { PARTS } from "../../shared/balance";
import { canWatch, setUi, useUi } from "../store";
import { game, join, leave, send } from "../game";
import { savedSession } from "../net";
import { playerName } from "../../../lib/play-online";
import { EmoteIcon, Icon } from "./icons";
import { moveFocus } from "./pad";
import { Btn, Dot, Plate } from "./parts";

const close = () => { setUi({ overlay: "none" }); game.world?.input.lock(); };

/** Twenty gestures and the pointer. Arrow keys, Tab, the controller cross and tapping all work. */
export function EmoteWheel() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!useUi.getState().touch) box.current?.querySelector("button")?.focus({ preventScroll: true }); }, []);
  const arrow = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); moveFocus(box.current!, d[0], d[1]); }
  };
  return (
    <div className="ab-shade ab-clear" onClick={close}><div className="ab-gestures" ref={box} role="menu" aria-label={T.emoteWheel.title} onKeyDown={arrow} onClick={(e) => e.stopPropagation()}>
      {EMOTES.map((e) => <button key={e} type="button" role="menuitem" className={isDuet(e) ? "ab-duet" : ""} data-testid={`emote-${e}`} title={isDuet(e) ? T.duet.two : undefined} onClick={() => game.world?.emote(e)}><EmoteIcon id={e} size={34} /><span>{T.emotes[e]}</span></button>)}
      <button type="button" role="menuitem" className="ab-ping" onClick={() => { game.world?.action("ping"); close(); }}><Icon n="ping" size={34} /><span>{T.emoteWheel.ping}</span></button>
      <p>{T.duet.two}</p>
    </div></div>
  );
}

export function Chat() {
  const [text, set] = useState(""), ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <form className="ab-chat" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send({ t: "chat", text: text.trim() }); close(); }}>
      <input ref={ref} value={text} maxLength={200} placeholder={T.chat.placeholder} aria-label={T.chat.placeholder} onChange={(e) => set(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") close(); }} onBlur={() => window.setTimeout(() => setUi({ overlay: "none" }), 150)} />
      <Btn kind="main" type="submit" onClick={undefined}>{T.chat.send}</Btn>
    </form>
  );
}

/** Who staked where and what came of it, newest first, and everybody's balance. */
export function Book() {
  const s = useUi((u) => u.state)!, sums = Object.entries(s.sums).map(([id, n]) => ({ p: s.players.find((x) => x.id === id), n })).filter((x) => x.p).sort((a, b) => b.n - a.n), sign = (n: number) => `${n > 0 ? "+" : ""}${money(n)}`;
  const you = useUi((u) => u.you), others = canWatch() ? s.players.filter((p) => p.id !== you && !p.asleep) : [];
  const eyes = others.length > 0 && <div className="ab-row ab-eyes"><b>{T.watch.start}</b>{others.map((p) => <Btn key={p.id} kind="quiet" data-testid={`watch-${p.name}`} onClick={() => { close(); game.world?.watch(p.id); }}><Dot color={p.color} size={18} />{p.name}</Btn>)}</div>;
  if (!s.book.length && !sums.length) return <>{eyes}<p>{T.hud.bookEmpty}</p></>;
  return (
    <div className="ab-book" data-testid="book">
      {eyes}
      {sums.length > 0 && <><h3>{T.hud.bookSums}</h3><ul className="ab-list">{sums.map(({ p, n }) => <li key={p!.id}><Dot color={p!.color} size={18} /><b>{p!.name}</b><span className={n >= 0 ? "ab-good" : "ab-bad"}>{sign(n)}</span></li>)}</ul></>}
      <table><tbody>{s.book.map((b) => <tr key={b.n}><td>{Math.floor(b.at / 60)}:{String(b.at % 60).padStart(2, "0")}</td><td>{b.name}</td><td>{gameName(b.game)}</td><td className={b.net > 0 ? "ab-good" : b.net < 0 ? "ab-bad" : ""}>{sign(b.net)}</td></tr>)}</tbody></table>
    </div>
  );
}
/** Somebody aims the pawn harpoon at you. Without a clear yes nothing happens. */
export function Ask() {
  const { state: s, you } = useUi(), a = s?.ask, [left, set] = useState(0);
  useEffect(() => { if (!a) return; const f = () => set(Math.max(0, Math.ceil(a.until - (game.world?.serverNow() ?? 0)))); f(); const id = window.setInterval(f, 200); return () => clearInterval(id); }, [a?.until]);
  if (!s || !a || a.to !== you) return null;
  const say = (yes: boolean) => { send({ t: "consent", yes }); game.world?.input.lock(); };
  return (
    <div className="ab-shade"><Plate className="ab-net ab-ask" label={T.parts[a.part][0]}><h2>{fmt(T.ask.title, { name: s.players.find((p) => p.id === a.from)?.name ?? "" })}</h2>
      <p>{fmt(T.ask.text, { part: T.parts[a.part][0], amount: money(Math.round(s.bill * PARTS[a.part].bill)) })}</p><p className="ab-small" role="timer">{fmt(T.ask.left, { n: left })}</p>
      <div className="ab-row"><Btn kind="main" data-back data-testid="ask-no" onClick={() => say(false)}>{T.ask.no}</Btn><Btn data-testid="ask-yes" onClick={() => say(true)}>{T.ask.yes}</Btn></div></Plate></div>
  );
}

/** The browser dropped the 3D picture: it is being started again, or that failed for good. */
export function PictureNotice({ failed, never, chip, onRetry }: { failed: boolean; never: boolean; chip: string; onRetry: () => void }) {
  return (
    <div className="ab-shade" data-testid="picture"><Plate className="ab-net"><h2>{failed ? T.gfx.failed : T.gfx.title}</h2>
      <p role="status">{never ? T.errors.nogl : failed ? T.gfx.help : T.gfx.text}</p>
      {failed ? <><div className="ab-row"><Btn kind="main" onClick={onRetry}>{T.gfx.retry}</Btn><Btn onClick={() => location.reload()}>{T.errors.reload}</Btn></div>{chip && <small>{fmt(T.gfx.chip, { chip })}</small>}</> : <div className="ab-bubbles" aria-hidden="true"><i /><i /><i /></div>}
    </Plate></div>
  );
}

export function NetNotice() {
  const { net, tries, code } = useUi();
  if (net === "ok") return null;
  return (
    <div className="ab-shade"><Plate className="ab-net"><h2>{net === "gone" ? T.net.gone : T.net.lost}</h2>
      {net === "lost" ? <><div className="ab-bubbles" aria-hidden="true"><i /><i /><i /></div><p role="status">{fmt(T.net.tries, { n: tries })}</p></> : <div className="ab-row"><Btn kind="main" onClick={() => void join(savedSession()?.code ?? code, playerName() || T.menu.guest, false)}>{T.net.rejoin}</Btn><Btn onClick={leave}>{T.net.menu}</Btn></div>}
    </Plate></div>
  );
}
