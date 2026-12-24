// Poker (3.85): Texas Hold'em with play money – against 1–5 computer players or 2–6 people on one device
// (pass the device on; your cards stay hidden until you tap) or online with friends (3.217, lib/poker-net.ts: one device deals,
// everybody only gets their own cards). The blinds double every 10 hands.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Bot, Eye, Globe2, Play, RotateCcw, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { pkAct, pkAi, pkDeal, pkEval, pkGameOver, pkHandName, pkNew, pkOptions, pkPot, type Pk, type PkAction } from "../../lib/minigames5";
import type { Lvl } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { PK_TURN_MS, PkNet, type PkMsg } from "../../lib/poker-net";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";
import { Chips, PlayingCard } from "./cards";

type Mode = "cpu" | "local" | "online";
const CPU_NAMES = ["Ada", "Ben", "Cleo", "Dario", "Ella"];
const STREET = ["Vor dem Flop", "Flop", "Turn", "River", "Hand vorbei"];

function players(mode: Mode, n: number, level: Lvl) {
  return mode === "cpu"
    ? [{ name: t("Du"), cpu: null }, ...CPU_NAMES.slice(0, n).map((name) => ({ name, cpu: level }))]
    : Array.from({ length: n }, (_, k) => ({ name: `${t("Spieler")} ${k + 1}`, cpu: null }));
}

/** Survives a reload of this tab: with it the player gets the place at the table back. */
function tabId() {
  const fresh = Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 7)).join("");
  try { const k = "pgl.pk.tab", v = sessionStorage.getItem(k) ?? fresh; sessionStorage.setItem(k, v); return v; } catch { return fresh; }
}

export default function Poker() {
  const [stored, setMode] = useStored<Mode>("pgl.mg.pk.mode", "cpu");
  const [linked, setLinked] = useState(() => /[?&]room=/.test(window.location.hash)); // an invite link opens the online table
  const mode: Mode = linked ? "online" : stored, online = mode === "online";
  const [level, setLevel] = useStored<Lvl>("pgl.mg.pk.level", "normal");
  const [count, setCount] = useStored<string>("pgl.mg.pk.count", "3");
  const [wins, setWins] = useStored<number>("pgl.mg.pk.wins", 0);
  const n = Math.max(mode === "cpu" ? 1 : 2, Math.min(mode === "cpu" ? 5 : 6, Number(count) || 3));
  const [bots, setBots] = useStored<string>("pgl.mg.pk.bots", "0");
  const [own, setS] = useState<Pk>(() => pkNew(players(mode, n, level)));
  const [shown, setShown] = useState(-1); // local mode: whose cards are visible right now
  const [raise, setRaise] = useState(0);
  // online: the table lives in PkNet, this page shows the view it hands out
  const [, redraw] = useState(0), netRef = useRef<PkNet | null>(null), sendRef = useRef<(m: PkMsg, to?: number) => void>(() => undefined);
  const net = (netRef.current ??= new PkNet(tabId(), (m, to) => sendRef.current(m, to), () => redraw((x) => x + 1)));
  const { room, join, leave, send } = useRoom<PkMsg>("poker", (d, from) => net.message(d, from), (peers, seat) => net.peers(peers, seat));
  sendRef.current = send;
  const live = online && room.status === "open", view = online ? net.view : null;
  useEffect(() => { if (!live) return; const id = window.setInterval(() => net.tick(), 250); return () => window.clearInterval(id); }, [live, net]);
  const quit = () => { leave(); net.reset(); };
  const s = view?.s ?? own;
  const started = online ? !!view : s.hand > 0;
  const human = online ? live && !!view && !view.over && s.turn >= 0 && s.turn === view.you : s.turn >= 0 && s.street < 4 && !s.players[s.turn].cpu;
  const me = view ? view.you : mode === "cpu" ? 0 : s.turn;
  const opt = human ? pkOptions(s) : null;
  const pot = pkPot(s);
  const over = view ? view.over : started && pkGameOver(s);
  const lead = s.players.reduce((a, p, i) => (p.chips > s.players[a].chips ? i : a), 0); // who has won when it is over

  const newGame = (m = mode, c = n, l = level) => { setS(pkDeal(pkNew(players(m, c, l)))); setShown(-1); sfx("flip"); };
  useEffect(() => { if (opt) setRaise(opt.minTo); }, [s.turn, s.street]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setShown(-1); }, [s.turn]);

  // the game begins: table and buttons into view (in the page, not only in full screen)
  const table = useRef<HTMLDivElement>(null), running = started && !over;
  useEffect(() => { const e = table.current; if (running && e && e.getBoundingClientRect().bottom > window.innerHeight) e.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [running]);

  // online: sounds for what the table reports
  const heard = useRef<Pk | null>(null);
  useEffect(() => {
    if (!view) { heard.current = null; return; }
    const old = heard.current; heard.current = s; if (!old || old === s) return;
    if (s.hand !== old.hand) sfx("flip");
    else if (s.street === 4 && old.street < 4 && s.result) { const won = s.result.wins.some((w) => w.i === view.you); sfx(won ? "win" : "drop"); if (won) buzz(30); }
    else if (s.last && (s.last.i !== old.last?.i || s.last.what !== old.last.what || s.street !== old.street)) sfx(s.last.what === "Passt" ? "miss" : s.last.what === "Schiebt" ? "tick" : "drop");
    if (s.turn === view.you && old.turn !== s.turn && s.street < 4) buzz(20);
  }, [s, view]);

  // computer players think a little before they act
  useEffect(() => {
    if (online || s.street > 3 || s.turn < 0 || !s.players[s.turn].cpu) return;
    const id = window.setTimeout(() => setS(act(s, pkAi(s))), 650 + Math.random() * 500);
    return () => window.clearTimeout(id);
  }, [s, online]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = (cur: Pk, a: PkAction) => {
    const n2 = pkAct(cur, a);
    const what = n2.last?.what;
    sfx(what === "Passt" ? "miss" : what === "Schiebt" ? "tick" : "drop");
    if (n2.street !== cur.street && n2.street < 4) window.setTimeout(() => sfx("flip"), 200);
    if (n2.street === 4 && n2.result) {
      const iWon = mode === "cpu" && n2.result.wins.some((w) => w.i === 0);
      window.setTimeout(() => { sfx(iWon || mode === "local" ? "win" : "lose"); if (iWon) buzz(30); }, 300);
      if (mode === "cpu" && pkGameOver(n2) && n2.players[0].chips > 0) setWins((w) => w + 1);
    }
    return n2;
  };
  const doAct = (a: PkAction) => { if (!human) return; if (online) net.act(a); else setS(act(s, a)); };

  const best = useMemo(() => {
    const p = s.players[me]; if (!p || p.cards.length < 2 || s.board.length < 3) return "";
    return pkHandName(pkEval([...p.cards, ...s.board]));
  }, [s, me]);

  const seatPos = (i: number): CSSProperties => {
    // the player in front of the screen sits at the bottom, the others around the table clockwise
    const k = (i - (mode === "cpu" ? 0 : Math.max(0, online ? me : s.turn)) + s.players.length) % s.players.length;
    const a = Math.PI / 2 + (k / s.players.length) * Math.PI * 2;
    return { left: `clamp(38px, ${50 + Math.cos(a) * 44}%, calc(100% - 38px))`, top: `${50 + Math.sin(a) * 40}%` };
  };
  const winnerOf = (i: number) => s.result?.wins.find((w) => w.i === i);
  const status = !started ? "" : over ? "" : s.street === 4 && !s.result ? t("Die Hand wird neu ausgeteilt …") : s.street === 4
    ? s.result!.wins.map((w) => `${s.players[w.i].name} ${t("gewinnt")} ${w.amount}${w.hand ? ` (${t(w.hand)})` : ""}`).join(" · ")
    : human ? (mode === "local" ? t("{p} ist dran").replace("{p}", s.players[s.turn].name) : t("Du bist dran")) : t("{p} überlegt …").replace("{p}", s.players[s.turn]?.name ?? "");

  const change = (m: Mode) => { setLinked(false); setMode(m); if (m !== "online") quit(); const c = m === "cpu" ? Math.min(5, n) : Math.max(2, n); setCount(String(c)); setS(pkNew(players(m, c, level))); };
  const botCount = Math.max(0, Math.min(4, Number(bots) || 0)), begin = () => net.start(botCount, level), enough = live && room.peers.length > 1;

  return (
    <div className={`stack ${started && !over ? `pk-on ${mode}` : ""}`}>
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={mode} onChange={change} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {online ? <Seg small label={t("Computer am Tisch")} value={String(botCount)} disabled={started && !over} onChange={setBots} options={["0", "1", "2", "3", "4"].map((v) => ({ id: v, label: v === "0" ? t("Ohne Computer") : `+${v}` }))} />
        : <Seg small label={mode === "cpu" ? t("Gegner am Tisch") : t("Spieler")} value={String(n)} disabled={started && !over} onChange={(v) => { setCount(v); setS(pkNew(players(mode, Number(v), level))); }}
          options={(mode === "cpu" ? ["1", "2", "3", "4", "5"] : ["2", "3", "4", "5", "6"]).map((v) => ({ id: v, label: v }))} />}
        {(mode === "cpu" || (online && botCount > 0)) && <Seg small label={t("Stärke")} value={level} disabled={started && !over} onChange={(l) => { setLevel(l); setS(pkNew(players(mode, n, l))); }} options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      <p className="mg-rule">{t("Texas Hold'em mit Spielgeld: zwei eigene Karten, fünf für alle in der Mitte – die beste Hand aus fünf Karten gewinnt. Die Blinds verdoppeln sich alle 10 Hände.")}</p>

      {online && <OnlinePanel path="/poker" room={room} join={join} leave={quit} />}

      <div className="pk-play" ref={table}>
      <div className="pk-table">
        <div className="pk-felt">
          <div className="pk-center">
            <div className="pk-board">
              {Array.from({ length: 5 }, (_, k) => (s.board[k] ? <PlayingCard key={`${s.hand}-${k}`} r={s.board[k].r} s={s.board[k].s} delay={(k < 3 ? k : 0) * 90} /> : <span key={k} className="pc-slot" />))}
            </div>
            {started && <div className="pk-pot"><Chips amount={pot} /><small>{t(STREET[s.street])} · {t("Blinds")} {s.sb}/{s.bb}</small></div>}
          </div>
          {started && s.players.map((p, i) => {
            const visible = s.street === 4 && s.result?.showdown && !p.folded ? true : view ? i === me && p.cards.every((c) => c.r > 0) : mode === "cpu" ? i === 0 : shown === i;
            const w = winnerOf(i);
            return (
              <div key={i} className={`pk-seat ${view && i !== me && !p.cpu && !room.peers.some((x) => x.seat === view.seats[i]) ? "away" : ""} ${s.turn === i ? "turn" : ""} ${p.folded ? "folded" : ""} ${p.out ? "out" : ""} ${w ? "won" : ""}`} style={seatPos(i)}>
                <div className="pk-cards">
                  {p.cards.map((c, k) => <PlayingCard key={`${s.hand}-${k}`} r={c.r} s={c.s} down={!visible} small={i !== me || mode === "local" && !visible} delay={k * 120 + i * 60} />)}
                </div>
                <div className="pk-plate">
                  <b>{online && p.cpu && <Bot size={12} aria-label={t("Computer")} />}{p.name}{s.dealer === i && <span className="pk-dealer" title={t("Geber")}>D</span>}</b>
                  <small>{p.out ? t("ausgeschieden") : p.chips.toLocaleString()}</small>
                  {view && !over && s.turn === i && s.street < 4 && !p.cpu && <i className="pk-time" key={`${view.e}-${view.v}`} style={{ animationDuration: `${PK_TURN_MS}ms`, animationDelay: `${Math.min(0, net.endsAt - Date.now() - PK_TURN_MS)}ms` }} />}
                </div>
                {p.bet > 0 && <div className="pk-bet"><Chips amount={p.bet} /></div>}
                {s.last?.i === i && s.street < 4 && <div className="pk-say" key={`${s.hand}-${s.street}-${pot}`}>{t(s.last.what)}</div>}
                {w && <div className="pk-say win">+{w.amount}{w.hand ? ` · ${t(w.hand)}` : ""}</div>}
              </div>
            );
          })}
          {!started && <div className="pk-start"><Button variant="primary" icon={<Play size={17} />} disabled={online && !enough} onClick={() => (online ? begin() : newGame())}>{online && !enough ? t("Warte auf Mitspieler …") : t("Spiel starten")}</Button></div>}
        </div>
      </div>

      {started && !over && <div className="pk-side">
        <div className="pk-actions">
          {s.street === 4 && online ? null : s.street === 4 ? (
            <Button variant="primary" icon={<Play size={17} />} onClick={() => { setS(pkDeal(s)); sfx("flip"); }}>{t("Nächste Hand")}</Button>
          ) : human && opt ? (
            mode === "local" && shown !== s.turn ? (
              <Button variant="primary" icon={<Eye size={17} />} onClick={() => setShown(s.turn)}>{t("{p}: Karten ansehen").replace("{p}", s.players[s.turn].name)}</Button>
            ) : (
              <>
                {best && <span className="pk-best">{t(best)}</span>}
                <Button onClick={() => doAct({ t: "fold" })}>{t("Passen")}</Button>
                <Button onClick={() => doAct({ t: opt.canCheck ? "check" : "call" })}>{opt.canCheck ? t("Schieben") : `${t("Mitgehen")} ${opt.toCall}`}</Button>
                {opt.canRaise && (
                  <div className="pk-raise">
                    <input type="range" min={opt.minTo} max={opt.maxTo} step={s.bb / 2} value={Math.min(opt.maxTo, Math.max(opt.minTo, raise))} onChange={(e) => setRaise(Number(e.target.value))} aria-label={t("Erhöhen auf")} />
                    <div className="row">
                      <button type="button" className="pk-quick" onClick={() => setRaise(Math.max(opt.minTo, Math.min(opt.maxTo, s.curBet + Math.round(pot / 2))))}>½ {t("Pot")}</button>
                      <button type="button" className="pk-quick" onClick={() => setRaise(Math.max(opt.minTo, Math.min(opt.maxTo, s.curBet + pot)))}>{t("Pot")}</button>
                      <button type="button" className="pk-quick" onClick={() => setRaise(opt.maxTo)}>{t("All-in")}</button>
                      <Button variant="primary" onClick={() => doAct({ t: "raise", to: raise })}>{raise >= opt.maxTo ? t("All-in") : `${s.curBet === 0 ? t("Setzen") : t("Erhöhen auf")} ${Math.min(opt.maxTo, Math.max(opt.minTo, raise))}`}</Button>
                    </div>
                  </div>
                )}
              </>
            )
          ) : null}
        </div>
        <div className="mg-status">{status}</div>
      </div>}
      </div>
      {view && view.you < 0 && <p className="tiny muted center">{t("Du schaust zu – beim nächsten Spiel bist du dabei.")}</p>}
      {over && (
        <Result kind={online ? (me < 0 ? "info" : lead === me ? "win" : "lose") : mode === "local" || s.players[0].chips > 0 ? "win" : "lose"}
          title={mode === "cpu" || (online && lead === me) ? (online || s.players[0].chips > 0 ? t("Du hast alle Chips gewonnen!") : t("Keine Chips mehr")) : t("{p} gewinnt!").replace("{p}", s.players[lead].name)}
          text={mode === "cpu" ? `${t("Turniersiege")}: ${wins}` : `${s.hand} ${t("Hände")}`}
          action={<Button variant="primary" icon={<RotateCcw size={17} />} disabled={online && !enough} onClick={() => (online ? begin() : newGame())}>{t("Neues Spiel")}</Button>} />
      )}
      <p className="tiny muted center">{t("Nur Spielgeld – kein echtes Geld, keine Einsätze, keine Käufe.")}</p>
    </div>
  );
}
