// Shared pieces of the mini games: stored settings, segmented controls, score chips and the online room panel.
import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Copy, DoorOpen, Globe2, Handshake, HeartCrack, LogOut, Share2, Sparkles, Trophy, Users, Wifi, WifiOff } from "lucide-react";
import { readJson, writeJson } from "../../lib/rpc";
import { t } from "../../lib/i18n";
import { toast } from "../../lib/hooks";
import { Button } from "../../components/ui";
import { confetti, sfx } from "./fx";
import { inviteLink, newRoomCode, normalizeRoom, roomsAvailable, playerName, setPlayerName, type Room } from "../../lib/play-online";

export function useStored<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => readJson<T>(key) ?? initial);
  // Something else changed this setting (a friend's invite switches the game to online play): follow it.
  useEffect(() => {
    const on = (e: Event) => { if ((e as CustomEvent<string>).detail === key) setV(readJson<T>(key) ?? initial); };
    window.addEventListener("pgl-store", on);
    return () => window.removeEventListener("pgl-store", on);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (n: T | ((p: T) => T)) => setV((p) => { const next = typeof n === "function" ? (n as (p: T) => T)(p) : n; writeJson(key, next); return next; });
  return [v, set];
}

export function Seg<T extends string>({ value, options, onChange, label, disabled, small }: { value: T; options: { id: T; label: string; icon?: ReactNode }[]; onChange: (v: T) => void; label: string; disabled?: boolean; small?: boolean }) {
  return (
    <div className={`app-seg ${small ? "sm" : ""}`} role="group" aria-label={label}>
      {options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} disabled={disabled} onClick={() => onChange(o.id)}>{o.icon}{o.label}</button>)}
    </div>
  );
}

export function Stat({ label, value, accent }: { label: string; value: ReactNode; accent?: boolean }) {
  return <div className={`mg-stat ${accent ? "accent" : ""}`}><small>{label}</small><b>{value}</b></div>;
}

/** Create or join a room. Shows the code big, a link to share and who is in. */
export function OnlinePanel({ path, room, join, leave, need = 2, children }: { path: string; room: Room; join: (code: string, name: string) => void; leave: () => void; need?: number; children?: ReactNode }) {
  const [params, setParams] = useSearchParams();
  const [name, setName] = useState(playerName());
  const [code, setCode] = useState("");
  const available = roomsAvailable();
  // An invite link (#/tictactoe?room=ABC123) fills in the code.
  useEffect(() => { const r = normalizeRoom(params.get("room") ?? ""); if (r.length === 6) setCode(r); }, [params]);
  const go = (c: string) => { setPlayerName(name); join(c, name.trim() || t("Gast")); if (params.get("room")) { params.delete("room"); params.delete("auto"); setParams(params, { replace: true }); } };
  // A friend's invite (#/tictactoe?room=ABC123&auto=1) joins the room right away.
  useEffect(() => {
    const r = normalizeRoom(params.get("room") ?? "");
    if (params.get("auto") === "1" && r.length === 6 && available && (room.status === "off" || (room.status === "closed" && !room.code))) go(r);
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const copy = async (text: string, what: string) => { try { await navigator.clipboard.writeText(text); toast(what, "success"); } catch { toast(text, "info"); } };
  // On phones the system share sheet (WhatsApp, Messages, …) is the natural way to invite someone.
  const canShare = typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;
  const share = async (url: string) => {
    try { await navigator.share({ title: t("Spiel mit mir!"), text: t("Komm in meinen Raum: {c}").replace("{c}", room.code), url }); }
    catch (e) { if ((e as Error)?.name !== "AbortError") void copy(url, t("Einladungslink kopiert")); }
  };

  if (!available) return <div className="mg-online off"><WifiOff size={18} />{t("Online-Spielen braucht die Nexus-Cloud – in dieser Version ist sie nicht eingerichtet.")}</div>;
  if (room.status === "off" || (room.status === "closed" && !room.code)) return (
    <div className="mg-online">
      {room.error && <p className="mg-online-err">{t(room.error)}</p>}
      <label className="mg-field"><span>{t("Dein Name")}</span><input className="input" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder={t("z. B. Nils")} /></label>
      <div className="mg-online-row">
        <Button variant="primary" icon={<Globe2 size={17} />} onClick={() => go(newRoomCode())}>{t("Raum erstellen")}</Button>
        <span className="muted tiny">{t("oder")}</span>
        <input className="input mg-code-in" value={code} onChange={(e) => setCode(normalizeRoom(e.target.value))} placeholder="ABC123" aria-label={t("Raumcode")} onKeyDown={(e) => e.key === "Enter" && code.length === 6 && go(code)} />
        <Button icon={<DoorOpen size={17} />} disabled={code.length !== 6} onClick={() => go(code)}>{t("Beitreten")}</Button>
      </div>
      <p className="tiny muted" style={{ margin: 0 }}>{t("Der Raum läuft über die Nexus-Cloud und leitet nur die Spielzüge weiter – nichts wird gespeichert. Schnelle Spiele verbinden eure Geräte wenn möglich direkt miteinander. Wer den Code kennt, kann beitreten.")}</p>
    </div>
  );
  const waiting = room.status === "open" && room.peers.length < need;
  const slim = room.status === "open" && !waiting; // everybody is here: one narrow line, the screen belongs to the game
  return (
    <div className={`mg-online live ${room.status} ${slim ? "slim" : ""}`}>
      <div className="mg-room">
        <div>
          <small>{t("Raumcode")}</small>
          <button type="button" className="mg-room-code" onClick={() => void copy(room.code, t("Code kopiert"))} title={t("Code kopieren")}>{room.code}<Copy size={16} /></button>
        </div>
        <div className="mg-online-row">
          {canShare
            ? <Button size="sm" variant="primary" icon={<Share2 size={15} />} onClick={() => void share(inviteLink(path, room.code))}><span>{t("Einladen")}</span></Button>
            : <Button size="sm" icon={<Copy size={15} />} onClick={() => void copy(inviteLink(path, room.code), t("Einladungslink kopiert"))}><span>{t("Link kopieren")}</span></Button>}
          {room.status === "closed" && <Button size="sm" variant="primary" icon={<Wifi size={15} />} onClick={() => go(room.code)}>{t("Neu verbinden")}</Button>}
          <Button size="sm" variant="ghost" icon={<LogOut size={15} />} onClick={leave}><span>{t("Verlassen")}</span></Button>
        </div>
      </div>
      <div className="mg-peers"><Users size={16} />
        {room.status === "connecting" ? <span className="muted">{room.seat >= 0 ? t("Verbindung wird wiederhergestellt …") : t("Verbinde …")}</span> : room.peers.map((p) => <span key={p.seat} className={`mg-peer ${p.seat === room.seat ? "me" : ""}`}>{p.name}{p.seat === room.seat ? ` (${t("du")})` : ""}</span>)}
      </div>
      {room.error && <p className="mg-online-err">{t(room.error)}</p>}
      {waiting && <p className="mg-wait"><span className="mg-dot" />{t("Warte auf Mitspieler – schick ihnen den Code oder den Link.")}</p>}
      {children}
    </div>
  );
}

/** Over the field while the other side is gone for a moment – the game stands still and goes on by itself. */
export function NetWait({ room, name }: { room: Room; name?: string }) {
  const other = name ?? room.peers.find((p) => p.seat !== room.seat)?.name ?? t("deinen Freund");
  return <div className="net-wait" role="status"><span className="mg-dot" /><b>{room.status === "open" ? t("Warte auf {n} …", { n: other }) : room.status === "connecting" ? t("Verbindung wird wiederhergestellt …") : t("Verbindung getrennt.")}</b><small>{t("Das Spiel geht von selbst weiter.")}</small></div>;
}

/** A short vibration on phones that support it (Android; iPhones ignore it). */
export const buzz = (pattern: number | number[]) => { try { navigator.vibrate?.(pattern); } catch { /* not allowed */ } };

export function Result({ kind, title, text, action, silent }: { kind: "win" | "lose" | "draw" | "info"; title: string; text?: ReactNode; action?: ReactNode; silent?: boolean }) {
  useEffect(() => {
    if (silent) return;
    buzz(kind === "win" ? [30, 60, 30, 60, 60] : kind === "lose" ? 160 : 40);
    if (kind === "win") { sfx("win"); confetti(); } else if (kind === "lose") sfx("lose"); else if (kind === "draw") sfx("draw");
  }, [kind, silent]);
  const Icon = kind === "win" ? Trophy : kind === "lose" ? HeartCrack : kind === "draw" ? Handshake : Sparkles;
  // 3.205: every end screen gets a glowing badge, a bigger title and a springy entrance instead of a plain box
  return <div className={`mg-result ${kind}`} role="status"><i className="mg-result-ic" aria-hidden><Icon size={26} strokeWidth={2.2} /></i><b>{title}</b>{text && <span>{text}</span>}{action}</div>;
}

/** Where overlays that are portalled out of the page go: the fullscreen game stage while one is open, else <body>. */
export const portalRoot = (): HTMLElement => (document.fullscreenElement as HTMLElement | null) ?? ((document as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement as HTMLElement | null) ?? document.body;
