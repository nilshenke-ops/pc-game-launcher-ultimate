// Friends live UI (3.103): own friend code, add friends, who is online and what they play, invite to chess, watch live,
// and the invite card that pops up anywhere in the app.
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { autoDirect, sendTyping, setAutoDirect } from "../lib/friends-live";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Ban, Check, Clock, Copy, Eye, Gamepad2, MessageCircle, Mic, MicOff, Pencil, Phone, PhoneOff, Send, Share2, Trash2, Unplug, UserPlus, Users, Volume2, VolumeX, X } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { onlineAvailable, playerName, setPlayerName } from "../lib/play-online";
import {
  addFriend, blockCode, callFriend, canRing, chatHistory, dismissInvite, friendLink, friendName, friends, inviteToGame, myCode, onAskNews, onChatMessage, onInviteDeclined,
  removeFriend, renameFriend, requestChessJoin, requestGameJoin, sendChat, setChatOpen, setVisible, startFriendsLive, strangers, unreadOf, useFriendsLive, visible,
} from "../lib/friends-live";
import { INVITE_GAMES, gameLabel } from "../lib/friend-games";
import { enterVoice, VoiceCard, VoicePanel } from "./voice-channel";
import { leaveVoice, parseChannel, useVoice } from "../lib/voice-room";
import { AskPanel, AskPopups, voteLabel } from "./ask-cards";
import { useAsks } from "../lib/asks";
import { groupUnread, joinGroup, onGroupNews, startGroups, useGroups } from "../lib/groups";
import { parseGroup } from "../lib/group-core";
import { ReachSwitch } from "./reach-switch";
import { CallStage, CallTools } from "./call-stage";
import { acceptCall, callSupported, declineCall, fmtDuration, hangUp, onCallNotice, playSound, toggleDeaf, toggleMute, useCall } from "../lib/friend-call";
import { acceptAnswer, answerInvite, decodeToken, directSupported, makeInvite } from "../lib/friend-direct";
import { GAMES, type GameId } from "../lib/games-meta";
import { FriendAsks, PeopleSearch } from "./people-search";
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
  const live = useFriendsLive(); // re-render on every new message
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const msgs = chatHistory(code);
  useEffect(() => { setChatOpen(code); return () => setChatOpen(null); }, [code]);
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [msgs.length]);
  const send = () => { if (sendChat(code, text) !== "empty") setText(""); };
  return (
    <div className="fl-chat">
      <div className="fl-chat-head"><span className="fl-avatar sm" aria-hidden>{name.slice(0, 1).toUpperCase()}<i className={`fl-dot ${online ? "on" : ""}`} /></span><div className="grow"><b>{t("Chat mit {n}").replace("{n}", name)}</b><small className="muted">{online && live.typing[code] ? t("{n} schreibt …").replace("{n}", name) : online ? t("Online") : t("Offline")}</small></div><Button size="sm" variant="ghost" icon={<X size={15} />} aria-label={t("Schließen")} onClick={onClose} /></div>
      <div className="fl-chat-msgs" ref={box} role="log" aria-live="polite">
        {msgs.length === 0 && <p className="muted tiny">{t("Noch keine Nachrichten. Schreib los – gespeichert wird nur auf euren Geräten.")}</p>}
        {msgs.map((m) => (
          <div key={m.id} className={`fl-msg ${m.mine ? "mine" : ""}`}>
            <span>{m.x}</span>
            <small>{new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{m.mine && m.st === "p" ? <> · <Clock size={11} aria-hidden /> {t("wartet")}</> : null}</small>
          </div>
        ))}
      </div>
      {!online && (canRing(code) ? <p className="muted tiny">{t("{n} hat Nexus zu, bekommt deine Nachricht aber als Benachrichtigung.").replace("{n}", name)}</p> : <p className="muted tiny">{t("{n} ist gerade offline – deine Nachricht wartet auf diesem Gerät und geht raus, sobald {n} online ist (die Seite muss dann offen sein).").replace(/\{n\}/g, name)}</p>)}
      <div className="fl-add">
        <input className="input" value={text} maxLength={500} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) sendTyping(code); }} placeholder={t("Nachricht schreiben …")} aria-label={t("Nachricht schreiben …")} onKeyDown={(e) => e.key === "Enter" && send()} />
        <Button size="sm" variant="primary" icon={<Send size={15} />} disabled={!text.trim()} onClick={send}>{t("Senden")}</Button>
      </div>
    </div>
  );
}

/** Connects two friends without the cloud: invitation there, answer code back. */
function DirectConnect({ initial, start }: { initial: string; start: boolean }) {
  const [open, setOpen] = useState(start || !!initial);
  const [link, setLink] = useState(""), [qr, setQr] = useState(""), [answer, setAnswer] = useState(""), [from, setFrom] = useState("");
  const [input, setInput] = useState(initial), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const live = useFriendsLive();
  const auto = autoDirect();
  const linked = Object.values(live.status).filter((s) => s.direct).length, was = useRef(linked);
  useEffect(() => { if (start) setOpen(true); }, [start]);
  useEffect(() => { if (initial) { setInput(initial); setOpen(true); } }, [initial]);
  // connected: the codes are used up
  useEffect(() => { if (linked > was.current) { setLink(""); setQr(""); setAnswer(""); setInput(""); setMsg(t("Direkt verbunden – ganz ohne Cloud.")); } was.current = linked; }, [linked]);
  if (!directSupported()) return null;
  const run = async (fn: () => Promise<void>) => { setBusy(true); setMsg(""); try { await fn(); } catch { setMsg(t("Das hat nicht geklappt.")); } finally { setBusy(false); } };
  const invite = () => run(async () => {
    setAnswer("");
    const url = `${location.href.split("#")[0]}#/friends?tab=live&direct=${await makeInvite()}`;
    setLink(url); setQr(await QRCode.toDataURL(url, { margin: 2, width: 480, errorCorrectionLevel: "L" }).catch(() => ""));
  });
  const use = () => run(async () => {
    const x = await decodeToken(input);
    if (!x) { setMsg(t("Das ist kein gültiger Verbindungscode.")); return; }
    if (x.c === myCode()) { setMsg(t("Das ist dein eigener Code – schick ihn deinem Freund.")); return; }
    if (x.t === "o") { const a = await answerInvite(x); setLink(""); setQr(""); setFrom(x.n || x.c); setAnswer(a); setInput(""); }
    else if (await acceptAnswer(x)) setMsg(t("Verbinde …"));
    else setMsg(t("Diese Antwort gehört zu einer älteren Einladung. Erstelle eine neue."));
  });
  const send = async (text: string) => {
    try { if (navigator.share && window.matchMedia("(pointer: coarse)").matches) { await navigator.share({ text }); return; } } catch { return; }
    void copy(text, t("Kopiert"));
  };
  return (
    <div className="fl-direct">
      <button type="button" className="fl-direct-head" aria-expanded={open} onClick={() => setOpen(!open)}><Unplug size={17} aria-hidden /><b>{t("Ohne Cloud verbinden")}</b><small className="muted">{linked ? t("{n} direkt verbunden").replace("{n}", String(linked)) : t("direkt von Gerät zu Gerät")}</small></button>
      {open && (
        <div className="fl-direct-body">
          <label className="fl-auto"><input type="checkbox" checked={auto} onChange={(e) => setAutoDirect(e.target.checked)} /><span><b>{t("Automatisch direkt verbinden")}</b><small className="muted">{t("Solange die Cloud läuft, verbinden sich eure Geräte von selbst – ohne Codes. Fällt sie aus, gehen Chat und Anrufe weiter. Ihr müsst es beide einschalten; dein Freund kann dann deine Netzwerkadresse sehen.")}</small></span></label>
          {!answer && <div className="fl-step"><i>1</i><div><b>{t("Einladung schicken")}</b>
            {link ? <div className="fl-code-out">{qr && <img src={qr} alt={t("QR-Code der Einladung")} />}<div><Button size="sm" variant="primary" icon={<Share2 size={15} />} onClick={() => void send(link)}>{t("Einladung teilen")}</Button><small className="muted">{t("Dein Freund öffnet sie und schickt dir einen Antwort-Code. Lass diese Seite so lange offen.")}</small></div></div>
              : <Button size="sm" variant="primary" disabled={busy} onClick={() => void invite()}>{t("Einladung erstellen")}</Button>}</div></div>}
          {answer && <div className="fl-step"><i>✓</i><div><b>{t("Schick {n} diesen Antwort-Code").replace("{n}", from)}</b><textarea className="input" readOnly rows={3} value={answer} aria-label={t("Antwort-Code")} onFocus={(e) => e.target.select()} /><Button size="sm" variant="primary" icon={<Share2 size={15} />} onClick={() => void send(answer)}>{t("Antwort teilen")}</Button><small className="muted">{t("Sobald {n} ihn einfügt, seid ihr verbunden. Lass diese Seite so lange offen.").replace("{n}", from)}</small></div></div>}
          <div className="fl-step"><i>{answer ? "↻" : 2}</i><div><b>{t("Code vom Freund einfügen")}</b><div className="fl-add"><input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("Einladung oder Antwort-Code")} aria-label={t("Einladung oder Antwort-Code")} onKeyDown={(e) => e.key === "Enter" && input.trim() && void use()} /><Button size="sm" disabled={busy || !input.trim()} onClick={() => void use()}>{t("Verbinden")}</Button></div></div></div>
          {msg && <p className="tiny" role="status">{msg}</p>}
          <p className="muted tiny">{t("Chat, Anrufe und Spiele zu zweit laufen dann direkt. Es hält, solange beide Seiten offen bleiben; nach dem Neuladen braucht ihr neue Codes. Im selben WLAN klappt es am sichersten. Die Codes enthalten deine Netzwerkadresse – schick sie nur deinem Freund.")}</p>
        </div>
      )}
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
  const [naming, setNaming] = useState<string | null>(null);
  const list = friends();
  const code = myCode();
  // the cloud gets a few seconds before we call it unreachable
  const waits = !onlineAvailable() || (visible() && live.mine === "connecting");
  const [noCloud, setNoCloud] = useState(!onlineAvailable());
  useEffect(() => { if (!waits) { setNoCloud(false); return; } const i = window.setTimeout(() => setNoCloud(true), 6000); return () => window.clearTimeout(i); }, [waits]);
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
        {!compact && !siteSignedIn() && <label className="fl-name"><span>{t("Dein Name")}</span><input className="input" value={name} maxLength={24} placeholder={t("z. B. Nils")} onChange={(e) => setName(e.target.value)} onBlur={() => { setPlayerName(name); startFriendsLive(); }} /></label>}
        {!compact && <label className="fl-vis"><input type="checkbox" checked={visible()} onChange={(e) => setVisible(e.target.checked)} /> {t("Online sichtbar")}</label>}
      </div>
      {!compact && <GroupsLink />}
      {!compact && <AskPanel />}
      {!compact && <ReachSwitch />}
      {!compact && <VoicePanel />}
      {!compact && <FriendAsks />}
      <div className="fl-add">
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("Freundescode oder Link")} aria-label={t("Freundescode oder Link")} onKeyDown={(e) => e.key === "Enter" && input.trim() && add()} />
        <Button size="sm" icon={<UserPlus size={15} />} disabled={!input.trim()} onClick={add}>{t("Hinzufügen")}</Button>
      </div>
      {noCloud && <p className="fl-nocloud" role="status">{list.some((f) => live.status[f.code]?.direct) ? t("Die Cloud ist gerade nicht erreichbar. Direkt verbundene Freunde erreichst du weiter.") : t("Die Cloud ist gerade nicht erreichbar. Deine Freunde und Chats sind trotzdem da – verbinde dich direkt, ohne Cloud.")}</p>}
      {(!compact || noCloud) && <DirectConnect initial={params.get("direct") ?? ""} start={noCloud} />}
      <Strangers open={chatWith} onOpen={setChatWith} />
      {chatWith && !list.some((f) => f.code === chatWith) && <FriendChat code={chatWith} name={friendName(chatWith)} online={false} onClose={() => setChatWith(null)} />}
      {list.length === 0 ? <p className="muted tiny">{t("Noch keine Freunde. Schick deinen Code oder Link – wer ihn eingibt, sieht dich, und du trägst seinen Code hier ein.")}</p> : (
        <>
          <p className="fl-count muted tiny"><Users size={13} /> {t("{n} von {m} online").replace("{n}", String(online)).replace("{m}", String(list.length))}</p>
          <ul className="fl-list">
            {list.map((f) => {
              const st = live.status[f.code], on = !!st?.online, act = on ? st?.act : null;
              const theirs = st?.name && st.name !== "Gast" ? st.name : f.name, nm = f.nick || theirs;
              return (
                <li key={f.code} className={on ? "on" : ""}>
                  <span className="fl-avatar" aria-hidden>{nm.slice(0, 1).toUpperCase()}<i className="fl-dot" /></span>
                  <div className="grow">
                    {naming === f.code ? <input className="input" autoFocus defaultValue={f.nick ?? ""} maxLength={24} placeholder={theirs} aria-label={t("Eigener Name für {n}", { n: theirs })} onBlur={(e) => { renameFriend(f.code, e.target.value); setNaming(null); }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} /> : <b>{nm}{f.nick && <span className="fl-real"> {theirs}</span>}</b>}
                    <small className="muted">{!on ? canRing(f.code) ? t("Offline, du kannst klingeln") : t("Offline") : st?.away ? t("Nexus ist zu, es klingelt trotzdem") : act ? (act.players >= 2 ? t("Spielt Schach: {w} – {b} · Zug {n}").replace("{w}", act.white ?? "?").replace("{b}", act.black ?? "?").replace("{n}", String(Math.ceil((act.moves ?? 0) / 2))) : t("Wartet in einem Schachraum")) : st?.direct ? t("Direkt verbunden") : t("Online")}</small>
                  </div>
                  {act && act.players >= 2 && <Button size="sm" variant="primary" icon={<Eye size={15} />} onClick={() => requestChessJoin(act.room, nav)}>{t("Zuschauen")}</Button>}
                  {on && !act && !st?.away && <Button size="sm" icon={<Gamepad2 size={15} />} aria-expanded={pick === f.code} onClick={() => setPick(pick === f.code ? null : f.code)}>{t("Spiel einladen")}</Button>}
                  {(on || canRing(f.code)) && callSupported() && <Button size="sm" variant="ghost" icon={<Phone size={15} />} aria-label={t("{n} anrufen").replace("{n}", nm)} title={t("Sprachanruf")} disabled={call.phase !== "idle"} onClick={() => { leaveVoice(); if (!callFriend(f.code)) toast(t("{n} ist gerade nicht online.").replace("{n}", nm), "warning"); }} />}
                  <Button size="sm" variant="ghost" icon={<MessageCircle size={15} />} aria-label={t("Chat mit {n}").replace("{n}", nm)} aria-expanded={chatWith === f.code} onClick={() => setChatWith(chatWith === f.code ? null : f.code)}>{t("Chat")}{unreadOf(f.code) > 0 && <span className="fl-badge">{unreadOf(f.code)}</span>}</Button>
                  {!compact && f.li && lichessCanFollow() && siteSignedIn() && <Button size="sm" variant="ghost" onClick={() => lichess.follow(f.li!).then(() => toast(t("Auf Lichess hinzugefügt"), "success"), (e) => toast(e instanceof Error ? e.message : t("Das hat nicht geklappt."), "error"))}>{t("Auf Lichess folgen")}</Button>}
                  {!compact && <Button size="sm" variant="ghost" icon={<Pencil size={15} />} aria-label={t("Eigener Name für {n}", { n: theirs })} title={t("Nur du siehst diesen Namen")} onClick={() => setNaming(f.code)} />}
                  {!compact && <Button size="sm" variant="ghost" icon={<Trash2 size={15} />} aria-label={t("Entfernen")} onClick={() => removeFriend(f.code)} />}
                  {pick === f.code && <GamePick onPick={(g) => invite(f.code, nm, g)} />}
                  {chatWith === f.code && <FriendChat code={f.code} name={nm} online={on} onClose={() => setChatWith(null)} />}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!compact && <PeopleSearch />}
      {!compact && <LichessFriends />}
      {!compact && <p className="muted tiny">{t("Mit Cloud läuft der Status über die Nexus-Cloud, die nur weiterleitet. Gespeichert werden dort nur dein Name und offene Anfragen. Wer deinen Code kennt, sieht, ob du online bist und was du spielst – „Online sichtbar“ schaltet das ab.")}</p>}
    </div>
  );
}

function GroupsLink() { const g = useGroups(), nav = useNavigate(), n = groupUnread(); return <button type="button" className="gr-link" onClick={() => nav("/gruppen")}><Users size={18} aria-hidden /><span className="grow"><b>{t("Gruppen")}</b><small className="muted">{g.length ? g.map((x) => x.g.name).join(", ") : t("Chat, Bilder und Sprachkanal für euch")}</small></span>{n > 0 && <span className="fl-badge">{n}</span>}</button>; }

/** The call card: ringing (answer / decline), calling, and the running call with mute, speaker, chat and hang up. */
function CallCard() {
  const call = useCall();
  const nav = useNavigate();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (call.phase !== "live") return; setNow(Date.now()); const i = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(i); }, [call.phase]);
  if (call.phase === "idle") return null;
  const live = call.phase === "live";
  const status = call.phase === "ringing" ? t("ruft dich an …") : call.phase === "calling" ? t("Es klingelt …") : !live ? t("Verbinde …") : call.repairing ? t("Verbindung wird repariert …") : fmtDuration(now - call.since);
  return (
    <div className={`fl-invite fl-call ${call.phase} ${live && (Object.keys(call.media.mine).length || Object.keys(call.media.theirs).length) ? "pics" : ""}`} role={call.phase === "ringing" ? "alertdialog" : "group"} aria-label={t("Sprachanruf")}>
      {live && <CallStage call={call} />}
      {call.react && <span key={call.react.id} className={`fl-react ${call.react.mine ? "mine" : ""}`} role="status">{call.react.e}</span>}
      <span className={`fl-avatar ${call.peerTalks ? "talks" : ""}`} aria-hidden>{call.name.slice(0, 1).toUpperCase()}</span>
      <div className="grow" aria-live="off"><b>{call.name}</b><small className="muted">{status}{live && call.quality === "weak" && !call.repairing ? ` · ${t("schwache Verbindung")}` : ""}</small>
        {live && call.peerMuted && <small className="fl-peer-muted"><MicOff size={12} aria-hidden /> {t("{n} ist stumm").replace("{n}", call.name)}</small>}</div>
      {call.phase === "ringing" ? (
        <div className="fl-call-btns">
          <Button size="sm" variant="primary" className="fl-take" icon={<Phone size={15} />} onClick={() => { leaveVoice(); void acceptCall(); }}>{t("Annehmen")}</Button>
          <Button size="sm" variant="primary" className="fl-hang" icon={<PhoneOff size={15} />} onClick={declineCall}>{t("Ablehnen")}</Button>
        </div>
      ) : (
        <div className="fl-call-btns">
          <button type="button" className={`fl-cb ${call.muted ? "off" : ""} ${call.meTalks ? "talks" : ""}`} aria-pressed={call.muted} aria-label={t("Stummschalten")} onClick={toggleMute}>{call.muted ? <MicOff size={19} /> : <Mic size={19} />}<small>{call.muted ? t("Du bist stumm") : t("Mikrofon an")}</small></button>
          {live && <button type="button" className={`fl-cb ${call.deaf ? "off" : ""}`} aria-pressed={call.deaf} aria-label={t("Ton aus")} onClick={toggleDeaf}>{call.deaf ? <VolumeX size={19} /> : <Volume2 size={19} />}<small>{call.deaf ? t("Ton aus") : t("Ton an")}</small></button>}
          {live && <button type="button" className="fl-cb" aria-label={t("Chat öffnen")} onClick={() => nav(`/friends?tab=live&chat=${call.code}&k=${Date.now()}`)}><MessageCircle size={19} /><small>{t("Chat")}</small></button>}
          <button type="button" className="fl-cb end" aria-label={t("Auflegen")} onClick={hangUp}><PhoneOff size={19} /><small>{t("Auflegen")}</small></button>
        </div>
      )}
      {live && <CallTools call={call} />}
      {call.needTap && <Button size="sm" variant="primary" icon={<Volume2 size={15} />} onClick={playSound}>{t("Tippen, um {n} zu hören").replace("{n}", call.name)}</Button>}
    </div>
  );
}

/** Starts the live connections and shows incoming invites anywhere in the app. */
export function FriendInvites() {
  const live = useFriendsLive();
  const nav = useNavigate();
  const [notes, setNotes] = useState<{ code: string; name: string; text: string }[]>([]);
  useEffect(() => {
    startFriendsLive(); startGroups();
    onGroupNews((g, e) => setNotes((l) => [...l.filter((x) => x.code !== "g:" + g.room), { code: "g:" + g.room, name: g.name, text: `${e.n}: ${e.k === "p" ? t("Wer hat Zeit? {x}", { x: e.x ?? "" }) : e.k === "c" ? t("Clip") : e.x || t("Bild")}` }].slice(-3)));
    onAskNews((a, m) => { if (m.a === "ans") toast(`${Object.values(a.a).at(-1)?.n ?? ""}: ${voteLabel(m.v)} (${a.g})`, "info"); });
    onInviteDeclined((n) => toast(t("{n} hat die Einladung abgelehnt.").replace("{n}", n), "info"));
    onCallNotice((text, name) => toast(t(text).replace("{n}", name), "info"));
    // a new chat message: one card per sender, the newest text wins
    onChatMessage((code, name, text) => setNotes((l) => [...l.filter((x) => x.code !== code), { code, name, text }].slice(-3)));
  }, []);
  const calling = useCall().phase !== "idle", voice = useVoice();
  const asked = useAsks().some((a) => !a.mine && !a.my);
  if (!asked && !live.invites.length && !notes.length && !calling && voice.phase === "off" && !voice.error) return null;
  return (
    <div className="fl-invites" aria-live="assertive">
      <CallCard />
      <VoiceCard />
      <AskPopups />
      {live.invites.filter((x) => x.group).map((inv) => <div key={inv.id} className="fl-invite" role="alertdialog" aria-label={t("Einladung")}><Users size={20} /><div className="grow"><b>{t("{n} lädt dich in eine Gruppe ein", { n: inv.from })}</b><small className="muted">{inv.owner}</small></div><Button size="sm" variant="primary" icon={<Check size={15} />} onClick={() => { dismissInvite(inv.id); const g = parseGroup(inv.group!, inv.owner || t("Gruppe")); if (!g) return; const err = joinGroup(g); if (err) toast(t(err), "error"); else nav("/gruppen?g=" + g.room); }}>{t("Beitreten")}</Button><Button size="sm" variant="ghost" icon={<X size={15} />} onClick={() => dismissInvite(inv.id)}>{t("Ablehnen")}</Button></div>)}
      {live.invites.filter((x) => x.voice).map((inv) => (
        <div key={inv.id} className="fl-invite" role="alertdialog" aria-label={t("Einladung")}>
          <Phone size={20} />
          <div className="grow"><b>{t("{n} holt dich in den Sprachkanal").replace("{n}", inv.from)}</b><small className="muted">{t("Kanal von {n}", { n: inv.owner || inv.from })}</small></div>
          <Button size="sm" variant="primary" icon={<Check size={15} />} onClick={() => { dismissInvite(inv.id); if (calling) hangUp(); const c = parseChannel(`voice=${inv.voice}`, inv.owner || inv.from); if (c) void enterVoice(c); }}>{t("Beitreten")}</Button>
          <Button size="sm" variant="ghost" icon={<X size={15} />} onClick={() => dismissInvite(inv.id)}>{t("Ablehnen")}</Button>
        </div>
      ))}
      {live.invites.filter((x) => !x.voice && !x.group).map((inv) => (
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
          <Button size="sm" variant="primary" onClick={() => { setNotes((l) => l.filter((x) => x.code !== n.code)); nav(n.code.startsWith("g:") ? `/gruppen?g=${n.code.slice(2)}` : `/friends?tab=live&chat=${n.code}`); }}>{t("Antworten")}</Button>
          <Button size="sm" variant="ghost" icon={<X size={15} />} aria-label={t("Schließen")} onClick={() => setNotes((l) => l.filter((x) => x.code !== n.code))} />
        </div>
      ))}
    </div>
  );
}
