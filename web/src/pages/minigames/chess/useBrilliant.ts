// While you play (bot, two players, online, Lichess): every move is checked quietly by a small Stockfish;
// a brilliant move plays the sound (3.100.1).
import { useEffect, useRef } from "react";
import type { Chess } from "../../../lib/minigames3";
import { chFen } from "../../../lib/minigames3";
import { Stockfish } from "../../../lib/stockfish";
import { isBadRating, isQueenSac, rateMoves } from "../../../lib/chess-rating";
import { brilliantSound, preloadSounds, queenSacSound } from "../fx";

interface E { cp: number | null; mate: number | null; bestUci?: string }

export function useBrilliant(s: Chess, enabled: boolean, who?: "w" | "b" | null) {
  const prev = useRef<Chess | null>(null);
  const sf = useRef<Stockfish | null>(null);
  const cache = useRef(new Map<string, E>());
  useEffect(() => { preloadSounds(); const w = (sf.current ??= new Stockfish()); void w.run(chFen(prev.current ?? s), "go depth 8 movetime 100").catch(() => {}); return () => { sf.current?.quit(); sf.current = null; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const before = prev.current; prev.current = s;
    if (!enabled || !before || !s.last || s.over && s.over.why !== "mate" || s.san.length !== before.san.length + 1) return;
    let on = true;
    const ev = async (st: Chess): Promise<E | null> => {
      const f = chFen(st), hit = cache.current.get(f); if (hit) return hit;
      const r = await (sf.current ??= new Stockfish()).run(f, "go depth 11 movetime 240");
      const e: E = { cp: r.cp, mate: r.mate, bestUci: r.best ?? undefined };
      if (cache.current.size > 40) cache.current.clear();
      cache.current.set(f, e); return e;
    };
    (async () => {
      try {
        const e0 = await ev(before); if (!on || !e0) return;
        const e1 = s.over ? { cp: s.over.winner === "draw" ? 0 : s.over.winner === "w" ? 10000 : -10000, mate: null } : await ev(s);
        if (!on || !e1) return;
        const r = rateMoves([before], [s.last!], s.san, [e0, e1])[0];
        if (who && before.turn !== who) return;
        if (r && !isBadRating(r) && isQueenSac(before, s.last!)) queenSacSound();
        else if (r === "brilliant") brilliantSound();
      } catch { /* engine not available – no sound, no harm */ }
    })();
    return () => { on = false; sf.current?.cancel(); };
  }, [s, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
}
