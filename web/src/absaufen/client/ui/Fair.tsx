// The fair on the screen: the bar of the strongman, the hint while a ride goes, and drops of water after the big slide.
import { useEffect, useRef, useState } from "react";
import { blow } from "../../shared/rides";
import { T } from "../i18n";
import { fairOut } from "../sportin";
import { useUi } from "../store";
import { Keyed } from "./Sport";

export function FairHud() {
  const touch = useUi((u) => u.touch && !u.pad), overlay = useUi((u) => u.overlay), wetAt = useUi((u) => u.wetAt), bar = useRef<HTMLDivElement>(null), [show, setShow] = useState({ riding: false, hit: false }), [wet, setWet] = useState(0), since = useRef(0);
  useEffect(() => {
    let id = 0; const step = () => { id = requestAnimationFrame(step); const hit = fairOut.lukas > 0, now = performance.now(); if (fairOut.riding) since.current ||= now; else since.current = 0;
      if (bar.current) { const n = hit ? blow((now - fairOut.lukas) / 1000) : 0; bar.current.style.transform = `scaleY(${n / 100})`; bar.current.dataset.top = n >= 97 ? "1" : ""; } const riding = since.current > 0 && now - since.current < 6000; setShow((o) => (o.riding === riding && o.hit === hit ? o : { riding, hit })); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => { if (!wetAt) return; const a = window.setTimeout(() => setWet(wetAt), 0), b = window.setTimeout(() => setWet(0), 2600); return () => { clearTimeout(a); clearTimeout(b); }; }, [wetAt]);
  if (overlay !== "none") return null;
  return (
    <div className="ab-fair" data-testid="fair-hud">
      {wet ? <div className="ab-drops" key={wet} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 97}%`, top: `${(i * 23) % 70}%`, width: 14 + ((i * 7) % 5) * 9, animationDelay: `${(i % 5) * 0.09}s` }} />)}</div> : null}
      {show.hit && <div className="ab-lukas" data-testid="lukas"><div><div ref={bar} /><b /></div><p><Keyed text={T.fair.swing} touch={touch} /></p></div>}
      {show.riding && !show.hit && <p className="ab-sport-tip"><Keyed text={T.fair.up} touch={touch} /></p>}
    </div>
  );
}
