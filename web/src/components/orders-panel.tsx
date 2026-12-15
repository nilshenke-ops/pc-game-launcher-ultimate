// "Aufträge" tab without the PC: the orders that wait for the PC (or run at every connection) and what happened last time.
import { useEffect, useState } from "react";
import { Clock, Trash2 } from "lucide-react";
import { t } from "../lib/i18n";
import { orderLog, orders, removeOrder } from "../lib/queued-orders";

export function OrdersPanel() {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump((n) => n + 1); window.addEventListener("pgl-orders", f); return () => window.removeEventListener("pgl-orders", f); }, []);
  const list = orders(), log = orderLog();
  return (
    <div className="card" aria-label={t("Vorgemerkte Aufträge")}>
      <h3 className="row"><Clock size={16} aria-hidden /> {t("Vorgemerkte Aufträge")}</h3>
      {list.length === 0
        ? <p className="muted">{t("Nichts vorgemerkt. Sag zum Beispiel: „Auftrag: Immer wenn ich den PC verbinde, starte Steam“ – JARVIS erledigt es, sobald der PC erreichbar ist.")}</p>
        : <ul className="list">{list.map((o) => (
          <li key={o.id} className="row between">
            <span><b>{o.text}</b> <span className="tiny muted">· {o.every ? t("bei jeder Verbindung") : t("einmal, sobald der PC da ist")}</span></span>
            <button type="button" className="btn ghost" onClick={() => removeOrder(o.id)} aria-label={t("Auftrag löschen")}><Trash2 size={15} aria-hidden /></button>
          </li>))}</ul>}
      {log.length > 0 && <>
        <h4>{t("Zuletzt erledigt")}</h4>
        <ul className="list">{log.slice(0, 8).map((l, i) => (
          <li key={`${l.id}${l.at}${i}`}><span>{l.ok === false ? "⚠️" : l.ok ? "✅" : "ℹ️"} {l.text}</span> <span className="tiny muted">· {new Date(l.at).toLocaleString()} · {l.note}</span></li>))}</ul>
      </>}
    </div>
  );
}
