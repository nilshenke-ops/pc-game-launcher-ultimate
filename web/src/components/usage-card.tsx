// "Was am meisten verbraucht": programs by processor, graphics card, memory and internet – the first thing after tapping "Performance".
import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { useConn } from "../lib/hooks";
import { bytes } from "../lib/format";
import { KindBadge, memText } from "./island-procs";
import { Card, Segmented } from "./ui";

interface Row { name: string; count: number; kind?: "windows" | "driver" | "companion" | "app"; role?: string | null; ramMb?: number; cpuPercent?: number | null; gpuPercent?: number | null; vramMb?: number | null; netBps?: number | null }
interface Top { ram: Row[]; cpu: Row[]; gpu?: Row[] | null; net?: Row[] | null }
type What = "cpu" | "gpu" | "ram" | "net";
export function UsageCard() {
  const ready = useConn().auth === "ok", [what, setWhat] = useState<What>("cpu"), [d, setD] = useState<Top | null>(null), [err, setErr] = useState("");
  useEffect(() => { if (!ready) return; let gone = false, timer = 0; const go = async () => { if (document.visibilityState === "visible") try { const r = await client.call<Top>("system.topProcesses", {}); if (!gone) { setD(r); setErr(""); } } catch (e) { if (!gone) setErr((e as Error).message); } if (!gone) timer = window.setTimeout(go, 5000); }; void go(); return () => { gone = true; window.clearTimeout(timer); }; }, [ready]);
  if (!ready) return null;
  const val = (r: Row) => (what === "cpu" ? r.cpuPercent : what === "gpu" ? r.gpuPercent : what === "ram" ? r.ramMb : r.netBps) ?? 0, rows = d ? (d[what] ?? null) : [], max = Math.max(what === "cpu" || what === "gpu" ? 5 : 1, ...(rows ?? []).map(val));
  const show = (r: Row) => (what === "ram" ? memText(val(r)) : what === "net" ? `≈ ${bytes(val(r))}/s` : `${val(r).toLocaleString(undefined, { maximumFractionDigits: 1 })} %`);
  return (
    <Card title={t("Was am meisten verbraucht")} icon={<Activity size={18} />}>
      <div className="stack-sm">
        <Segmented value={what} onChange={(v) => setWhat(v as What)} label={t("Sortieren nach")} options={[{ value: "cpu", label: "CPU" }, { value: "gpu", label: "GPU" }, { value: "ram", label: "RAM" }, { value: "net", label: t("Internet") }]} />
        {err ? <p className="muted small" role="alert">{err}</p> : !d ? <div className="skeleton" style={{ height: 180 }} /> : rows === null ? <p className="muted small">{t("Das verrät Windows auf diesem PC nicht.")}</p> : rows.length === 0 ? <p className="muted small">{what === "net" ? t("Gerade überträgt kein Programm nennenswert Daten.") : t("Gerade nichts Auffälliges.")}</p>
          : <div className="use-list">{rows.map((r) => <div key={r.name} className="use-row"><div><b>{r.name}</b> <KindBadge kind={r.kind} role={r.role} />{r.role && <small>{r.role}</small>}</div><span className="use-bar" aria-hidden><i style={{ width: `${Math.min(100, (val(r) / max) * 100)}%` }} /></span><output>{show(r)}</output></div>)}</div>}
        {what === "net" && !!rows?.length && <p className="tiny muted" style={{ margin: 0 }}>{t("Geschätzt: Den genauen Wert je Programm gibt Windows nur mit Administratorrechten heraus.")}</p>}
      </div>
    </Card>
  );
}
