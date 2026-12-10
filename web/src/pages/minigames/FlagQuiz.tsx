// Flaggen-Quiz (3.79): flag → country, country → flag, a 60-second race and an online duel with the same questions for everyone.
// Flags: flag-icons (MIT). Country names come from the browser (Intl.DisplayNames) in the page's language.
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Flag, Globe2, Play, RotateCcw, Timer, Trophy, X } from "lucide-react";
import { locale, t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { flagPoints, flagPool, flagQuestion, seeded, type FlagQuestion, type Region, type Rng } from "../../lib/minigames";
import { useRoom } from "../../lib/play-online";
import { OnlinePanel, Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

type Mode = "name" | "flag" | "race" | "duel";
type Msg = { a: "start"; seed: number; region: Region; n: number } | { a: "done"; score: number; right: number; ms: number };
const REGIONS: { id: Region; label: string }[] = [{ id: "all", label: "Welt" }, { id: "eu", label: "Europa" }, { id: "as", label: "Asien" }, { id: "af", label: "Afrika" }, { id: "na", label: "Nordamerika" }, { id: "sa", label: "Südamerika" }, { id: "oc", label: "Ozeanien" }];
const ROUND = 10, RACE_S = 60;
const flagSrc = (c: string) => new URL(`flags/${c}.svg`, location.href.split("#")[0]).href;

export default function FlagQuiz() {
  const [mode, setMode] = useStored<Mode>("pgl.mg.flags.mode", "name");
  const [region, setRegion] = useStored<Region>("pgl.mg.flags.region", "all");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.flags.best", {});
  const names = useMemo(() => { try { return new Intl.DisplayNames([locale()], { type: "region" }); } catch { return null; } }, []);
  const nameOf = (c: string) => names?.of(c.toUpperCase()) ?? c.toUpperCase();

  const [phase, setPhase] = useState<"menu" | "play" | "done">("menu");
  const [q, setQ] = useState<FlagQuestion | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [left, setLeft] = useState(RACE_S);
  const [missed, setMissed] = useState<string[]>([]);
  const [duel, setDuel] = useState<{ n: number; results: Record<number, { score: number; right: number; ms: number }> } | null>(null);
  const rng = useRef<Rng>(Math.random), recent = useRef<string[]>([]), askedAt = useRef(0), started = useRef(0), clock = useRef<number | undefined>(undefined);
  const playMode = useRef<Mode>(mode), total = useRef(ROUND);
  const key = `${mode}:${region}`;

  const { room, join, leave, send } = useRoom<Msg>("flaggen", (d, from) => {
    if (d?.a === "start" && typeof d.seed === "number") { setRegion(d.region); begin("duel", d.region, d.seed, d.n); }
    else if (d?.a === "done") setDuel((x) => x ? { ...x, results: { ...x.results, [from]: { score: d.score, right: d.right, ms: d.ms } } } : x);
  });

  const next = (r: Region = region) => {
    const pool = flagPool(r);
    const nq = flagQuestion(pool, rng.current, 4, recent.current);
    recent.current = [...recent.current, nq.answer].slice(-Math.min(30, pool.length - 4));
    setQ(nq); setPicked(null); askedAt.current = performance.now();
  };
  const begin = (m: Mode, r: Region = region, seed?: number, count = ROUND) => {
    window.clearInterval(clock.current);
    playMode.current = m; total.current = count;
    rng.current = seed === undefined ? Math.random : seeded(seed); recent.current = [];
    setN(0); setRight(0); setPoints(0); setStreak(0); setMissed([]); setLeft(RACE_S); setPhase("play");
    if (m === "duel") setDuel({ n: count, results: {} });
    started.current = performance.now();
    if (m === "race") clock.current = window.setInterval(() => { const l = RACE_S - (performance.now() - started.current) / 1000; if (l <= 0) finish(); else setLeft(l); }, 100);
    next(r);
  };
  const finishRef = useRef<() => void>(() => {});
  const finish = () => finishRef.current();
  finishRef.current = () => {
    window.clearInterval(clock.current); setPhase("done"); setLeft(0);
    const m = playMode.current;
    if (m === "duel") { const res = { score: points, right, ms: Math.round(performance.now() - started.current) }; setDuel((x) => x ? { ...x, results: { ...x.results, [room.seat]: res } } : x); send({ a: "done", ...res }); }
    else setBest((b) => (points > (b[`${m}:${region}`] ?? 0) ? { ...b, [`${m}:${region}`]: points } : b));
  };
  useEffect(() => () => window.clearInterval(clock.current), []);

  const answer = (c: string) => {
    if (!q || picked || phase !== "play") return;
    setPicked(c);
    const good = c === q.answer, ms = performance.now() - askedAt.current;
    sfx(good ? "right" : "wrong");
    const nn = n + 1;
    setN(nn);
    if (good) { setRight((r) => r + 1); setStreak((s) => s + 1); setPoints((p) => p + flagPoints(ms, streak)); }
    else { setStreak(0); setMissed((mm) => [...mm, q.answer]); if (playMode.current === "race") setPoints((p) => Math.max(0, p - 50)); }
    window.setTimeout(() => {
      if (playMode.current !== "race" && nn >= total.current) finish(); else if (playMode.current !== "race" || performance.now() - started.current < RACE_S * 1000) next();
    }, good ? 650 : 1300);
  };

  const showFlag = playMode.current !== "flag";
  return (
    <div className="stack">
      {phase === "menu" || phase === "done" ? (
        <>
          <div className="mg-controls">
            <Seg label={t("Modus")} value={mode} onChange={setMode} options={[{ id: "name", label: t("Flagge → Land"), icon: <Flag size={16} /> }, { id: "flag", label: t("Land → Flagge") }, { id: "race", label: t("Zeitrennen"), icon: <Timer size={16} /> }, { id: "duel", label: t("Online-Duell"), icon: <Globe2 size={16} /> }]} />
            <Seg label={t("Region")} value={region} onChange={setRegion} small options={REGIONS.map((r) => ({ id: r.id, label: t(r.label) }))} />
          </div>
          {phase === "done" && (
            <div className="fq-done">
              <div className="fq-score"><small>{t("Punkte")}</small><b>{points}</b><span>{t("{r} von {n} richtig").replace("{r}", String(right)).replace("{n}", String(n))}</span></div>
              {playMode.current !== "duel" && points > 0 && points >= (best[`${playMode.current}:${region}`] ?? 0) && <Result kind="win" title={t("Neuer Bestwert!")} />}
              {missed.length > 0 && <div className="fq-missed"><small>{t("Zum Merken")}</small><div>{[...new Set(missed)].slice(0, 12).map((c) => <span key={c}><img src={flagSrc(c)} alt="" />{nameOf(c)}</span>)}</div></div>}
            </div>
          )}
          {mode === "duel" ? (
            <OnlinePanel path="/flaggen" room={room} join={join} leave={leave}>
              {duel && <div className="fq-duel">{room.peers.map((p) => { const r = duel.results[p.seat]; return <div key={p.seat} className={r ? "done" : ""}><span>{p.name}</span><b>{r ? r.score : "…"}</b><small>{r ? `${r.right}/${duel.n} · ${(r.ms / 1000).toFixed(1)} s` : t("spielt noch")}</small></div>; })}</div>}
              {room.status === "open" && room.seat === 0 && room.peers.length >= 2 && <Button variant="primary" icon={<Play size={17} />} onClick={() => { const seed = Math.floor(Math.random() * 2 ** 31); send({ a: "start", seed, region, n: ROUND }); begin("duel", region, seed); }}>{t("Duell starten – alle bekommen dieselben 10 Flaggen")}</Button>}
              {room.status === "open" && room.seat !== 0 && <p className="tiny muted">{t("Wer den Raum erstellt hat, startet das Duell.")}</p>}
            </OnlinePanel>
          ) : (
            <div className="fq-start">
              <Button variant="primary" size="lg" icon={phase === "done" ? <RotateCcw size={18} /> : <Play size={18} />} onClick={() => begin(mode)}>{phase === "done" ? t("Nochmal") : t("Start")}</Button>
              <span className="muted"><Trophy size={15} /> {t("Bestwert")}: <b>{best[key] ?? 0}</b></span>
              <span className="tiny muted">{mode === "race" ? t("60 Sekunden, so viele wie möglich. Falsch kostet 50 Punkte.") : t("10 Fragen. Schnelle Antworten und Serien geben mehr Punkte.")}</span>
            </div>
          )}
        </>
      ) : q && (
        <div className="fq-play">
          <div className="mg-side row">
            {playMode.current === "race" ? <Stat label={t("Zeit")} value={`${Math.ceil(left)} s`} accent /> : <Stat label={t("Frage")} value={`${Math.min(n + 1, total.current)}/${total.current}`} />}
            <Stat label={t("Punkte")} value={points} />
            <Stat label={t("Serie")} value={streak ? `🔥 ${streak}` : "0"} />
            <Button size="sm" variant="ghost" onClick={finish}>{t("Beenden")}</Button>
          </div>
          {playMode.current === "race" && <div className="fq-time"><i style={{ width: `${(left / RACE_S) * 100}%` }} /></div>}
          <div className="fq-card" key={q.answer}>
            {showFlag ? <img className="fq-flag" src={flagSrc(q.answer)} alt={t("Welches Land ist das?")} /> : <div className="fq-name">{nameOf(q.answer)}</div>}
            <p className="muted">{showFlag ? t("Welches Land ist das?") : t("Welche Flagge gehört dazu?")}</p>
          </div>
          <div className={`fq-options ${showFlag ? "names" : "flags"}`}>
            {q.options.map((c, i) => {
              const state = !picked ? "" : c === q.answer ? "right" : c === picked ? "wrong" : "dim";
              return (
                <button key={c} type="button" className={`fq-opt ${state}`} onClick={() => answer(c)} disabled={!!picked}>
                  <kbd>{i + 1}</kbd>
                  {showFlag ? <span>{nameOf(c)}</span> : <img src={flagSrc(c)} alt={`${t("Flagge")} ${i + 1}`} />}
                  {state === "right" && <Check size={18} />}{state === "wrong" && <X size={18} />}
                </button>
              );
            })}
          </div>
          <KeyAnswers onKey={(i) => q.options[i] && answer(q.options[i])} />
        </div>
      )}
      <p className="tiny muted">{t("Flaggen: flag-icons (MIT-Lizenz). Ländernamen liefert dein Browser.")}</p>
    </div>
  );
}

function KeyAnswers({ onKey }: { onKey: (i: number) => void }) {
  const ref = useRef(onKey); ref.current = onKey;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement) return; const i = "1234".indexOf(e.key); if (i >= 0) ref.current(i); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  return null;
}
