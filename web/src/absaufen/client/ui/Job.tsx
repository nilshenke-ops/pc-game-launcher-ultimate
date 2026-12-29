import { useEffect, useRef } from "react";
import { JOBS, type ChoreId } from "../../shared/balance";
import { KEYS_OF, needle } from "../../shared/jobs";
import type { JobStep } from "../../shared/protocol";
import { T } from "../i18n";
import { buttonName, useCaps } from "../keys";
import { useUi } from "../store";
import { game } from "../game";

const INK = "#10202B", BRASS = "#D9A441", CORAL = "#F2694B", CREAM = "#F6E7C8";
const line = { fill: "none", stroke: INK, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const TURN = [0, 90, 180, 270]; // left, up, right, down as an angle of an arrow that points left

function Arrow({ to, size = 26 }: { to: number; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d="M14 5l-8 7 8 7M6 12h13" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${TURN[to]} 12 12)`} /></svg>;
}
const Sign = ({ n }: { n: number }) => // the three marks on the freight: anchor, fish, star
  n === 0 ? <path d="M0-9v17M-5-4H5M-8 3c1 5 5 6 8 6s7-1 8-6" {...line} /> : n === 1 ? <path d="M-10 0c5-7 12-7 16 0-4 7-11 7-16 0zM6 0l5-5v10z" fill={INK} /> : <path d="M0-10l3 7 7 .5-5.500 4.500 2 7L0 5l-6.500 4 2-7L-10-2.500l7-.5z" fill={INK} />;

const CRATES = ["#F2694B", "#7FC4C0", "#F1C155"]; // the same colours as the three crates on the bench
/** A parcel comes down the belt; every crate shows its sign, its colour and its key. The last parcel is seen dropping into its crate. */
function Freight({ s, caps }: { s: JobStep; caps: string[] }) {
  const old = useRef({ n: s.n, want: s.want!, gone: -1 });
  if (old.current.n !== s.n) old.current = { n: s.n, want: s.want!, gone: s.n > old.current.n ? old.current.want : -1 };
  const gone = old.current.gone, x = (i: number) => 60 + i * 100;
  const parcel = (n: number) => <><path d="M-27-20h54v40h-54z" fill={CRATES[n]} stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M-27-7h54" stroke={INK} strokeWidth="2" opacity=".35" /><circle r="15" fill={CREAM} stroke={INK} strokeWidth="2" /><Sign n={n} /></>;
  return <>
    <path d="M118 52h84v9h-84z" fill="#5E7276" stroke={INK} strokeWidth="3" />{[130, 150, 170, 190].map((c) => <circle key={c} cx={c} cy="56" r="3" fill={INK} />)}
    {gone >= 0 && <g key={`g${s.n}`} className="ab-drop" style={{ "--x": `${x(gone) - 160}px` } as React.CSSProperties}><g transform="translate(160 30)">{parcel(gone)}</g></g>}
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${x(i)} 98)`}>
      <path d="M-38-20h76l-5 42h-66z" fill={CRATES[i]} stroke={INK} strokeWidth="3" strokeLinejoin="round" /><circle cx={caps[i] ? -13 : 0} r="15" fill={CREAM} stroke={INK} strokeWidth="2" /><g transform={`translate(${caps[i] ? -13 : 0} 0)`}><Sign n={i} /></g>
      {caps[i] && <><rect x="8" y="-12" width="22" height="22" rx="5" fill={CREAM} stroke={INK} strokeWidth="2.500" /><text x="19" y="4" fill={INK} fontSize={caps[i].length > 1 ? 9 : 14}>{caps[i]}</text></>}</g>)}
    <g key={s.n} className="ab-pop" transform="translate(160 30)">{parcel(s.want!)}</g></>;
}

/** The thing you are working on, drawn so that the right move can be seen without reading. */
function Picture({ kind, s, caps }: { kind: ChoreId; s: JobStep; caps: string[] }) {
  const way = JOBS[kind].way;
  if (kind === "bottles") { // full bottles go right, empty ones left
    const full = s.want === 2;
    return <><path d="M20 118h70v-34H20zM230 118h70v-34h-70z" fill="#A8744A" stroke={INK} strokeWidth="3" /><text x="55" y="108">{T.job.empty}</text><text x="265" y="108">{T.job.full}</text>
      <g key={s.n} className="ab-pop"><path d="M150 14h20v18c10 6 14 14 14 24v50h-48V56c0-10 4-18 14-24z" fill="#BFE3DC" stroke={INK} strokeWidth="3" strokeLinejoin="round" />{full && <path d="M138 58h44v46h-44z" fill={CORAL} />}<path d="M148 8h24v8h-24z" fill={BRASS} stroke={INK} strokeWidth="3" /></g></>;
  }
  if (kind === "porthole") { // the smudge sits where you have to wipe
    const [dx, dy] = [[-26, 0], [0, -26], [26, 0], [0, 26]][s.want!];
    return <><circle cx="160" cy="64" r="56" fill={BRASS} stroke={INK} strokeWidth="3" /><circle cx="160" cy="64" r="44" fill="#7FC4C0" stroke={INK} strokeWidth="3" /><path d="M135 78c8-9 18-9 25 0-7 9-17 9-25 0zM160 78l7-6v12z" fill="#0E3B43" opacity=".35" />
      <path key={s.n} className="ab-pop" transform={`translate(${160 + dx} ${64 + dy})`} d="M-15 2c-4-9 4-14 11-12 5-6 16-2 15 6 8 4 3 15-6 13-6 6-19 3-20-7z" fill="#6E442A" stroke={INK} strokeWidth="2.500" /></>;
  }
  if (kind === "freight") return <Freight s={s} caps={caps} />;
  if (way === "tilt") { // the tray leans; push against it
    const a = s.want === 0 ? -14 : 14;
    return <><path d="M150 122c0-22 4-34 10-40 6 6 10 18 10 40z" fill={BRASS} stroke={INK} strokeWidth="3" />
      <g key={s.n + s.from} className="ab-tilt" style={{ "--a": `${a}deg` } as React.CSSProperties}><path d="M66 80h188v8H66z" fill={BRASS} stroke={INK} strokeWidth="3" />{[86, 123, 160, 197, 234].map((x, i) => <g key={x}><path d={`M${x - 11} 42h22l-4 37h-14z`} fill={i % 2 ? "#F1C155" : CORAL} stroke={INK} strokeWidth="2.500" /><path d={`M${x + 2} 44l6-18`} stroke={INK} strokeWidth="2.500" /></g>)}</g></>;
  }
  if (way === "turn") return <><path d="M20 64h92M208 64h92" stroke={INK} strokeWidth="32" /><path d="M20 64h92M208 64h92" stroke="#9A5B3C" strokeWidth="25" />{s.want === 1 && <><path d="M208 64h92" stroke={CREAM} strokeWidth="34" /><path d="M160 112v20" stroke={INK} strokeWidth="32" /><path d="M160 112v20" stroke="#9A5B3C" strokeWidth="25" /></>}
      <circle cx="160" cy="64" r="49" fill={CREAM} stroke={INK} strokeWidth="3" /><g key={s.n} style={{ transform: `rotate(${s.turn! * 90}deg)`, transformOrigin: "160px 64px", transition: "transform .14s" }}>{s.want === 0 ? <><path d="M112 64h96" stroke={INK} strokeWidth="32" /><path d="M112 64h96" stroke={BRASS} strokeWidth="25" /></> : <><path d="M112 64h48v48" fill="none" stroke={INK} strokeWidth="32" strokeLinejoin="round" /><path d="M112 64h48v48" fill="none" stroke={BRASS} strokeWidth="25" strokeLinejoin="round" /></>}</g></>;
  // crank: a wheel that has come round by as much as has been done
  return <><circle cx="160" cy="64" r="57" fill="none" stroke={INK} strokeWidth="13" /><circle cx="160" cy="64" r="57" fill="none" stroke={CORAL} strokeWidth="7" strokeDasharray={`${(s.n / s.of) * 358} 400`} transform="rotate(-90 160 64)" />
    <g style={{ transform: `rotate(${s.n * 24}deg)`, transformOrigin: "160px 64px", transition: "transform .12s" }}><circle cx="160" cy="64" r="38" fill="none" stroke={INK} strokeWidth="13" /><circle cx="160" cy="64" r="38" fill="none" stroke={BRASS} strokeWidth="7" />{[0, 60, 120].map((r) => <path key={r} d="M124 64h72" stroke={INK} strokeWidth="6" transform={`rotate(${r} 160 64)`} />)}<circle cx="160" cy="64" r="9" fill={BRASS} stroke={INK} strokeWidth="3" /></g></>;
}

/** Needle over a field: drawn every frame straight into the picture, without React. */
function Beat({ kind, s }: { kind: ChoreId; s: JobStep }) {
  const g = useRef<SVGGElement>(null), z = JOBS[kind].zone!;
  useEffect(() => {
    let id = 0;
    const step = () => { const now = game.world?.serverNow() ?? 0; g.current?.setAttribute("transform", `translate(${20 + needle(kind, s.from, now) * 280} 0)`); id = requestAnimationFrame(step); };
    step(); return () => cancelAnimationFrame(id);
  }, [kind, s.from]);
  return <><path d="M20 78h280v30H20z" fill={CREAM} stroke={INK} strokeWidth="3" /><path d={`M${20 + (s.mid! - z) * 280} 78h${2 * z * 280}v30h-${2 * z * 280}z`} fill={BRASS} stroke={INK} strokeWidth="3" />
    <g key={s.n} className="ab-pop" transform="translate(160 36)">{kind === "coal" ? <path d="M-24 8l6-22 20-8 22 10 4 18-16 14H-14z" fill={INK} /> : <g><path d="M-18-6l-14-10M18-6l14-10M-18 8l-13 9M18 8l13 9" {...line} /><path d="M-20 2c0-12 9-18 20-18S20-10 20 2 10 16 0 16-20 13-20 2z" fill={CORAL} stroke={INK} strokeWidth="3" /><circle cx="-7" cy="-5" r="3" fill={INK} /><circle cx="7" cy="-5" r="3" fill={INK} /></g>}</g>
    <g ref={g}><path d="M0 70l-9-13H9zM0 70v46" fill={CORAL} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g></>;
}

export function Job() {
  const { job, touch, pad } = useUi(), cap = useCaps();
  if (!job) return null;
  const { kind, step: s } = job, way = JOBS[kind].way, work = (k: number) => game.world?.work(k), slip = !!s.slip;
  const keys = way === "beat" ? [4] : way === "crank" || way === "turn" ? [0, 2] : KEYS_OF[JOBS[kind].keys!];
  const keyOn = (["left", "fwd", "right", "back", "use"] as const).map((a) => cap(a));
  const caps = touch ? [] : [0, 1, 2].map((k) => (pad ? "" : keyOn[k]));
  return (
    <section className={`ab-job ${slip ? "ab-slip" : ""}`} data-testid="job" data-kind={kind} data-n={s.n} data-want={s.want} data-from={s.from} aria-label={T.chores[kind]}>
      <header><b>{T.chores[kind]}</b><span aria-label={`${s.n} / ${s.of}`}>{s.of <= 10 ? Array.from({ length: s.of }, (_, i) => <i key={i} className={i < s.n ? "ab-on" : ""} />) : `${s.n} / ${s.of}`}</span></header>
      <p className="ab-job-how">{T.job.how[kind]}</p>
      <svg viewBox="0 0 320 132" role="img" aria-label={T.job.how[kind]}>{way === "beat" ? <Beat kind={kind} s={s} /> : <Picture kind={kind} s={s} caps={caps} />}</svg>
      <p aria-live="polite" className={slip ? "ab-job-slip" : "ab-job-why"}>{slip ? T.job.slip : T.job.why}</p>
      <div className="ab-job-keys">
        {keys.map((k) => <button key={k} type="button" data-testid={`work-${k}`} className={way === "crank" && s.want === k ? "ab-on" : ""} aria-label={T.job.names[k]} onPointerDown={(e) => { e.preventDefault(); work(k); }}>{k === 4 ? T.job.names[4] : <Arrow to={k} />}{!touch && !pad && <kbd>{keyOn[k]}</kbd>}</button>)}
        <button type="button" className="ab-job-stop" data-testid="work-stop" onPointerDown={(e) => { e.preventDefault(); game.world?.stopWork(); }}>{T.job.stop}{!touch && <kbd>{pad ? buttonName(1) : cap("stow")}</kbd>}</button>
      </div>
    </section>
  );
}
