// Online score duel (3.169): any single-player score game gets an online mode – both players play their own run and see the other's live score; the higher final score wins.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Globe2, X } from "lucide-react";
import { t } from "../../lib/i18n";
import { useRoom } from "../../lib/play-online";
import { OnlinePanel } from "./shared";
import { confetti, sfx } from "./fx";

type Msg = { a: "score"; s: number } | { a: "over"; s: number } | { a: "again" };

export function ScoreDuel({ game, path, score, over, lower = false }: { game: string; path: string; score: number; over: boolean; lower?: boolean }) {
  const [open, setOpen] = useState(false);
  const [opp, setOpp] = useState<{ s: number; over: boolean }>({ s: 0, over: false });
  const last = useRef({ score, over });
  const { room, join, leave, send } = useRoom<Msg>(game, (d) => {
    if (d.a === "score") setOpp((o) => ({ ...o, s: d.s })); else if (d.a === "over") setOpp({ s: d.s, over: true }); else if (d.a === "again") setOpp({ s: 0, over: false });
  }, () => { send({ a: "score", s: last.current.score }); });
  const online = room.status === "open" && room.peers.length >= 2;
  useEffect(() => {
    last.current = { score, over };
    if (!online) return;
    send(over ? { a: "over", s: score } : { a: "score", s: score });
  }, [score, over, online]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!over && score === 0) { setOpp({ s: 0, over: false }); if (online) send({ a: "again" }); } }, [over, score === 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = online && over && opp.over, win = lower ? score < opp.s : score > opp.s, draw = score === opp.s, tot = Math.max(1, score + opp.s);
  useEffect(() => { if (done && win) { sfx("win"); confetti(); } else if (done && !draw) sfx("lose"); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <>
      <button type="button" className="sd-btn" onClick={() => setOpen(true)} aria-label={t("Online-Duell")}><Globe2 size={16} />{online ? <b>{score} : {opp.s}</b> : t("Online")}</button>
      {open && (
        <div className="sd-modal" role="dialog" aria-label={t("Online-Duell")} onClick={() => setOpen(false)}>
          <div className="sd-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sd-x" onClick={() => setOpen(false)} aria-label={t("Schließen")}><X size={18} /></button>
            <h3>{t("Online-Duell")}</h3>
            <p className="muted tiny">{lower ? t("Jeder spielt seinen eigenen Lauf – wer am Ende die wenigsten Schläge braucht, gewinnt.") : t("Jeder spielt seinen eigenen Lauf – wer am Ende die meisten Punkte hat, gewinnt.")}</p>
            <OnlinePanel path={path} room={room} join={join} leave={leave} />
          </div>
        </div>
      )}
      {online && !open && <div className="sd-live" role="status"><span>{t("Du")} <b>{score}</b></span><span>{room.peers.find((p) => p.seat !== room.seat)?.name ?? t("Gegner")} <b>{opp.s}</b>{opp.over && " ✓"}</span><i className="sd-bar"><u style={{ width: `${((lower ? opp.s : score) / tot) * 100}%` }} /></i></div>}
      {done && <div className="sd-end" role="status"><b>{draw ? t("Unentschieden") : win ? t("Du gewinnst!") : t("Gegner gewinnt")}</b><span>{score} : {opp.s}</span></div>}
    </>,
    document.body,
  );
}
