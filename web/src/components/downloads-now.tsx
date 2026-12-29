// What the PC is downloading right now – from any launcher or browser – as a slim line everywhere, and as a list on the performance page.
import { useEffect, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { useConn } from "../lib/hooks";
import { bytes } from "../lib/format";
import { Card, Meter } from "./ui";

export interface DlItem { id: string; source: string; name: string; state: "loading" | "paused" | "waiting"; done: number | null; total: number | null; bps: number | null; etaSeconds: number | null; estimated: boolean }
let now: { items: DlItem[]; downBps: number | null } = { items: [], downBps: null }, users = 0, timer: number | undefined; const listeners = new Set<() => void>();
/** One question for all places that show it: every 4 s while something loads, otherwise every 20 s, never while hidden. */
async function ask() {
  window.clearTimeout(timer); if (!users) return;
  if (document.visibilityState === "visible" && client.status.phase === "online" && client.status.auth === "ok") { try { now = await client.call("downloads.now", {}); listeners.forEach((l) => l()); } catch { /* older companion */ } }
  else if (now.items.length) { now = { items: [], downBps: null }; listeners.forEach((l) => l()); }
  timer = window.setTimeout(ask, now.items.some((i) => i.state === "loading") ? 4000 : 20_000);
}
export function useDownloads() {
  const ready = useConn().auth === "ok";
  useEffect(() => { users++; void ask(); return () => { users--; }; }, [ready]);
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => now);
}
export const left = (s: number) => (s < 60 ? t("unter 1 Min.") : s < 3600 ? t("{n} Min.", { n: Math.round(s / 60) }) : t("{h} Std. {m} Min.", { h: Math.floor(s / 3600), m: Math.round((s % 3600) / 60) }));
const pct = (i: DlItem) => (i.total && i.done != null ? Math.min(100, (i.done / i.total) * 100) : null);
const detail = (i: DlItem) => [i.state === "paused" ? t("angehalten") : i.state === "waiting" ? t("wartet") : null, i.done != null && i.total ? t("{a} von {b}", { a: bytes(i.done), b: bytes(i.total) }) : i.done != null ? bytes(i.done) : null, i.bps ? `${i.estimated ? "≈ " : ""}${bytes(i.bps)}/s` : null, i.etaSeconds != null ? t("noch {x}", { x: left(i.etaSeconds) }) : null].filter(Boolean).join(" · ");

/** The line under the header – only while something really loads. */
export function DownloadsLine() {
  const run = useDownloads().items.filter((i) => i.state === "loading"); if (!run.length) return null;
  const i = run[0], p = pct(i);
  return <Link to="/monitor" className="dl-line" aria-label={t("Lädt herunter: {n}", { n: run.map((x) => x.name).join(", ") })}><Download size={15} aria-hidden /><b>{i.name}</b><span>{[p != null ? `${Math.floor(p)} %` : null, i.etaSeconds != null ? t("noch {x}", { x: left(i.etaSeconds) }) : i.bps ? `${bytes(i.bps)}/s` : i.source].filter(Boolean).join(" · ")}{run.length > 1 ? ` · +${run.length - 1}` : ""}</span>{p != null && <i style={{ width: `${p}%` }} aria-hidden />}</Link>;
}

export function DownloadsCard() {
  const d = useDownloads();
  return (
    <Card title={t("Lädt gerade herunter")} icon={<Download size={18} />} meta={d.downBps ? <span className="small muted">{bytes(d.downBps)}/s</span> : undefined}>
      {d.items.length === 0 ? <p className="muted small" style={{ margin: 0 }}>{t("Gerade kein Download. Erkannt werden Steam, Epic, Xbox und Microsoft Store, EA, Ubisoft, GOG, Battle.net und Browser.")}</p>
        : <div className="use-list">{d.items.map((i) => <div key={i.id} className="use-row"><div><b>{i.name}</b><small>{i.source}{detail(i) ? ` · ${detail(i)}` : ""}</small></div>{pct(i) != null && <><Meter value={pct(i)!} /><output>{Math.floor(pct(i)!)} %</output></>}</div>)}</div>}
    </Card>
  );
}

/** Text for the question before uninstalling: what it frees. */
export async function freesText(id: string): Promise<string> {
  try { const r = await client.call<{ bytes: number | null; freeAfter: number | null; drive: string | null }>("library.uninstallInfo", { id }); if (!r.bytes) return ""; return r.freeAfter ? t("Das macht {a} frei. Danach sind auf {d} {b} frei.", { a: bytes(r.bytes), d: r.drive ?? "", b: bytes(r.freeAfter) }) : t("Das macht {a} frei.", { a: bytes(r.bytes) }); } catch { return ""; }
}
