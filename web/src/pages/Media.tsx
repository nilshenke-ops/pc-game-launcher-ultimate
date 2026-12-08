// "Medien" tab of the tools page (3.75): Spotify, YouTube and Twitch played inside the page via the services' own embed players.
// Nothing is loaded from these services until a person picks an entry; links are checked against fixed hosts (embed-logic.ts).
import { useState } from "react";
import { ExternalLink, Music, Plus, Trash2, Tv, PlayCircle } from "lucide-react";
import { readJson, writeJson } from "../lib/rpc";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Button, Card, Empty } from "../components/ui";
import { embedUrl, parseEmbed, twitchChatUrl, type EmbedRef, type Service } from "../lib/embed-logic";

interface Saved { ref: EmbedRef; name: string }
const SERVICES: { id: Service; label: string; icon: typeof Music; hint: string; ph: string; height: (r: EmbedRef) => number }[] = [
  { id: "spotify", label: "Spotify", icon: Music, hint: "Füge den Link einer Playlist, eines Albums, Titels, Künstlers oder Podcasts ein (in Spotify: Teilen → Link kopieren).", ph: "https://open.spotify.com/playlist/…", height: (r) => (r.kind === "track" || r.kind === "episode" ? 152 : 380) },
  { id: "youtube", label: "YouTube", icon: PlayCircle, hint: "Füge einen Video- oder Playlist-Link ein.", ph: "https://www.youtube.com/watch?v=…", height: () => 400 },
  { id: "twitch", label: "Twitch", icon: Tv, hint: "Gib einen Kanalnamen oder Kanal-Link ein – Stream und Chat erscheinen hier.", ph: "kanalname", height: () => 420 },
];
const QUICK: { name: string; url: string }[] = [
  { name: "WhatsApp Web", url: "https://web.whatsapp.com/" }, { name: "Instagram Nachrichten", url: "https://www.instagram.com/direct/inbox/" },
  { name: "Discord", url: "https://discord.com/app" }, { name: "Spotify", url: "https://open.spotify.com/" }, { name: "YouTube", url: "https://www.youtube.com/" }, { name: "Twitch", url: "https://www.twitch.tv/" },
];

export default function Media() {
  const [svc, setSvc] = useState<Service>(() => { const v = readJson<string>("pgl.media.svc"); return v === "youtube" || v === "twitch" ? v : "spotify"; });
  const [all, setAll] = useState<Record<Service, Saved[]>>(() => ({ spotify: readJson<Saved[]>("pgl.media.spotify") ?? [], youtube: readJson<Saved[]>("pgl.media.youtube") ?? [], twitch: readJson<Saved[]>("pgl.media.twitch") ?? [] }));
  const [cur, setCur] = useState<Saved | null>(null);
  const [text, setText] = useState(""), [name, setName] = useState("");
  const def = SERVICES.find((s) => s.id === svc)!;
  const list = all[svc];
  const save = (next: Saved[]) => { setAll((p) => ({ ...p, [svc]: next })); writeJson(`pgl.media.${svc}`, next); };
  const parent = location.hostname || "localhost";
  const open = (e?: boolean) => {
    const ref = parseEmbed(svc, text);
    if (!ref) { toast(svc === "twitch" ? t("Das ist kein Twitch-Kanal.") : t("Dieser Link passt nicht zu {s}.", { s: def.label }), "error"); return; }
    const item: Saved = { ref, name: (name.trim() || `${def.label} ${ref.kind === "channel" ? ref.id : ref.kind}`).slice(0, 60) };
    setCur(item);
    if (e) { save([item, ...list.filter((x) => !(x.ref.id === ref.id && x.ref.kind === ref.kind))].slice(0, 30)); setName(""); }
    setText("");
  };
  return (
    <div className="stack">
      <Card title={t("Musik & Videos")}>
        <div className="chips" role="tablist" aria-label={t("Dienst")}>
          {SERVICES.map((s) => <button key={s.id} role="tab" aria-selected={svc === s.id} className={`chip ${svc === s.id ? "on" : ""}`} onClick={() => { setSvc(s.id); setCur(null); writeJson("pgl.media.svc", s.id); }}><s.icon size={14} style={{ marginRight: 6, verticalAlign: "-2px" }} />{s.label}</button>)}
        </div>
        <p className="tiny muted">{t(def.hint)}</p>
        <form className="row" style={{ gap: 8, flexWrap: "wrap" }} onSubmit={(e) => { e.preventDefault(); open(false); }}>
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={def.ph} aria-label={t("Link")} style={{ flex: 1, minWidth: 220 }} inputMode="url" />
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Name (zum Merken)")} aria-label={t("Name")} style={{ width: 170 }} />
          <Button type="submit" variant="primary">{t("Abspielen")}</Button>
          <Button type="button" icon={<Plus size={14} />} onClick={() => open(true)}>{t("Merken & abspielen")}</Button>
        </form>
        {list.length > 0 && (
          <ul className="tools-list" style={{ marginTop: 12 }}>
            {list.map((s) => (
              <li key={`${s.ref.kind}${s.ref.id}`} className="row between tools-todo">
                <button className="btn ghost" onClick={() => setCur(s)} style={{ textAlign: "left", flex: 1 }}>{s.name}</button>
                <button className="btn ghost" aria-label={t("Entfernen")} onClick={() => { save(list.filter((x) => x !== s)); if (cur === s) setCur(null); }}><Trash2 size={14} /></button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {cur && cur.ref.service === svc ? (
        <Card title={cur.name}>
          <iframe key={`${cur.ref.kind}${cur.ref.id}`} title={cur.name} src={embedUrl(cur.ref, parent)} width="100%" height={def.height(cur.ref)} style={{ border: 0, borderRadius: 12, aspectRatio: svc === "youtube" ? "16 / 9" : undefined, height: svc === "youtube" ? "auto" : def.height(cur.ref) }}
            sandbox="allow-scripts allow-same-origin allow-popups allow-presentation allow-forms" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
          {svc === "twitch" && <iframe title={t("Twitch-Chat")} src={twitchChatUrl(cur.ref.id, parent)} width="100%" height={420} style={{ border: 0, borderRadius: 12, marginTop: 10 }} sandbox="allow-scripts allow-same-origin allow-popups allow-forms" referrerPolicy="strict-origin-when-cross-origin" />}
          <p className="tiny muted" style={{ marginBottom: 0 }}>{svc === "spotify" ? t("Ganze Titel spielt der Spotify-Player nur, wenn du in diesem Browser bei Spotify angemeldet bist – sonst sind es Ausschnitte. Die Anmeldung läuft direkt bei Spotify, diese App sieht sie nicht.") : svc === "twitch" ? t("Der Twitch-Player braucht eine normale Adresse (Domain oder localhost); über eine reine IP-Adresse kann Twitch ihn ablehnen.") : t("Das Video kommt direkt von YouTube (ohne Cookie-Modus).")}</p>
        </Card>
      ) : <Empty icon={<def.icon size={22} />} title={t("Nichts ausgewählt")} text={t("Füge oben einen Link ein oder wähle einen gemerkten Eintrag.")} />}
      <Card title={t("Chats & andere Dienste")}>
        <p className="tiny muted" style={{ marginTop: 0 }}>{t("WhatsApp- und Instagram-Chats lassen sich nicht in diese Seite einbauen: Meta bietet keinen Zugriff auf private Chats an und erlaubt kein Einbetten. Inoffizielle Wege würden dein Konto gefährden und deine Nachrichten durch fremde Hände leiten – das baue ich bewusst nicht. Diese Knöpfe öffnen den Dienst in einem neuen Tab.")}</p>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          {QUICK.map((q) => <a key={q.url} className="btn" href={q.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} style={{ marginRight: 6 }} />{q.name}</a>)}
        </div>
      </Card>
    </div>
  );
}
