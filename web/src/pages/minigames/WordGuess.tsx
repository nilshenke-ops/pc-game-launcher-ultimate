// Wortraten (3.84): guess the word letter by letter before all eight balloons have popped. Alone with word lists
// (Tiere, Essen, Gaming, …) or for two: one types a secret word, the other guesses.
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Lightbulb, RotateCcw, User, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { WR_LIVES, WR_WORDS, wrGuess, wrMask, wrNew, wrRandom, wrValidWord, type Wr } from "../../lib/minigames4";
import { buzz, Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

type Mode = "solo" | "duo";
const ROWS = ["QWERTZUIOPÜ", "ASDFGHJKLÖÄ", "YXCVBNM"];
const COLORS = ["#f43f5e", "#f59e0b", "#22c55e", "#38bdf8", "#a78bfa", "#ec4899", "#14b8a6", "#facc15"];
const CATS = ["all", ...Object.keys(WR_WORDS)];

function Balloons({ left }: { left: number }) {
  // eight balloons on strings above a small basket; every wrong letter pops one
  const pos = [[30, 34], [52, 22], [76, 16], [100, 14], [124, 16], [148, 22], [170, 34], [100, 44]];
  const fall = left === 0;
  return (
    <svg className={`wr-sky ${fall ? "fall" : ""}`} viewBox="0 0 200 200" aria-hidden="true">
      <g className="wr-rig">
        {pos.map(([x, y], k) => {
          const on = k < left;
          return (
            <g key={k} className={`wr-bal ${on ? "" : "pop"}`} style={{ transformOrigin: `${x}px ${y + 14}px` }}>
              <path d={`M${x} ${y + 26} Q ${x + (100 - x) * 0.4} ${(y + 140) / 2} 100 138`} className="wr-str" />
              <ellipse cx={x} cy={y + 12} rx="13" ry="16" fill={COLORS[k]} />
              <ellipse cx={x - 4} cy={y + 6} rx="3.2" ry="5" fill="#fff" opacity=".45" />
              <path d={`M${x - 3} ${y + 28} L${x + 3} ${y + 28} L${x} ${y + 24} Z`} fill={COLORS[k]} />
            </g>
          );
        })}
        <g className="wr-basket">
          <path d="M84 138 L116 138 L112 160 L88 160 Z" fill="#b45309" />
          <path d="M84 138 L116 138" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          <path d="M88 146 L112 146 M89 153 L111 153" stroke="#92400e" strokeWidth="1.5" />
          <circle cx="100" cy="129" r="6" fill="#fcd34d" />
          <path d="M94 138 Q100 133 106 138" fill="#2563eb" />
          <circle cx="98" cy="128" r="1" fill="#1e293b" /><circle cx="102" cy="128" r="1" fill="#1e293b" />
          <path d={fall ? "M97.5 132.5 Q100 130.5 102.5 132.5" : "M97.5 131 Q100 133 102.5 131"} stroke="#1e293b" strokeWidth=".9" fill="none" />
        </g>
      </g>
      <path d="M0 188 Q50 178 100 186 T200 184 L200 200 L0 200 Z" className="wr-hill" />
    </svg>
  );
}

export default function WordGuess() {
  const [mode, setMode] = useStored<Mode>("pgl.mg.wr.mode", "solo");
  const [cat, setCat] = useStored<string>("pgl.mg.wr.cat", "all");
  const [streak, setStreak] = useStored<{ cur: number; best: number }>("pgl.mg.wr.streak", { cur: 0, best: 0 });
  const recent = useRef<string[]>([]);
  const [s, setS] = useState<Wr | null>(() => (mode === "solo" ? wrRandom(cat) : null));
  const [secret, setSecret] = useState("");
  const [show, setShow] = useState(false);
  const [hint, setHint] = useState("");
  const [duoScore, setDuoScore] = useState({ guesser: 0, setter: 0 });

  const fresh = (c = cat) => { const n = wrRandom(c, Math.random, recent.current); recent.current = [...recent.current.slice(-40), n.word]; setS(n); };
  const pickMode = (m: Mode) => { setMode(m); setSecret(""); setHint(""); if (m === "solo") fresh(); else setS(null); };
  const guess = (l: string) => {
    if (!s || s.over || s.guessed.includes(l)) return;
    const n = wrGuess(s, l);
    if (n === s) return;
    setS(n);
    if (n.wrong > s.wrong) { sfx("boom"); buzz(60); } else { sfx("right"); buzz(10); }
    if (n.over) {
      if (mode === "solo") setStreak((st) => (n.over === "won" ? { cur: st.cur + 1, best: Math.max(st.best, st.cur + 1) } : { cur: 0, best: st.best }));
      else setDuoScore((d) => (n.over === "won" ? { ...d, guesser: d.guesser + 1 } : { ...d, setter: d.setter + 1 }));
    }
  };
  // physical keyboard
  const live = useRef(guess); live.current = guess;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement)?.closest?.("input, textarea")) return;
      const k = e.key.toUpperCase(); if (k.length === 1 && ROWS.join("").includes(k)) { e.preventDefault(); live.current(k); }
    };
    window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on);
  }, []);
  const start = () => { if (!wrValidWord(secret)) return; setS(wrNew(secret, hint.trim())); setSecret(""); setShow(false); sfx("tap"); };

  const mask = s ? wrMask(s) : [];
  const left = s ? WR_LIVES - s.wrong : WR_LIVES;
  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Spielart")} value={mode} onChange={pickMode} options={[{ id: "solo", label: t("Allein"), icon: <User size={16} /> }, { id: "duo", label: t("Zu zweit"), icon: <Users size={16} /> }]} />
        {mode === "solo" && <Seg label={t("Thema")} value={cat} onChange={(c) => { setCat(c); fresh(c); }} small options={CATS.map((c) => ({ id: c, label: c === "all" ? t("Alle") : t(c) }))} />}
      </div>
      <p className="mg-rule">{t("Rate das Wort Buchstabe für Buchstabe. Jeder falsche Buchstabe lässt einen Ballon platzen – sind alle acht weg, ist die Runde verloren. Umlaute zählen als eigene Buchstaben.")}</p>
      {mode === "duo" && !s ? (
        <div className="wr-setup">
          <b>{t("Spieler 1: Geheimwort eingeben")}</b>
          <p className="tiny muted">{t("Spieler 2 schaut weg. Erlaubt sind 3 bis 24 Buchstaben, auch mit Leerzeichen oder Bindestrich.")}</p>
          <div className="wr-secret">
            <input className="input" type={show ? "text" : "password"} value={secret} maxLength={30} autoComplete="off" autoCapitalize="characters" spellCheck={false}
              onChange={(e) => setSecret(e.target.value)} onKeyDown={(e) => e.key === "Enter" && start()} placeholder={t("Geheimwort")} aria-label={t("Geheimwort")} />
            <Button variant="ghost" icon={show ? <EyeOff size={16} /> : <Eye size={16} />} onClick={() => setShow(!show)} aria-label={show ? t("Verbergen") : t("Anzeigen")} />
          </div>
          <input className="input" value={hint} maxLength={30} onChange={(e) => setHint(e.target.value)} placeholder={t("Tipp (freiwillig), z. B. Tier")} aria-label={t("Tipp")} />
          <Button variant="primary" disabled={!wrValidWord(secret)} onClick={start}>{t("Los – Spieler 2 rät")}</Button>
          <div className="mg-side row"><Stat label={t("Rater")} value={duoScore.guesser} accent /><Stat label={t("Wortgeber")} value={duoScore.setter} /></div>
        </div>
      ) : s && (
        <div className="wr-play">
          <div className="wr-left">
            <Balloons left={left} />
            <div className="mg-side row">
              <Stat label={t("Ballons")} value={`${left} / ${WR_LIVES}`} accent />
              {mode === "solo" ? <><Stat label={t("Serie")} value={streak.cur} /><Stat label={t("Beste Serie")} value={streak.best} /></> : <><Stat label={t("Rater")} value={duoScore.guesser} /><Stat label={t("Wortgeber")} value={duoScore.setter} /></>}
            </div>
          </div>
          <div className="wr-right">
            {s.cat && <div className="wr-cat"><Lightbulb size={15} />{s.cat in WR_WORDS ? t(s.cat) : s.cat}</div>}
            <div className="wr-word" role="img" aria-label={t("Gesuchtes Wort")}>
              {s.word.split(" ").map((part, w, all) => {
                const offset = all.slice(0, w).reduce((n, p) => n + p.length + 1, 0);
                return <span key={w} className="wr-chunk">{part.split("").map((ch, k) => {
                  const m = mask[offset + k];
                  return ch === "-" ? <i key={k} className="wr-dash">-</i> : <i key={k} className={`wr-tile ${m ? "on" : ""} ${s.over === "lost" && !s.guessed.includes(ch) ? "miss" : ""}`}>{m}</i>;
                })}</span>;
              })}
            </div>
            <div className="wr-keys" role="group" aria-label={t("Buchstaben")}>
              {ROWS.map((r) => <div key={r}>{r.split("").map((l) => {
                const used = s.guessed.includes(l), hit = used && s.word.includes(l);
                return <button key={l} type="button" className={used ? (hit ? "hit" : "miss") : ""} disabled={used || !!s.over} onClick={() => guess(l)}>{l}</button>;
              })}</div>)}
            </div>
            {s.over ? (
              <Result kind={s.over === "won" ? "win" : "lose"} title={s.over === "won" ? t("Richtig!") : t("Alle Ballons geplatzt")} text={s.over === "lost" ? t("Das Wort war: {w}").replace("{w}", s.word) : t("{n} Fehler").replace("{n}", String(s.wrong))}
                action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => (mode === "solo" ? fresh() : setS(null))}>{mode === "solo" ? t("Nächstes Wort") : t("Neues Wort")}</Button>} />
            ) : <div className="mg-status">{t("Tippe einen Buchstaben – oder nutze die Tastatur.")}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
