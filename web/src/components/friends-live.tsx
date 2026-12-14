// Friends live UI (3.103): own friend code, add friends, who is online and what they play, invite to chess, watch live,
// and the invite card that pops up anywhere in the app.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy, Eye, Share2, Swords, Trash2, UserPlus, Users, X } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { onlineAvailable, playerName, setPlayerName } from "../lib/play-online";
import {
  addFriend, dismissInvite, friendLink, friends, inviteToChess, myCode, onInviteDeclined, removeFriend, requestChessJoin, setVisible,
  startFriendsLive, useFriendsLive, visible,
} from "../lib/friends-live";
import { Button } from "./ui";

async function copy(text: string, what: string) { try { await navigator.clipboard.writeText(text); toast(what, "success"); } catch { toast(text, "info"); } }

/** The friends list with live status. `compact` = the box on the chess page. */
export function FriendsLivePanel({ compact = false }: { compact?: boolean }) {
  const live = useFriendsLive();
  const nav = useNavigate();
  const [input, setInput] = useState(""), [name, setName] = useState(playerName());
  const list = friends();
  const code = myCode();
  if (!onlineAvailable()) return <p className="muted tiny">{t("Freunde online braucht die Nexus-Cloud – in dieser Version ist sie nicht eingerichtet.")}</p>;
  const add = () => { const err = addFriend(input); if (err) toast(t(err), "error"); else { setInput(""); toast(t("Freund hinzugefügt"), "success"); } };
  const invite = (c: string, n: string) => {
    const room = inviteToChess(c);
    if (!room) { toast(t("{n} ist gerade nicht online.").replace("{n}", n), "warning"); return; }
    toast(t("Einladung an {n} geschickt – warte im Raum auf die Antwort.").replace("{n}", n), "success");
    requestChessJoin(room, nav);
  };
  const share = async () => {
    const url = friendLink(code, playerName());
    try { if (navigator.share && window.matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: t("Füg mich als Freund hinzu"), url }); return; } } catch { /* cancelled */ }
    void copy(url, t("Freundes-Link kopiert"));
  };
  const online = list.filter((f) => live.status[f.code]?.online).length;
  return (
    <div className={`fl ${compact ? "compact" : ""}`}>
      <div className="fl-me">
        <div>
          <small>{t("Dein Freundescode")}</small>
          <button type="button" className="fl-code" onClick={() => void copy(code, t("Code kopiert"))} title={t("Code kopieren")}>{code}<Copy size={15} /></button>
        </div>
        <Button size="sm" variant="primary" icon={<Share2 size={15} />} onClick={() => void share()}>{t("Link teilen")}</Button>
        {!compact && <label className="fl-name"><span>{t("Dein Name")}</span><input className="input" value={name} maxLength={24} placeholder={t("z. B. Nils")} onChange={(e) => setName(e.target.value)} onBlur={() => { setPlayerName(name); startFriendsLive(); }} /></label>}
        {!compact && <label className="fl-vis"><input type="checkbox" checked={visible()} onChange={(e) => setVisible(e.target.checked)} /> {t("Online sichtbar")}</label>}
      </div>
      <div className="fl-add">
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("Freundescode oder Link")} aria-label={t("Freundescode oder Link")} onKeyDown={(e) => e.key === "Enter" && input.trim() && add()} />
        <Button size="sm" icon={<UserPlus size={15} />} disabled={!input.trim()} onClick={add}>{t("Hinzufügen")}</Button>
      </div>
      {list.length === 0 ? <p className="muted tiny">{t("Noch keine Freunde. Schick deinen Code oder Link – wer ihn eingibt, sieht dich, und du trägst seinen Code hier ein.")}</p> : (
        <>
          <p className="fl-count muted tiny"><Users size={13} /> {t("{n} von {m} online").replace("{n}", String(online)).replace("{m}", String(list.length))}</p>
          <ul className="fl-list">
            {list.map((f) => {
              const st = live.status[f.code], on = !!st?.online, act = on ? st?.act : null;
              const nm = st?.name && st.name !== "Gast" ? st.name : f.name;
              return (
                <li key={f.code} className={on ? "on" : ""}>
                  <span className="fl-dot" aria-hidden />
                  <div className="grow">
                    <b>{nm}</b>
                    <small className="muted">{!on ? t("Offline") : act ? (act.players >= 2 ? t("Spielt Schach: {w} – {b} · Zug {n}").replace("{w}", act.white ?? "?").replace("{b}", act.black ?? "?").replace("{n}", String(Math.ceil((act.moves ?? 0) / 2))) : t("Wartet in einem Schachraum")) : t("Online")}</small>
                  </div>
                  {act && act.players >= 2 && <Button size="sm" variant="primary" icon={<Eye size={15} />} onClick={() => requestChessJoin(act.room, nav)}>{t("Zuschauen")}</Button>}
                  {on && !act && <Button size="sm" icon={<Swords size={15} />} onClick={() => invite(f.code, nm)}>{t("Zu Schach einladen")}</Button>}
                  {!compact && <Button size="sm" variant="ghost" icon={<Trash2 size={15} />} aria-label={t("Entfernen")} onClick={() => removeFriend(f.code)} />}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!compact && <p className="muted tiny">{t("Der Status läuft über die Nexus-Cloud, die nur weiterleitet und nichts speichert. Wer deinen Code kennt, sieht, ob du online bist und was du spielst – „Online sichtbar“ schaltet das ab.")}</p>}
    </div>
  );
}

/** Starts the live connections and shows incoming invites anywhere in the app. */
export function FriendInvites() {
  const live = useFriendsLive();
  const nav = useNavigate();
  useEffect(() => {
    startFriendsLive();
    onInviteDeclined((n) => toast(t("{n} hat die Einladung abgelehnt.").replace("{n}", n), "info"));
  }, []);
  if (!live.invites.length) return null;
  return (
    <div className="fl-invites" aria-live="assertive">
      {live.invites.map((inv) => (
        <div key={inv.id} className="fl-invite" role="alertdialog" aria-label={t("Einladung")}>
          <Swords size={20} />
          <div className="grow"><b>{t("{n} lädt dich zu Schach ein").replace("{n}", inv.from)}</b><small className="muted">{t("Raum {c}").replace("{c}", inv.room)}</small></div>
          <Button size="sm" variant="primary" icon={<Check size={15} />} onClick={() => { dismissInvite(inv.id); requestChessJoin(inv.room, nav); }}>{t("Annehmen")}</Button>
          <Button size="sm" variant="ghost" icon={<X size={15} />} onClick={() => dismissInvite(inv.id, true)}>{t("Ablehnen")}</Button>
        </div>
      ))}
    </div>
  );
}
