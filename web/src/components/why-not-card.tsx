// Live answer to "Warum verbindet es nicht?" on the connection page (lib/why-not.ts). Looks again every few seconds while it is open.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2, Stethoscope, X } from "lucide-react";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { useConn } from "../lib/hooks";
import { useAccountDevices } from "../lib/account-devices";
import { cloudHealth } from "../lib/cloud-account";
import { session } from "../lib/design-account";
import { useLanState } from "../lib/lan-link";
import { whyNot } from "../lib/why-not";
import { Button, Card } from "./ui";
import { ReportButton } from "./report-button";

export default function WhyNotCard() {
  const conn = useConn(), lan = useLanState(), nav = useNavigate(), acct = session(), { list, error } = useAccountDevices();
  const [cloud, setCloud] = useState<boolean | undefined>(undefined), [, tick] = useState(0);
  useEffect(() => {
    let on = true;
    const look = () => { if (document.visibilityState === "visible") void cloudHealth().then((h) => { if (on) { setCloud(h.ok); tick((n) => n + 1); } }); };
    look(); const i = window.setInterval(look, 15_000); return () => { on = false; window.clearInterval(i); };
  }, []);
  const pcs = list?.filter((d) => d.pc && !d.me) ?? [], pc = pcs[0];
  const steps = whyNot({ net: navigator.onLine !== false, cloud, user: acct?.user ?? null, pc: !acct?.cloud || (!list && !error) ? undefined : pc ? { name: pc.name, seen: Date.now() - pc.seen } : list ? null : undefined, phase: conn.phase, cloudLink: conn.cloudLink, auth: conn.auth, lan, wifi: true });
  const bad = steps.find((x) => x.state === "bad"), done = steps.every((x) => x.state === "ok");
  const FIX = { login: [t("Anmelden"), () => nav("/profile")], wake: [t("PC einschalten"), () => nav("/wake")], pair: [t("Neu koppeln"), () => nav("/pair")], retry: [t("Nochmal versuchen"), () => client.reconnectNow()] } as const;
  return (
    <Card title={t("Warum verbindet es nicht?")} icon={<Stethoscope size={18} />}>
      <p className="why-head" role="status">{done ? t("Alles in Ordnung, der PC ist verbunden.") : bad ? bad.text : t("Kein Fehler gefunden. Die Verbindung wird gerade aufgebaut.")}</p>
      {bad?.fix && <Button variant="primary" onClick={FIX[bad.fix][1]}>{FIX[bad.fix][0]}</Button>}
      <ul className="why">{steps.map((x) => <li key={x.id} className={x.state}><span aria-hidden>{x.state === "ok" ? <Check size={15} /> : x.state === "bad" ? <X size={15} /> : <Loader2 size={15} />}</span><b>{x.label}</b>{x !== bad && <small>{x.text}</small>}</li>)}</ul>
      <ReportButton steps={steps} />
    </Card>
  );
}
