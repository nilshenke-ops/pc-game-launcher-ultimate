// Schere, Stein, Papier (3.79): against the computer or online, classic or with lizard and Spock.
// Online is fair: each side first sends only a fingerprint (SHA-256) of its hand and a secret and reveals both once the other has chosen.
import { useEffect, useRef, useState } from "react";
import { Bot, Globe2, RotateCcw, ShieldCheck } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { HANDS_CLASSIC, HANDS_SPOCK, rpsCommit, rpsResult, rpsVerify, type Hand } from "../../lib/minigames";
import { useRoom } from "../../lib/play-online";
import { OnlinePanel, Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "cpu" | "online";
type Variant = "classic" | "spock";
type Msg = { a: "commit"; h: string; r: number } | { a: "reveal"; hand: Hand; salt: string; r: number } | { a: "reset"; variant: Variant; bestOf: number };
const EMOJI: Record<Hand, string> = { rock: "✊", paper: "✋", scissors: "✌️", lizard: "🦎", spock: "🖖" };
const NAME: Record<Hand, string> = { rock: "Stein", paper: "Papier", scissors: "Schere", lizard: "Echse", spock: "Spock" };
interface Round { me: Hand; them: Hand; res: 1 | 0 | -1 }
const salt = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");

export default function RockPaper() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.rps.opp", "cpu");
  const [variant, setVariant] = useStored<Variant>("pgl.mg.rps.variant", "classic");
  const [bestOf, setBestOf] = useStored<number>("pgl.mg.rps.bestof", 3);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [mine, setMine] = useState<{ hand: Hand; salt: string; h: string } | null>(null);
  const [theirs, setTheirs] = useState<{ h?: string; hand?: Hand; salt?: string } >({});
  const [shake, setShake] = useState(false);
  const [cheat, setCheat] = useState(false);
  const r = rounds.length;
  const st = useRef({ mine, theirs, r }); st.current = { mine, theirs, r };
  const hands = variant === "spock" ? HANDS_SPOCK : HANDS_CLASSIC;
  const wins = rounds.filter((x) => x.res === 1).length, losses = rounds.filter((x) => x.res === -1).length, need = Math.ceil(bestOf / 2);
  const over = wins >= need || losses >= need;

  const reset = (v = variant, b = bestOf) => { setRounds([]); setMine(null); setTheirs({}); setCheat(false); setVariant(v); setBestOf(b); };
  const { room, join, leave, send } = useRoom<Msg>("schnick-schnack", (d, from) => {
    if (from > 1 || room.seat > 1) return; // only the first two players play
    if (d?.a === "reset") { reset(d.variant, d.bestOf); return; }
    if (d?.r !== st.current.r) return;
    if (d.a === "commit" && typeof d.h === "string") setTheirs((x) => ({ ...x, h: d.h }));
    if (d.a === "reveal") setTheirs((x) => ({ ...x, hand: d.hand, salt: d.salt }));
  }, () => { /* nothing to sync: a round starts with the next choice */ });
  const online = opp === "online" && room.status === "open" && room.peers.length >= 2;

  // both committed → reveal mine
  useEffect(() => { if (opp === "online" && mine && theirs.h && !theirs.hand) send({ a: "reveal", hand: mine.hand, salt: mine.salt, r }); }, [mine, theirs.h]); // eslint-disable-line react-hooks/exhaustive-deps
  // their reveal arrived → check it and score
  useEffect(() => {
    if (opp !== "online" || !mine || !theirs.h || !theirs.hand || !theirs.salt) return;
    void rpsVerify(theirs.h, theirs.hand, theirs.salt).then((valid) => {
      if (!valid) { setCheat(true); return; }
      setRounds((rs) => [...rs, { me: mine.hand, them: theirs.hand!, res: rpsResult(mine.hand, theirs.hand!) }]);
      setMine(null); setTheirs({});
    });
  }, [theirs.hand]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = async (h: Hand) => {
    if (over || mine || shake) return;
    if (opp === "cpu") {
      setShake(true);
      window.setTimeout(() => { const c = hands[Math.floor(Math.random() * hands.length)]; setRounds((rs) => [...rs, { me: h, them: c, res: rpsResult(h, c) }]); setShake(false); }, 700);
      return;
    }
    if (!online) return;
    const s = salt(), hash = await rpsCommit(h, s);
    setMine({ hand: h, salt: s, h: hash });
    send({ a: "commit", h: hash, r });
  };
  const again = () => { reset(); if (opp === "online") send({ a: "reset", variant, bestOf }); };
  const last = rounds[rounds.length - 1];
  useEffect(() => { if (rounds.length) sfx("flip"); }, [rounds.length]);
  const oppName = opp === "cpu" ? t("Computer") : room.peers.find((p) => p.seat !== room.seat && p.seat <= 1)?.name ?? t("Gegner");

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={(o) => { setOpp(o); if (o !== "online") leave(); reset(); }} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        <Seg label={t("Variante")} value={variant} small onChange={(v) => { reset(v); if (online) send({ a: "reset", variant: v, bestOf }); }} options={[{ id: "classic", label: t("Klassisch") }, { id: "spock", label: t("+ Echse & Spock") }]} />
        <Seg label={t("Runden")} value={String(bestOf)} small onChange={(b) => { reset(variant, +b); if (online) send({ a: "reset", variant, bestOf: +b }); }} options={[{ id: "1", label: "1" }, { id: "3", label: t("Best of 3") }, { id: "5", label: t("Best of 5") }]} />
      </div>
      {variant === "spock" && <p className="mg-rule">{t("Schere schneidet Papier, Papier bedeckt Stein, Stein zerquetscht Echse, Echse vergiftet Spock, Spock zertrümmert Schere, Schere köpft Echse, Echse frisst Papier, Papier widerlegt Spock, Spock verdampft Stein, Stein schleift Schere.")}</p>}
      {opp === "online" && <OnlinePanel path="/schnick-schnack" room={room} join={join} leave={leave} />}
      <div className="rps-arena">
        <div className="rps-side"><small>{t("Du")}</small><b>{wins}</b></div>
        <div className={`rps-hands ${shake ? "shake" : ""}`}>
          <span className="rps-hand me">{shake ? "✊" : last ? EMOJI[last.me] : "❔"}</span>
          <span className="rps-vs">VS</span>
          <span className="rps-hand them">{shake ? "✊" : last ? EMOJI[last.them] : "❔"}</span>
        </div>
        <div className="rps-side"><small>{oppName}</small><b>{losses}</b></div>
      </div>
      {last && !shake && <p className={`rps-last r${last.res}`}>{t(NAME[last.me])} {last.res === 1 ? ">" : last.res === -1 ? "<" : "="} {t(NAME[last.them])} – {last.res === 1 ? t("Punkt für dich") : last.res === -1 ? t("Punkt für {n}").replace("{n}", oppName) : t("Gleichstand")}</p>}
      {cheat && <Result kind="lose" title={t("Die Antwort des Gegners passt nicht zu seinem Fingerabdruck – Runde ungültig.")} />}
      {over ? (
        <Result kind={wins > losses ? "win" : "lose"} title={wins > losses ? t("Du gewinnst {w}:{l}!").replace("{w}", String(wins)).replace("{l}", String(losses)) : t("{n} gewinnt {l}:{w}").replace("{n}", oppName).replace("{l}", String(losses)).replace("{w}", String(wins))}
          action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={again}>{t("Neues Spiel")}</Button>} />
      ) : (
        <>
          <div className="rps-pick">{hands.map((h) => (
            <button key={h} type="button" className={mine?.hand === h ? "on" : ""} onClick={() => void choose(h)} disabled={!!mine || shake || (opp === "online" && !online)}>
              <span>{EMOJI[h]}</span><small>{t(NAME[h])}</small>
            </button>
          ))}</div>
          <div className="mg-status">
            {opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten – ihr braucht zu zweit denselben Code.")
              : mine ? <>{theirs.h ? t("Beide haben gewählt – wird aufgedeckt …") : t("Gewählt. Warte auf {n} …").replace("{n}", oppName)}</>
              : theirs.h ? t("{n} hat schon gewählt – jetzt du!").replace("{n}", oppName) : t("Wähle deine Hand")}
          </div>
        </>
      )}
      <div className="row" style={{ gap: 10, flexWrap: "wrap" }}><Stat label={t("Runde")} value={r + (over ? 0 : 1)} /><Stat label={t("Unentschieden")} value={rounds.filter((x) => x.res === 0).length} />
        {opp === "online" && <span className="tiny muted row" style={{ gap: 6 }}><ShieldCheck size={15} />{t("Fair: Die Wahl wird erst verschlüsselt geschickt und aufgedeckt, wenn beide gewählt haben.")}</span>}</div>
    </div>
  );
}
