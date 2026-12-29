// The work of the town. What a shop wants is shown when you stand at that shop; while a job runs: where next, how long, what is left.
import { useEffect, useState } from "react";
import { ERRAND } from "../../shared/balance";
import { shopAt } from "../../shared/city";
import { errandTarget, running, type JobOffer, type Reward } from "../../shared/errands";
import { game, send } from "../game";
import { fmt, T, thing } from "../i18n";
import { useSettings } from "../settings";
import { useUi } from "../store";
import { Btn, useLeft } from "./parts";

function Pay({ r }: { r: Reward }) {
  const own = useSettings((s) => r.k === "cloth" && s.clothes.includes(`${r.kind}:${r.i}`)), t = T.city;
  return <li>{r.k === "marks" ? fmt(t.marks, { n: r.n }) : r.k === "cloth" ? <>{T.lobby.kinds[r.kind]}: {T.clothes[r.kind][r.i]}{own && <small> ({t.owned})</small>}</> : r.k === "items" ? r.ids.map((id) => thing(id)[0]).join(", ") : t.foods[r.food]}</li>;
}
const Stars = ({ n }: { n: number }) => <span className="ab-stars" role="img" aria-label={fmt(T.city.stars, { n })}>{"★".repeat(n)}<i>{"★".repeat(3 - n)}</i></span>;
/** The places in turn; the ones behind you are ticked off. */
const Way = ({ job, step = 0 }: { job: JobOffer; step?: number }) => job.places.length ? <ol className="ab-stops">{job.places.map((id, i) => <li key={i} className={i < step ? "ab-done" : i === step ? "ab-now" : ""}>{T.city.places[id]}</li>)}</ol> : null;

export function ErrandCard() {
  const e = useUi((u) => u.state?.errand), touch = useUi((u) => u.touch), pad = useUi((u) => u.pad), overlay = useUi((u) => u.overlay), t = T.city;
  useLeft(250);
  // which shop am I at?
  const [here, setHere] = useState("");
  useEffect(() => { const look = () => { const p = game.world?.position(); setHere(p && p.y < 2 ? shopAt(p.x, p.z)?.id ?? "" : ""); }, id = window.setInterval(look, 200); look(); return () => clearInterval(id); }, []);
  const offer = e?.state === "open" ? e.offers.find((o) => o.shop === here) : undefined, shop = offer?.shop ?? "", free = overlay === "none";
  useEffect(() => {
    if (!shop || !free) return;
    const key = (ev: KeyboardEvent) => { if (ev.code !== "KeyJ" || ev.repeat || (ev.target as HTMLElement | null)?.matches?.("input, textarea")) return; ev.preventDefault(); send({ t: "errand", id: shop }); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [shop, free]);
  // an arrow over the next place while the job runs
  const target = e ? errandTarget(e) : null, x = target?.x, z = target?.z;
  useEffect(() => { if (x === undefined || z === undefined) return; game.world?.guide({ x, y: 0, z }); return () => game.world?.guide(null); }, [x, z]);
  // how it went stays for a moment, then it is gone
  const [old, setOld] = useState(e?.state !== "run"), over = e?.state === "done" || e?.state === "failed";
  useEffect(() => { if (!over) { setOld(false); return; } const id = window.setTimeout(() => setOld(true), 7000); return () => clearTimeout(id); }, [over]);
  if (!e || !free) return null;
  if (offer) return (
    <section className="ab-errand ab-offer" data-testid="errand" data-state="open" data-shop={offer.shop}>
      <h3>{fmt(t.board, { shop: t.places[offer.shop] })} <Stars n={offer.stars} /></h3>
      <p>{t.work[offer.work]}</p>{offer.work !== "recall" && <Way job={offer} step={-1} />}
      <ul className="ab-wage">{offer.pay.map((r, i) => <Pay key={i} r={r} />)}<li className="ab-secs">{fmt(t.seconds, { n: offer.seconds })}</li></ul>
      <Btn kind="brass" data-testid="errand-take" data-id={offer.shop} onClick={() => { send({ t: "errand", id: offer.shop }); if (!touch) game.world?.input.lock(); }}><span>{t.take}</span>{!touch && !pad ? <kbd>J</kbd> : null}</Btn>
      <p className="ab-small">{t.once}</p>
    </section>);
  const job = running(e); if (!job || e.state === "open" || (over && old)) return null;
  const now = game.world?.serverNow() ?? 0, left = Math.max(0, Math.ceil(e.until - now)), show = job.work === "recall" && now - e.from < ERRAND.show;
  return (
    <div className={`ab-errand ab-work ab-errand-${e.state}`} data-testid="errand" data-state={e.state} role="status">
      {e.state === "run" ? <>
        <p><b>{t.work[job.work]}</b> <span className="ab-big" role="timer">{fmt(t.left, { n: left })}</span></p>
        {job.work === "find" ? <p>{fmt(t.lost, { n: e.left.length })}</p> : job.work === "recall" ? (show ? <><p>{t.remember}</p><Way job={job} step={-1} /></> : <p>{fmt(t.memory, { n: e.step, of: job.places.length })}</p>) : job.places.length > 1 ? <Way job={job} step={e.step} /> : <p>{fmt(t.next, { place: t.places[job.places[0]] })}</p>}
      </> : e.state === "done" ? <><p className="ab-good">{t.won}</p><ul className="ab-wage">{job.pay.map((r, i) => <Pay key={i} r={r} />)}</ul></> : <p className="ab-bad">{t.lost2}</p>}
    </div>);
}
/** Everybody lies in bed: lights out until the morning. */
export function Night() {
  const on = useUi((u) => u.state?.phase === "harbour" && !!u.state.nightUntil);
  return <div className={`ab-night ${on ? "ab-on" : ""}`} aria-hidden={!on} role="status">{on && <p>{T.city.night}</p>}</div>;
}
