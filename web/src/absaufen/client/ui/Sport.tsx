// The sports ground on the screen: the window at a court (who plays, against whom, how it works), and during a match the score, the
// words for a stroke, the bar for the strength and everything one plays with: mouse, finger, keys or controller.
import { useEffect, useRef, useState, type PointerEvent as Point } from "react";
import { HOOPS, other, type HoopMatch, type Team } from "../../shared/hoops";
import { hoopsOf, MOST, sideOf, soloOf, teamSum, wonBy, ARCHERY, BASKET, bowlScore, CANS, LEVELS, rallyOf, SEATS, stageOf, tennisWords, TRIES, zoneHalf, type Match, type RallyMatch, type SoloMatch, type SportId } from "../../shared/sport";
import { TEAM } from "../engine/hoops";
import { aimOf, bowlNow, BOTS } from "../engine/sport";
import { game } from "../game";
import { fmt, T } from "../i18n";
import { hoopOut, sportIn, sportOut } from "../sportin";
import { cap } from "../keys";
import { setUi, ui, useUi } from "../store";
import { Icon } from "./icons";
import { Btn, Dot, Plate } from "./parts";

const send = (m: object) => game.net?.send({ t: "sport", ...m } as never), now = () => game.world?.serverNow() ?? 0;
const close = () => { send({ do: "leave" }); setUi({ overlay: "none", sport: "" }); game.world?.input.lock(); };
const nameOf = (s: { pid: string; bot?: number }) => ui().state?.players.find((p) => p.id === s.pid)?.name ?? (s.bot !== undefined ? BOTS[s.bot % BOTS.length].name : "");
const colorOf = (s: { pid: string; bot?: number }) => ui().state?.players.find((p) => p.id === s.pid)?.color ?? (s.bot !== undefined ? BOTS[s.bot % BOTS.length].look.color : 0);

export function SportWindow() {
  const list = useUi((u) => u.state?.sports), you = useUi((u) => u.you), overlay = useUi((u) => u.overlay), sport = useUi((u) => u.sport), m = list?.find((x) => x.seats.some((s) => s.pid === you)), open = overlay === "sport";
  const seated = useRef(false); useEffect(() => { if (m && open) seated.current = true; }, [m, open]);
  // on the big court one walks about: the window makes room for the game and comes back with the result
  const big = hoopsOf(m) ? m.phase : "", shown = useRef(false);
  useEffect(() => { if (big === "play") { shown.current = false; hoopOut.since = 0; if (ui().overlay === "sport") { setUi({ overlay: "none" }); game.world?.input.lock(); } } else if (big === "over") { if (ui().overlay === "sport") shown.current = true; else if (!shown.current) { game.world?.input.unlock(); setUi({ overlay: "sport", sport: "hoops", table: null }); } else if (ui().overlay === "none") send({ do: "leave" }); } }, [big, overlay]);
  useEffect(() => { if (m && !open && ui().overlay === "none" && (!hoopsOf(m) || m.phase === "wait")) send({ do: "leave" }); }, [m, open]); // the window is gone: so is the place
  useEffect(() => { if (open && !m && seated.current) { seated.current = false; setUi({ overlay: "none", sport: "" }); game.world?.input.lock(); } }, [m, open]); // the match is over for everybody
  useEffect(() => { if (!open) seated.current = false; }, [open]);
  if (hoopsOf(m) && m.phase === "play") return <HoopHud m={m} you={you} />;
  if (!open || !sport) return null; if (m && (m.phase !== "wait" && m.phase !== "over")) return <Playing m={m} you={you} />; return <Lobby m={m} busy={!m && !!list?.some((x) => x.sport === sport)} sport={m?.sport ?? sport} you={you} />;
}
/** Before a match and after it: the people, the strength of the computer players, how it is played, and the result. */
function Lobby({ m, busy, sport, you }: { m?: Match; busy: boolean; sport: SportId; you: string }) {
  const t = T.sport, first = m?.seats.find((s) => s.bot === undefined)?.pid === you, over = m?.phase === "over", real = m?.seats.filter((s) => s.bot === undefined) ?? [], teams = m && (!soloOf(m) || m.size > 1) ? m : null, side: Team = m?.seats.find((s) => s.pid === you)?.team ?? 0, top2 = (m?.seats.find((_, i) => wonBy(m, i))?.team ?? 0) as Team, seats = SEATS.solo, touch = useUi((u) => u.touch && !u.pad), pad = useUi((u) => !!u.pad);
  const top = !m ? undefined : hoopsOf(m) ? m.best : rallyOf(m) ? m.winner : m.best, order = m ? m.seats.map((s, i) => ({ s, i })).sort((a, b) => (over ? (rallyOf(m) ? (a.i === top ? -1 : 1) : b.s.score - a.s.score) : a.i - b.i)) : [];
  return (
    <div className="ab-shade ab-sport-lobby"><Plate className="ab-sport" label={t.names[sport]}>
      <header><h2>{over && m && m.size > 1 ? fmt(t.win, { name: t.hoop.team[top2] }) : over && top !== undefined && m ? (m.seats[top]?.pid === you ? t.youWin : fmt(t.win, { name: nameOf(m.seats[top]) })) : t.names[sport]}</h2><Btn kind="quiet" className="ab-x" aria-label={t.leave} data-testid="sport-close" onClick={close}><Icon n="close" size={24} /></Btn></header>
      {over && m?.mark ? <p className="ab-sport-mark"><Icon n="mark" size={22} />{t.mark}</p> : null}
      <div className="ab-sport-cols">
        <section><h3>{over ? t.result : t.who}</h3>{teams ? <Teams m={teams} you={you} over={!!over} /> : <ul className="ab-sport-seats" data-testid="sport-seats">{order.map(({ s, i }) => <li key={s.pid} className={over && i === top ? "ab-on" : ""}><Dot color={colorOf(s)} size={22} /><b>{nameOf(s)}</b>{s.bot !== undefined && <small>{t.computer}</small>}{over && m ? <output>{rallyOf(m) && m.sport === "tennis" ? m.seats[i].games : s.score}</output> : null}</li>)}
          {!over && Array.from({ length: Math.max(0, seats - order.length) }, (_, i) => <li key={i} className="ab-free"><span />{i === 0 && order.length < 2 ? t.free : t.open}</li>)}</ul>}
          {m && !over && <><h3>{t.mix}</h3><div className={`ab-seg ab-seg-${MOST(m.sport) / 2}`} role="radiogroup" aria-label={t.mix}>{Array.from({ length: MOST(m.sport) / 2 }, (_, i) => i + 1).map((n) => <button key={n} type="button" role="radio" aria-checked={m.size === n} disabled={!first} data-testid={`hoop-size-${n}`} onClick={() => { game.sound?.play("click"); send({ do: "size", level: n - 1 }); }}>{soloOf(m) ? (n > 1 ? t.teams : t.each) : fmt(t.hoop.sizes, { n })}</button>)}</div></>}
          {teams && !over && <Btn data-testid="hoop-side" onClick={() => send({ do: "side" })}>{fmt(t.hoop.swap, { team: t.hoop.team[other(side)] })}</Btn>}
          {!over || first ? <><h3>{t.level}</h3><div className="ab-seg ab-seg-3" role="radiogroup" aria-label={t.level}>{LEVELS.map((l) => <button key={l} type="button" role="radio" aria-checked={(m?.level ?? 1) === l} disabled={!first || over} data-testid={`sport-level-${l}`} onClick={() => { game.sound?.play("click"); send({ do: "level", level: l }); }}>{t.levels[l]}</button>)}</div></> : null}</section>
        <section className="ab-sport-how"><h3>{t.howTitle}</h3><ol>{t.how[sport].map((h, i) => <li key={i}>{h}</li>)}</ol><p className="ab-small">{sport === "hoops" ? <Keyed text={t.hoop.keys} touch={touch} /> : touch ? t.keysTouch : pad ? t.keysPad : t.keysMouse}</p></section>
      </div>
      {busy ? <p role="status">{t.busy}</p> : !first && m ? <p role="status">{fmt(t.wait, { name: nameOf(real[0] ?? m.seats[0]) })}</p> : null}
      <div className="ab-row">{first && m ? <Btn kind="main" autoFocus data-testid="sport-start" onClick={() => send({ do: "start" })}>{over ? t.again : t.start}</Btn> : null}<Btn data-testid="sport-leave" onClick={close}>{t.leave}</Btn></div>
    </Plate></div>
  );
}

function Playing({ m, you }: { m: Match; you: string }) {
  const t = T.sport, seat = m.seats.findIndex((s) => s.pid === you), rally = rallyOf(m), latest = useRef(m), pad = useRef<boolean[]>([]), keys = useRef(new Set<string>()), box = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), touch = useUi((u) => u.touch && !u.pad);
  useEffect(() => { latest.current = m; }, [m]);
  useEffect(() => {
    sportIn.x = sportIn.y = sportIn.x0 = sportIn.since = 0; sportIn.keys = false; box.current?.focus({ preventScroll: true });
    const hit = (alt: boolean) => { const q = latest.current; if (rallyOf(q)) { send({ do: "hit", aim: aimOf(), alt, at: now() }); if (q.ball && q.ball.next === q.seats.findIndex((s) => s.pid === you)) game.sound?.play("sport_toss", null, { gain: 0.7 }); } };
    const down = () => { if (rallyOf(latest.current)) hit(false); else if (!sportIn.since && sportOut.throwNow) { sportIn.since = now(); sportIn.x0 = sportIn.x; } };
    const up = () => { if (!sportIn.since) return; const held = now() - sportIn.since, f = sportOut.throwNow?.(held); sportIn.since = 0; if (f && held > 0.12) send({ do: "throw", ...f }); };
    Object.assign(box.current!, { ab: { down, up, hit } });
    const code = (e: KeyboardEvent) => ({ ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", Space: "go", Enter: "go", KeyE: "go", ShiftLeft: "alt", ShiftRight: "alt", KeyQ: "alt" })[e.code];
    const kd = (e: KeyboardEvent) => { const c = code(e); if (!c || (e.target as HTMLElement).closest?.("button") && c === "go" && e.code !== "Space" && e.code !== "KeyE") return; e.preventDefault(); e.stopPropagation(); if (e.repeat) return; keys.current.add(c); if (c === "go") down(); else if (c === "alt") hit(true); else sportIn.keys = true; }, ku = (e: KeyboardEvent) => { const c = code(e); if (!c) return; keys.current.delete(c); if (c === "go") up(); };
    window.addEventListener("keydown", kd, true); window.addEventListener("keyup", ku, true); const blur = () => { keys.current.clear(); sportIn.since = 0; }; window.addEventListener("blur", blur); let id = 0, was = performance.now();
    const step = (time: number) => {
      id = requestAnimationFrame(step); const dt = Math.min(0.05, (time - was) / 1000), k = keys.current; was = time; let dx = (k.has("r") ? 1 : 0) - (k.has("l") ? 1 : 0), dy = (k.has("u") ? 1 : 0) - (k.has("d") ? 1 : 0);
      for (const p of navigator.getGamepads?.() ?? []) { if (!p?.connected || p.mapping !== "standard") continue; const b = p.buttons.map((q) => q.pressed), press = (i: number) => b[i] && !pad.current[i], z = (n: number) => (Math.abs(n) < 0.18 ? 0 : n), ax = z(p.axes[0]) + (b[15] ? 1 : 0) - (b[14] ? 1 : 0), ay = -z(p.axes[1]) + (b[12] ? 1 : 0) - (b[13] ? 1 : 0); if (ax || ay) { sportIn.keys = true; dx += ax; dy += ay; } if (pad.current.length) { if (press(0) || press(7)) down(); if ((!b[0] && pad.current[0]) || (!b[7] && pad.current[7])) up(); if (press(2) || press(3)) hit(true); if (press(1)) { close(); return; } } pad.current = b; break; }
      const q = latest.current; if (rallyOf(q)) { if (sportIn.keys) sportIn.x += (Math.max(-1, Math.min(1, dx)) - sportIn.x) * Math.min(1, dt * 12); } else if (dx || dy) { const v = q.sport === "archery" ? 0.28 : q.sport === "bowling" ? 0.55 : 0.7; sportIn.x = Math.max(-1, Math.min(1, sportIn.x + dx * dt * v)); sportIn.y = Math.max(-1, Math.min(1, sportIn.y + dy * dt * v)); }
      if (bar.current && !rallyOf(q)) { const held = sportIn.since ? now() - sportIn.since : 0, p = q.sport === "bowling" ? bowlNow(now()).p : q.sport === "archery" ? Math.min(1, held / 0.7) : q.sport === "basket" ? Math.min(1, held / BASKET.fill) : held ? Math.min(1, 0.25 + held / 0.9) : 0; bar.current.style.transform = `scaleX(${held ? p : 0})`; if (q.sport === "basket" && held >= BASKET.fill) up(); }
    };
    id = requestAnimationFrame(step); return () => { cancelAnimationFrame(id); window.removeEventListener("keydown", kd, true); window.removeEventListener("keyup", ku, true); window.removeEventListener("blur", blur); sportIn.since = 0; sportOut.throwNow = null; };
  }, [you]);
  const act = () => (box.current as unknown as { ab: { down: () => void; up: () => void; hit: (alt: boolean) => void } }).ab;
  const point = (e: Point) => { const r = box.current!.getBoundingClientRect(), lift = e.pointerType === "touch" && !rally ? 64 : 0; sportIn.keys = false; sportIn.x = ((e.clientX - r.left) / r.width) * 2 - 1; sportIn.y = 1 - ((e.clientY - lift - r.top) / r.height) * 2; };
  return (
    <div className="ab-sport-play" data-testid="sport-play" data-phase={m.phase} data-sport={m.sport}>
      <div className="ab-sport-pad" ref={box} tabIndex={-1} onContextMenu={(e) => e.preventDefault()} onPointerMove={point} onPointerDown={(e) => { point(e); e.currentTarget.setPointerCapture(e.pointerId); if (e.button === 2) act().hit(true); else act().down(); }} onPointerUp={(e) => { point(e); act().up(); }} onPointerCancel={() => { sportIn.since = 0; }} />
      <Btn kind="quiet" className="ab-sport-out" aria-label={t.leave} data-testid="sport-out" onClick={close}><Icon n="close" size={22} /></Btn>
      {rally ? <RallyHud m={m} seat={seat} /> : soloOf(m) && <SoloHud m={m} seat={seat} />}
      {!rally && <div className={`ab-sport-bar ab-bar-${m.sport}`} aria-hidden="true">{soloOf(m) && m.sport === "basket" && <Zone m={m} seat={seat} />}<div ref={bar} /></div>}
      {rally && m.sport !== "volley" && <Btn kind="brass" className="ab-sport-alt" data-testid="sport-alt" onPointerDown={() => act().hit(true)}>{t.lob}{!touch && <kbd>{useUi.getState().pad ? "X" : "⇧"}</kbd>}</Btn>}
    </div>
  );
}
function Zone({ m, seat }: { m: SoloMatch; seat: number }) { const s = m.seats[seat], z = BASKET.zone[stageOf("basket", s)], h = zoneHalf(s.streak); return <i style={{ left: `${(z - h) * 100}%`, width: `${h * 200}%` }}><b style={{ left: `${((h - BASKET.swish) / (h * 2)) * 100}%`, width: `${(BASKET.swish / h) * 100}%` }} /></i>; }
/** A word that shows for a moment. */
function Flash({ at, text, tone }: { at: string; text: string; tone: string }) { const [on, set] = useState(false); useEffect(() => { if (!text) return; const a = window.setTimeout(() => set(true), 0), b = window.setTimeout(() => set(false), 1100); return () => { clearTimeout(a); clearTimeout(b); }; }, [at, text]); return on && text ? <p key={at} className={`ab-sport-word ab-w-${tone}`} role="status">{text}</p> : null; }

function RallyHud({ m, seat }: { m: RallyMatch; seat: number }) {
  const t = T.sport, a = m.seats[0], b = m.seats[1], w = m.sport === "tennis" ? tennisWords(a.score, b.score) : [String(a.score), String(b.score)], n = m.note, mine = n?.seat === seat, my = m.serve === seat, pair = (k: number) => m.seats.filter((_, i) => sideOf(i) === k), next = m.ball ? m.seats[m.ball.next] : undefined;
  const g = n && mine ? (n.grade === 2 ? t.grades[2] : n.grade >= 0 ? t.grades[n.grade] : n.off < 0 ? t.early : t.late) : "", l = m.last, why = l && m.phase === "point" ? (l.why === "block" ? t.block : l.why === "ace" ? t.ace : l.why === "far" ? t.far : l.why === "serve" ? t.noServe : "") : "";
  useEffect(() => { if (n && mine && n.grade >= 1) game.sound?.play(n.grade === 2 ? "sport_perfect" : "sport_good", null, { gain: 0.6 }); }, [n?.at]); // eslint-disable-line react-hooks/exhaustive-deps
  const word = m.sport === "volley" && m.phase === "play" ? (m.ball?.next === seat ? t.touches[Math.max(0, Math.min(2, m.touch - 1))] : m.touch === 3 && m.ball && sideOf(m.ball.next) !== sideOf(seat) ? t.blockNow : "") : "";
  return (
    <>
      <div className="ab-sport-score" data-testid="sport-score">{m.seats.slice(0, 2).map((s, i) => <div key={i} className={`${i === sideOf(m.serve) ? "ab-serves" : ""} ${m.size > 1 && i === sideOf(seat) ? "ab-me" : ""}`}>{pair(i).map((q) => <span key={q.pid} className={m.size > 1 && q === next ? "ab-turn" : ""}><Dot color={colorOf(q)} size={20} /><b>{q.pid === m.seats[seat]?.pid ? t.you : nameOf(q)}</b></span>)}{m.sport === "tennis" && <small>{s.games}</small>}<output>{w[i]}</output>{pair(i).some((q) => q.heat > 0) && <i aria-hidden="true">{"★".repeat(Math.max(...pair(i).map((q) => q.heat)))}</i>}</div>)}</div>
      <Flash at={`${n?.at}`} text={g} tone={n && mine ? (n.grade === 2 ? "best" : n.grade === 1 ? "good" : n.grade === 0 ? "just" : "bad") : "just"} />
      {m.phase === "point" && l ? <p className="ab-sport-point" role="status"><b>{l.side === sideOf(seat) ? t.yourPoint : fmt(t.point, { name: pair(l.side).map(nameOf).join(" + ") })}</b>{why ? <small>{why}</small> : null}</p> : null}
      <p className="ab-sport-tip">{m.phase === "serve" ? (my ? t.serve : fmt(t.theirs, { name: nameOf(m.seats[m.serve]) })) : m.phase === "toss" && my ? t.now : word || (m.size > 1 && m.phase === "play" && m.ball && m.ball.next !== seat && sideOf(m.ball.next) === sideOf(seat) ? fmt(t.turn, { name: nameOf(m.seats[m.ball.next]) }) : "")}</p>
    </>
  );
}
function SoloHud({ m, seat }: { m: SoloMatch; seat: number }) {
  const t = T.sport, s = m.seats[seat], n = s.tries.length, stage = stageOf(m.sport, s), last = s.tries[n - 1], bowl = m.sport === "bowling" ? bowlScore(s.tries) : null, show = s.shot && now() - s.shot.at < 6;
  let word = "", tone = "just"; if (show && last !== undefined) { if (m.sport === "bowling") { const was = s.shot!.was === 1023, all = bitsLeft(s) === 0 || (last > 0 && last === countOf(s.shot!.was)); word = all ? (was ? t.strike : t.spare) : last === 0 ? t.gutter : fmt(t.pins, { n: last }); tone = all ? "best" : last > 5 ? "good" : last ? "just" : "bad"; } else if (m.sport === "archery") { word = last ? fmt(t.points, { n: last }) : t.miss; tone = last >= 9 ? "best" : last >= 6 ? "good" : last ? "just" : "bad"; } else if (m.sport === "basket") { word = !last ? t.miss : last % 2 ? t.swish : t.inside; tone = !last ? "bad" : last % 2 ? "best" : "good"; } else { const clear = s.shot && s.tries.length % CANS.balls === 0 && clearNow(s); word = clear ? t.clear : last ? fmt(t.cans, { n: last }) : t.miss; tone = clear ? "best" : last > 2 ? "good" : last ? "just" : "bad"; } }
  const delay = m.sport === "bowling" ? 2100 : m.sport === "archery" ? 650 : m.sport === "basket" ? 800 : 700, [ready, set] = useState(""); const key = `${s.shot?.n ?? 0}`; useEffect(() => { const id = window.setTimeout(() => set(key), delay); return () => clearTimeout(id); }, [key, delay]);
  const wind = m.sport === "archery" ? m.wind[stage] ?? 0 : 0, order = m.seats.map((q, i) => ({ q, i }));
  return (
    <>
      <div className="ab-sport-score ab-solo" data-testid="sport-score">{m.size > 1 && ([s.team, other(s.team)] as const).map((k) => <div key={k} className="ab-sum" style={{ background: k ? "#8E2F25" : "#1F5C9E" }}><b>{k === s.team ? t.hoop.own : t.hoop.foe}</b><output>{teamSum(m, k)}</output></div>)}{order.map(({ q, i }) => <div key={q.pid} className={i === seat ? "ab-me" : ""} style={m.size > 1 ? { borderColor: TEAM[q.team] } : undefined}><Dot color={colorOf(q)} size={20} /><b>{i === seat ? t.you : nameOf(q)}</b><output>{q.score}</output>{q.done && <Icon n="check" size={16} />}</div>)}</div>
      {bowl && <ol className="ab-bowl" aria-label={t.names.bowling}>{bowl.frames.map((f, i) => <li key={i} className={i === bowl.frame && !bowl.over ? "ab-on" : ""}><span>{f.balls.map((b, k) => (b === 10 && (k === 0 || i === bowl.frames.length - 1) ? "X" : k > 0 && f.balls[k - 1] + b === 10 && f.balls[k - 1] !== 10 ? "/" : b || "–")).join(" ")}</span><b>{f.sum ?? ""}</b></li>)}</ol>}
      {ready === key ? <Flash at={key} text={word} tone={tone} /> : null}
      <p className="ab-sport-tip">{s.done ? t.others : m.sport === "bowling" ? t.tipBowl : m.sport === "archery" ? <>{fmt(t.distance, { n: ARCHERY.far[stage] })}<span className="ab-wind" title={t.wind}>{t.wind}<i style={{ transform: `scaleX(${wind < 0 ? -1 : 1})` }}>➜</i>{Math.abs(wind).toFixed(1)}</span>{fmt(t.ballOf, { a: Math.min(TRIES.archery, n + 1), b: TRIES.archery })}</> : m.sport === "basket" ? <>{fmt(t.ballOf, { a: Math.min(TRIES.basket, n + 1), b: TRIES.basket })}{n % BASKET.balls === BASKET.balls - 1 ? <b className="ab-gold">{t.gold}</b> : null}</> : fmt(t.ballOf, { a: (n % CANS.balls) + 1, b: CANS.balls })}</p>
    </>
  );
}
const countOf = (n: number) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; }, bitsLeft = (s: { left: number }) => countOf(s.left), clearNow = (s: SoloMatch["seats"][number]) => s.tries[s.tries.length - 1] === 0 || countOf(s.shot!.was) === s.tries[s.tries.length - 1];

// ───────────────────────── basketball ─────────────────────────
const PRESS = { shoot: ["hand", "use"], pass: ["push", "push"], jump: ["jump", "jump"], run: ["jump", "run"] } as const;
/** A line with the keys in it; on a touch screen the signs of the round buttons. Running needs no button there: one pushes the stick further. */
function Keyed({ text, touch }: { text: string; touch: boolean }) { return <>{(touch ? text.replace(/[^.。]*\{run\}.*$/, "") : text).split(/\{(\w+)\}/).map((x, i) => (i % 2 ? (touch ? <span key={i} className="ab-key-sign"><Icon n={PRESS[x as keyof typeof PRESS][0]} size={18} /></span> : <kbd key={i}>{cap(PRESS[x as keyof typeof PRESS][1])}</kbd>) : x))}</>; }
const sumOf = (m: Match, k: Team) => (hoopsOf(m) ? m.points[k] : rallyOf(m) ? (m.sport === "tennis" ? m.seats[k]?.games : m.seats[k]?.score) ?? 0 : teamSum(m, k));
function Teams({ m, you, over }: { m: Match; you: string; over: boolean }) {
  const t = T.sport, single = !rallyOf(m);
  return <div className="ab-hoop-teams" data-testid="sport-seats">{([0, 1] as const).map((k) => { const own = [...m.seats].filter((s) => s.team === k); return <div key={k} style={{ borderColor: TEAM[k] }}><h4>{t.hoop.team[k]}{over && <output>{sumOf(m, k)}</output>}</h4><ul className="ab-sport-seats">{own.map((s) => <li key={s.pid} className={s.pid === you ? "ab-on" : ""}><Dot color={colorOf(s)} size={20} /><b>{nameOf(s)}</b>{over && single && <output>{s.score}</output>}</li>)}{!over && Array.from({ length: Math.max(0, m.size - own.length) }, (_, i) => <li key={i} className="ab-free">{t.computer}</li>)}</ul></div>; })}</div>;
}
/** Points, clock, the bar for the shot and a word for everything that happens. */
function HoopHud({ m, you }: { m: HoopMatch; you: string }) {
  const t = T.sport, h = t.hoop, seat = m.seats.findIndex((s) => s.pid === you), me = m.seats[seat], box = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), zone = useRef<HTMLElement>(null), [look, setLook] = useState({ left: 0, shot: 99, mode: 0 }), touch = useUi((u) => u.touch && !u.pad), overlay = useUi((u) => u.overlay), latest = useRef(m); useEffect(() => { latest.current = m; }, [m]);
  useEffect(() => {
    let id = 0; const step = () => { id = requestAnimationFrame(step); const q = latest.current, at = now(), held = hoopOut.since ? (at - hoopOut.since) / HOOPS.fill : 0; if (hoopOut.since && (!hoopOut.has && held > 0.35 || held > 1.6)) hoopOut.since = 0;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, held)})`; if (zone.current) { zone.current.style.left = `${(HOOPS.zone - hoopOut.half) * 100}%`; zone.current.style.width = `${hoopOut.half * 200}%`; } if (box.current) box.current.style.visibility = hoopOut.has ? "visible" : "hidden";
      const left = q.end ? Math.max(0, Math.ceil(q.end - at)) : -1, shot = q.clockAt ? Math.max(0, Math.ceil(q.clockAt - at)) : 99, mode = hoopOut.has ? (hoopOut.mate ? 1 : 2) : hoopOut.ours ? 3 : q.ball?.k === "held" ? 4 : 5; setLook((o) => (o.left === left && o.shot === shot && o.mode === mode ? o : { left, shot, mode })); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, []);
  const n = m.note, mine = n?.seat === seat, ours = n?.team === me?.team, who = n?.seat !== undefined ? nameOf(m.seats[n.seat]) : "", grade = n && mine && n.grade !== undefined && n.k === "miss" ? (n.grade === -1 ? t.early : n.grade === -2 ? t.late : t.grades[n.grade]) : "";
  const big = n ? (n.k === "goal" ? t.inside : n.k === "three" ? h.three : n.k === "dunk" ? h.dunk : n.k === "steal" ? h.steal : n.k === "block" ? t.block : n.k === "clock" ? h.clock : n.k === "extra" ? h.extra : grade) : "", small = n && n.k !== "miss" && n.k !== "extra" && who ? (mine ? "" : who) : "";
  useEffect(() => { if (n && mine && (n.grade ?? 0) > 0 && n.k === "miss") game.sound?.play(n.grade === 2 ? "sport_perfect" : "sport_good", null, { gain: 0.6 }); }, [n?.at]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ab-hoop" data-testid="hoop-play" data-phase={m.phase} data-has={look.mode === 1 || look.mode === 2} hidden={overlay !== "none"}>
      <Btn kind="quiet" className="ab-sport-out" aria-label={t.leave} data-testid="sport-out" onClick={close}><Icon n="close" size={22} /></Btn>
      <div className="ab-sport-score ab-hoop-score" data-testid="sport-score"><div style={{ background: me?.team === 1 ? "#8E2F25" : "#1F5C9E" }}><b>{h.own}</b><output>{m.points[me?.team ?? 0]}</output></div><div className="ab-hoop-clock"><output>{look.left < 0 ? h.extra : `${Math.floor(look.left / 60)}:${String(look.left % 60).padStart(2, "0")}`}</output>{look.shot <= 8 && <em>{look.shot}</em>}</div><div style={{ background: me?.team === 1 ? "#1F5C9E" : "#8E2F25" }}><output>{m.points[me?.team ? 0 : 1]}</output><b>{h.foe}</b></div></div>
      <Flash at={`${n?.k}${n?.at}`} text={big ? (small ? `${small}: ${big}` : big) : ""} tone={!n ? "just" : n.k === "miss" ? (n.grade === 2 ? "best" : n.grade === 1 ? "good" : n.grade === 0 ? "just" : "bad") : n.k === "extra" ? "just" : (n.k === "clock" ? !ours : ours) ? "best" : "bad"} />
      <div className="ab-sport-bar ab-bar-basket" ref={box} aria-hidden="true"><i ref={zone} /><div ref={bar} /></div>
      <p className="ab-sport-tip"><Keyed text={[h.start, h.attack, h.alone, h.free, h.defend, h.loose][look.mode]} touch={touch} /></p>
    </div>
  );
}
