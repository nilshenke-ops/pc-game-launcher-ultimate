// Friends live UI (3.103): own friend code, add friends, who is online and what they play, invite to chess, watch live,
// and the invite card that pops up anywhere in the app.
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Ban, Check, Clock, Copy, Eye, Gamepad2, MessageCircle, Mic, MicOff, Phone, PhoneOff, Send, Share2, Trash2, UserPlus, Users, X } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { onlineAvailable, playerName, setPlayerName } from "../lib/play-online";
import {
  addFriend, blockCode, callFriend, chatHistory, dismissInvite, friendLink, friendName, friends, inviteToGame, myCode, onChatMessage, onInviteDeclined,
  removeFriend, requestChessJoin, requestGameJoin, sendChat, setChatOpen, setVisible, startFriendsLive, strangers, unreadOf, useFriendsLive, visible,
} from "../lib/friends-live";
import { INVITE_GAMES, gameLabel } from "../lib/friend-games";
import { acceptCall, callSupported, declineCall, fmtDuration, hangUp, onCallNotice, toggleMute, useCall } from "../lib/friend-call";
import { GAMES, type GameId } from "../lib/games-meta";
import { Button } from "./ui";
import { addFromLichess, myLichess, siteSignedIn } from "../lib/friends-live";
import { lichess, lichessAuth, lichessCanFollow, lichessLogin, LichessError } from "../lib/lichess-play";
import { readJson, writeJson } from "../lib/rpc";

/** Lichess friends ⇄ friends on this site: friends from Lichess who are on this site are added automatically; names can be followed on Lichess from here. */
function LichessFriends() {
  const [, bump] = useState(0);
  const [name, setName] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const auth = lichessAuth(), can = lichessCanFollow(), signed = siteSignedIn();
  const nav = useNavigate();
  const err = (e: unknown) => (e instanceof LichessError && (e.status === 401 || e.status === 403) ? t("Bitte bei Lichess neu anmelden – die Berechtigung für Freunde fehlt noch.") : e instanceof Error ? e.message : t("Das hat nicht geklappt."));
  const sync = async () => {
    if (busy || !siteSignedIn()) return; setBusy(true); setMsg("");
    try {
      if (auth && !myLichess()) writeJson("pgl.mg.ch.liAccount", auth.user);
      const names = await lichess.following();
      let added = 0, checked = 0;
      for (let i = 0; i < names.length; i += 5) {
        const res = await Promise.all(names.slice(i, i + 5).map((n) => addFromLichess(n)));
        checked += res.length; added += res.filter((r) => r === "added").length;
        setMsg(t("Prüfe {a} von {b} Lichess-Freunden …").replace("{a}", String(checked)).replace("{b}", String(names.length)));
      }
      setMsg(added ? t("{n} Lichess-Freunde sind auch hier und wurden hinzugefügt.").replace("{n}", String(added)) : t("{n} Lichess-Freunde geprüft – niemand Neues ist hier angemeldet.").replace("{n}", String(names.length)));
      bump((x) => x + 1);
    } catch (e) { setMsg(err(e)); } finally { setBusy(false); }
  };
  useEffect(() => { if (signed && auth && can && !readJson<number>("pgl.fr.liSync")) { writeJson("pgl.fr.liSync", Date.now()); void sync(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const follow = async () => {
    const n = name.trim(); if (!n || !siteSignedIn()) return; setBusy(true); setMsg("");
    try {
      await lichess.follow(n);
      const r = await addFromLichess(n);
      setMsg(r === "absent" ? t("{n} steht jetzt auf Lichess in deiner Freundesliste. Hier ist die Person (noch) nicht angemeldet – schick ihr den Link zur Seite.").replace("{n}", n) : t("{n} ist jetzt auf Lichess und hier dein Freund.").replace("{n}", n));
      setName("");
    } catch (e) { setMsg(err(e)); } finally { setBusy(false); }
  };
  return (
    <div className="fl-li">
      <b>{t("Lichess-Freunde")}</b>
      {!signed ? (
        <>
          <p className="muted tiny">🔒 {t("Lichess-Freunde gibt es nur, wenn du auf dieser Website angemeldet bist. Melde dich an, dann kannst du dein Lichess-Konto verbinden und Freunde abgleichen.")}</p>
          <Button size="sm" variant="primary" onClick={() => nav("/profile")}>{t("Anmelden")}</Button>
        </>
      ) : !auth || !can ? (
        <>
          <p className="muted tiny">{t("Verbinde dein Lichess-Konto: Deine Lichess-Freunde, die auch hier ein Konto haben, werden automatisch als Freunde hinzugefügt – und umgekehrt kannst du von hier aus Leute auf Lichess als Freunde hinzufügen.")}</p>
          <Button size="sm" variant="primary" onClick={() => void lichessLogin("#/friends?tab=live")}>{auth ? t("Neu bei Lichess anmelden (Freunde)") : t("Mit Lichess verbinden")}</Button>
        </>
      ) : (
        <>
          <div className="fl-add">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Lichess-Name")} aria-label={t("Lichess-Name")} maxLength={30} onKeyDown={(e) => e.key === "Enter" && void follow()} />
            <Button size="sm" icon={<UserPlus size={15} />} disabled={!name.trim() || busy} onClick={() => void follow()}>{t("Auf Lichess hinzufügen")}</Button>
          </div>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => void sync()}>{t("Lichess-Freunde abgleichen")}</Button>
        </>
      )}
      {msg && <p className="tiny" role="status">{msg}</p>}
    </div>
  );
}

async function copy(text: string, what: string) { try { await navigator.clipboard.writeText(text); toast(what, "success"); } catch { toast(text, "info"); } }


/** Which game to invite a friend to (every game that has an online room). */
function GamePick({ onPick }: { onPick: (game: string) => void }) {
  return (
    <div className="fl-pick">
      <b>{t("Spiel auswählen")}</b>
      <div className="fl-games" role="group" aria-label={t("Spiel auswählen")}>
        {INVITE_GAMES.map((g) => { const m = GAMES[g.id as GameId], Icon = m.icon; return <button key={g.id} type="button" className="fl-game" style={{ ["--gc" as string]: m.color }} onClick={() => onPick(g.id)}><span className="fl-gi"><Icon size={18} /></span>{t(m.label)}</button>; })}
      </div>
    </div>
  );
}

/** One conversation: the messages kept on this device, and a box to write. */
function FriendChat({ code, name, online, onClose }: { code: string; name: string; online: boolean; onClose: () => void }) {
  useFriendsLive(); // re-render on every new message
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const msgs = chatHistory(code);
  useEffect(() => { setChatOpen(code); return () => setChatOpen(null); }, [code]);
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [msgs.length]);
  const send = () => { if (sendChat(code, text) !== "empty") setText(""); };
  return (
    <div className="fl-chat">
      <div className="fl-chat-head"><span className="fl-avatar sm" aria-hidden>{name.slice(0, 1).toUpperCase()}<i className={`fl-dot ${online ? "on" : ""}`} /></span><div className="grow"><b>{t("Chat mit {n}").replace("{n}", name)}</b><small className="muted">{online ? t("Online") : t("Offline")}</small></div><Button size="sm" variant="ghost" icon={<X size={15} />} aria-label={t("Schließen")} onClick={onClose} /></div>
      <div className="fl-chat-msgs" ref={box} role="log" aria-live="polite">
        {msgs.length === 0 && <p className="muted tiny">{t("Noch keine Nachrichten. Schreib los – der Chat läuft über die Nexus-Cloud, gespeichert wird nur auf euren Geräten.")}</p>}
        {msgs.map((m) => (
          <div key={m.id} className={`fl-msg ${m.mine ? "mine" : ""}`}>
            <span>{m.x}</span>
            <small>{new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{m.mine && m.st === "p" ? <> · <Clock size={11} aria-hidden /> {t("wartet")}</> : null}</small>
          </div>
        ))}
      </div>
      {!online && <p className="muted tiny">{t("{n} ist gerade offline – deine Nachricht wartet auf diesem Gerät und geht raus, sobald {n} online ist (die Seite muss dann offen sein).").replace(/\{n\}/g, name)}</p>}
      <div className="fl-add">
        <input className="input" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder={t("Nachricht schreiben …")} aria-label={t("Nachricht schreiben …")} onKeyDown={(e) => e.key === "Enter" && send()} />
        <Button size="sm" variant="primary" icon={<Send size={15} />} disabled={!text.trim()} onClick={send}>{t("Senden")}</Button>
      </div>
    </div>
  );
}

/** People who wrote to you but are not on your list: add them (and answer) or block them. */
function Strangers({ open, onOpen }: { open: string | null; onOpen: (code: string | null) => void }) {
  useFriendsLive();
  const list = strangers();
  if (!list.length) return null;
  return (
    <div className="fl-req">
      <b>{t("Nachrichten von Unbekannten")}</b>
      <ul className="fl-list">
        {list.map((s) => (
          <li key={s.code}>
            <MessageCircle size={16} aria-hidden />
            <div className="grow"><b>{s.name}{s.unread > 0 && <span className="fl-badge">{s.unread}</span>}</b><small className="muted">{s.last.slice(0, 60)}</small></div>
            <Button size="sm" variant="primary" icon={<UserPlus size={15} />} onClick={() => { addFriend(s.code, s.name); onOpen(s.code); }}>{t("Als Freund hinzufügen")}</Button>
            <Button size="sm" variant="ghost" icon={<Ban size={15} />} onClick={() => { blockCode(s.code); if (open === s.code) onOpen(null); }}>{t("Blockieren")}</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The friends list with live status. `compact` = the box on the chess page. */
export function FriendsLivePanel({ compact = false }: { compact?: boolean }) {
  const live = useFriendsLive();
  const call = useCall();
  const nav = useNavigate();
  const [input, setInput] = useState(""), [name, setName] = useState(playerName());
  const [params] = useSearchParams();
  const [chatWith, setChatWith] = useState<string | null>(params.get("chat")), [pick, setPick] = useState<string | null>(null);
  useEffect(() => { const c = params.get("chat"); if (c) setChatWith(c); }, [params]);
  const list = friends();
  const code = myCode();
  if (!onlineAvailable()) return <p className="muted tiny">{t("Freunde online braucht die Nexus-Cloud – in dieser Version ist sie nicht eingerichtet.")}</p>;
  const add = () => { const err = addFriend(input); if (err) toast(t(err), "error"); else { setInput(""); toast(t("Freund hinzugefügt"), "success"); } };
  const invite = (c: string, n: string, game: string) => {
    const room = inviteToGame(c, game);
    setPick(null);
    if (!room) { toast(t("{n} ist gerade nicht online.").replace("{n}", n), "warning"); return; }
    toast(t("Einladung zu {g} an {n} geschickt – warte im Raum auf die Antwort.").replace("{g}", t(gameLabel(game))).replace("{n}", n), "success");
    requestGameJoin(game, room, nav);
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
      <Strangers open={chatWith} onOpen={setChatWith} />
      {chatWith && !list.some((f) => f.code === chatWith) && <FriendChat code={chatWith} name={friendName(chatWith)} online={false} onClose={() => setChatWith(null)} />}
      {list.length === 0 ? <p className="muted tiny">{t("Noch keine Freunde. Schick deinen Code oder Link – wer ihn eingibt, sieht dich, und du trägst seinen Code hier ein.")}</p> : (
        <>
          <p className="fl-count muted tiny"><Users size={13} /> {t("{n} von {m} online").replace("{n}", String(online)).replace("{m}", String(list.length))}</p>
          <ul className="fl-list">
            {list.map((f) => {
              const st = live.status[f.code], on = !!st?.online, act = on ? st?.act : null;
              const nm = st?.name && st.name !== "Gast" ? st.name : f.name;
              return (
                <li key={f.code} className={on ? "on" : ""}>
                  <span className="fl-avatar" aria-hidden>{nm.slice(0, 1).toUpperCase()}<i className="fl-dot" /></span>
                  <div className="grow">
                    <b>{nm}</b>
                    <small className="muted">{!on ? t("Offline") : act ? (act.players >= 2 ? t("Spielt Schach: {w} – {b} · Zug {n}").replace("{w}", act.white ?? "?").replace("{b}", act.black ?? "?").replace("{n}", String(Math.ceil((act.moves ?? 0) / 2))) : t("Wartet in einem Schachraum")) : t("Online")}</small>
                  </div>
                  {act && act.players >= 2 && <Button size="sm" variant="primary" icon={<Eye size={15} />} onClick={() => requestChessJoin(act.room, nav)}>{t("Zuschauen")}</Button>}
                  {on && !act && <Button size="sm" icon={<Gamepad2 size={15} />} aria-expanded={pick === f.code} onClick={() => setPick(pick === f.code ? null : f.code)}>{t("Spiel einladen")}</Button>}
                  {on && callSupported() && <Button size="sm" variant="ghost" icon={<Phone size={15} />} aria-label={t("{n} anrufen").replace("{n}", nm)} title={t("Sprachanruf")} disabled={call.phase !== "idle"} onClick={() => { if (!callFriend(f.code)) toast(t("{n} ist gerade nicht online.").replace("{n}", nm), "warning"); }} />}
                  <Button size="sm" variant="ghost" icon={<MessageCircle size={15} />} aria-label={t("Chat mit {n}").replace("{n}", nm)} aria-expanded={chatWith === f.code} onClick={() => setChatWith(chatWith === f.code ? null : f.code)}>{t("Chat")}{unreadOf(f.code) > 0 && <span className="fl-badge">{unreadOf(f.code)}</span>}</Button>
                  {!compact && f.li && lichessCanFollow() && siteSignedIn() && <Button size="sm" variant="ghost" onClick={() => lichess.follow(f.li!).then(() => toast(t("Auf Lichess hinzugefügt"), "success"), (e) => toast(e instanceof Error ? e.message : t("Das hat nicht geklappt."), "error"))}>{t("Auf Lichess folgen")}</Button>}
                  {!compact && <Button size="sm" variant="ghost" icon={<Trash2 size={15} />} aria-label={t("Entfernen")} onClick={() => removeFriend(f.code)} />}
                  {pick === f.code && <GamePick onPick={(g) => invite(f.code, nm, g)} />}
                  {chatWith === f.code && <FriendChat code={f.code} name={nm} online={on} onClose={() => setChatWith(null)} />}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!compact && <LichessFriends />}
      {!compact && <p className="muted tiny">{t("Der Status läuft über die Nexus-Cloud, die nur weiterleitet und nichts speichert. Wer deinen Code kennt, sieht, ob du online bist und was du spielst – „Online sichtbar“ schaltet das ab.")}</p>}
    </div>
  );
}

/** The call card: ringing (answer / decline), calling, and the running call with mute and hang up. */
function CallCard() {
  const call = useCall();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (call.phase !== "live") return; const i = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(i); }, [call.phase]);
  useEffect(() => { onCallNotice((text) => toast(t(text).replace("{n}", call.name), "info")); }, [call.name]);
  if (call.phase === "idle") return null;
  const status = call.phase === "ringing" ? t("ruft dich an …") : call.phase === "calling" ? t("Es klingelt …") : call.phase === "connecting" ? t("Verbinde …") : fmtDuration(now - call.since);
  return (
    <div className={`fl-invite fl-call ${call.phase}`} role="alertdialog" aria-label={t("Sprachanruf")}>
      <span className="fl-avatar sm" aria-hidden>{call.name.slice(0, 1).toUpperCase()}</span>
      <div className="grow"><b>{call.name}</b><small className="muted">{status}</small></div>
      {call.phase === "ringing" ? (
        <>
          <Button size="sm" variant="primary" icon={<Phone size={15} />} onClick={() => void acceptCall()}>{t("Annehmen")}</Button>
          <Button size="sm" variant="ghost" icon={<PhoneOff size={15} />} onClick={declineCall}>{t("Ablehnen")}</Button>
        </>
      ) : (
        <>
          {call.phase === "live" && <Button size="sm" variant="ghost" icon={call.muted ? <MicOff size={15} /> : <Mic size={15} />} aria-pressed={call.muted} onClick={toggleMute}>{call.muted ? t("Stumm") : t("Mikrofon")}</Button>}
          <Button size="sm" variant="primary" className="fl-hang" icon={<PhoneOff size={15} />} onClick={hangUp}>{t("Auflegen")}</Button>
        </>
      )}
    </div>
  );
}

/** Starts the live connections and shows incoming invites anywhere in the app. */
export function FriendInvites() {
  const live = useFriendsLive();
  const nav = useNavigate();
  const [notes, setNotes] = useState<{ code: string; name: string; text: string }[]>([]);
  useEffect(() => {
    startFriendsLive();
    onInviteDeclined((n) => toast(t("{n} hat die Einladung abgelehnt.").replace("{n}", n), "info"));
    // a new chat message: one card per sender, the newest text wins
    onChatMessage((code, name, text) => setNotes((l) => [...l.filter((x) => x.code !== code), { code, name, text }].slice(-3)));
  }, []);
  const calling = useCall().phase !== "idle";
  if (!live.invites.length && !notes.length && !calling) return null;
  return (
    <div className="fl-invites" aria-live="assertive">
      <CallCard />
      {live.invites.map((inv) => (
        <div key={inv.id} className="fl-invite" role="alertdialog" aria-label={t("Einladung")}>
          <Gamepad2 size={20} />
          <div className="grow"><b>{t("{n} lädt dich zu {g} ein").replace("{n}", inv.from).replace("{g}", t(gameLabel(inv.game)))}</b><small className="muted">{t("Raum {c}").replace("{c}", inv.room)}</small></div>
          <Button size="sm" variant="primary" icon={<Check size={15} />} onClick={() => { dismissInvite(inv.id); requestGameJoin(inv.game, inv.room, nav); }}>{t("Annehmen")}</Button>
          <Button size="sm" variant="ghost" icon={<X size={15} />} onClick={() => dismissInvite(inv.id, true)}>{t("Ablehnen")}</Button>
        </div>
      ))}
      {notes.map((n) => (
        <div key={n.code} className="fl-invite" role="status">
          <MessageCircle size={20} />
          <div className="grow"><b>{n.name}</b><small className="muted">{n.text.length > 80 ? n.text.slice(0, 80) + "…" : n.text}</small></div>
          <Button size="sm" variant="primary" onClick={() => { setNotes((l) => l.filter((x) => x.code !== n.code)); nav(`/friends?tab=live&chat=${n.code}`); }}>{t("Antworten")}</Button>
          <Button size="sm" variant="ghost" icon={<X size={15} />} aria-label={t("Schließen")} onClick={() => setNotes((l) => l.filter((x) => x.code !== n.code))} />
        </div>
      ))}
    </div>
  );
}
