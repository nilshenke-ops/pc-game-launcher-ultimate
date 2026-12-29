// "Ist der PC bereit zum Wecken?": what the PC found out about itself the last time it was on, in one line – or what is missing, with the repair button.
import { useState } from "react";
import { Check, CircleAlert, Wand2 } from "lucide-react";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { toast, useConn, useRpc } from "../lib/hooks";
import { Button, Card } from "./ui";

interface WolInfo { suggestedMac?: string | null; windows: boolean; checks: { id: string; ok: boolean | null; text: string; hint?: string | null }[] }
const FIXABLE = ["magic", "armed", "faststartup", "hibernate"];
/** Not a reason for "does not start": then the PC is on, only the connection comes later. */
const LATER = ["autostart", "signin"];
export default function WakeReady({ failed }: { /** the PC did not come after the last signal */ failed: boolean }) {
  const q = useRpc<WolInfo>("wol.info", {}, []), conn = useConn(), on = conn.phase === "online" && conn.auth === "ok", [fresh, setFresh] = useState<WolInfo | null>(null), [busy, setBusy] = useState(false), info = fresh ?? q.data;
  if (!info?.windows) return null;
  const bad = info.checks.filter((c) => c.ok === false), stop = bad.filter((c) => !LATER.includes(c.id)), fix = bad.some((c) => FIXABLE.includes(c.id));
  const look = async () => { const x = await client.call<WolInfo>("wol.info", { fresh: true }); setFresh(x); return x; };
  const repair = async () => { setBusy(true); try { await client.call("wol.fix"); toast(t("Am PC fragt Windows jetzt nach: bitte mit „Ja“ bestätigen."), "info"); for (let i = 0; i < 9; i++) { await new Promise((r) => setTimeout(r, 8000)); try { if (!(await look()).checks.some((c) => c.ok === false && FIXABLE.includes(c.id))) break; } catch { /* the network card restarts for a moment */ } } } catch (e) { toast((e as Error).message, "error"); } setBusy(false); };
  return (
    <Card title={stop.length ? t("Das hindert den PC am Starten") : t("Bereit zum Wecken")} icon={stop.length ? <CircleAlert size={18} /> : <Check size={18} />}>
      <div className="stack-sm">
        {bad.length === 0 ? <p className="small muted" style={{ margin: 0 }}>{failed ? t("In Windows ist alles richtig eingestellt. Bleibt der PC trotzdem aus, fehlt meist der Schalter „Wake on LAN“ im BIOS, das Netzteil oder das LAN-Kabel.") : t("LAN-Kabel und Windows sind richtig eingestellt.")}</p>
          : <ul className="ready-list">{[...stop, ...bad.filter((c) => LATER.includes(c.id))].map((c) => <li key={c.id}><b>{c.text}</b>{c.hint && <small>{c.hint}</small>}</li>)}</ul>}
        {fix && (on ? <Button variant="primary" icon={<Wand2 size={16} />} busy={busy} onClick={() => void repair()}>{t("Windows einstellen")}</Button> : <p className="small muted" style={{ margin: 0 }}>{t("Ist der PC an und verbunden, stellt ein Knopf hier alles richtig ein.")}</p>)}
      </div>
    </Card>
  );
}
