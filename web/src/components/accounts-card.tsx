// "Meine Konten" for JARVIS: names of GitHub / Chess.com / Lichess / Discord (public data) and an optional GitHub token (private data).
import { useState } from "react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Button } from "./ui";
import { readJson, writeJson } from "../lib/rpc";
import { hasGithubToken, removeGithubToken, saveGithubToken } from "../lib/jarvis-tokens";

const A = "pgl.jarvis.accounts";
const str = (k: string) => { const v = readJson<string>(k); return typeof v === "string" ? v : ""; };

export function AccountsCard() {
  const acc = readJson<{ github?: string; discord?: string }>(A) ?? {};
  const [gh, setGh] = useState(acc.github ?? ""), [dc, setDc] = useState(acc.discord ?? "");
  const [cc, setCc] = useState(str("pgl.mg.ch.ccAccount")), [li, setLi] = useState(str("pgl.mg.ch.liAccount"));
  const [token, setToken] = useState(""), [has, setHas] = useState(hasGithubToken());
  const save = () => {
    writeJson(A, { github: gh.trim() || undefined, discord: dc.trim().replace(/^.*\//, "") || undefined });
    writeJson("pgl.mg.ch.ccAccount", cc.trim()); writeJson("pgl.mg.ch.liAccount", li.trim());
    toast(t("Gespeichert – nur auf diesem Gerät."), "success");
  };
  const saveToken = async () => {
    try { await saveGithubToken(token); setToken(""); setHas(true); toast(t("Token verschlüsselt gespeichert."), "success"); }
    catch (e) { toast(e instanceof Error ? t(e.message) : t("Das hat nicht geklappt."), "warning"); }
  };
  return (
    <div className="stack">
      <p className="small muted">{t("JARVIS liest damit öffentliche Daten deiner Konten. Namen bleiben auf diesem Gerät.")}</p>
      <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
        <label className="grow">GitHub<input className="input" value={gh} maxLength={39} onChange={(e) => setGh(e.target.value)} placeholder="octocat" /></label>
        <label className="grow">Chess.com<input className="input" value={cc} maxLength={25} onChange={(e) => setCc(e.target.value)} /></label>
        <label className="grow">Lichess<input className="input" value={li} maxLength={30} onChange={(e) => setLi(e.target.value)} /></label>
        <label className="grow">Discord<input className="input" value={dc} maxLength={80} onChange={(e) => setDc(e.target.value)} placeholder="discord.gg/…" /></label>
      </div>
      <div><Button variant="primary" onClick={save}>{t("Speichern")}</Button></div>
      <h3 className="small" style={{ margin: "8px 0 0" }}>{t("GitHub-Token (optional, für private Repos)")}</h3>
      <p className="tiny muted">{t("Nur Lese-Rechte vergeben. Das Token wird mit dem Schlüssel dieses Geräts verschlüsselt, nie angezeigt und nur an GitHub gesendet.")}</p>
      {has ? <div className="row"><span className="small">{t("Token gespeichert")}</span><Button variant="danger" size="sm" onClick={() => { removeGithubToken(); setHas(false); }}>{t("Entfernen")}</Button></div>
        : <div className="row"><input className="input grow" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} placeholder="ghp_…" /><Button onClick={() => void saveToken()} disabled={!token.trim()}>{t("Token speichern")}</Button></div>}
    </div>
  );
}
