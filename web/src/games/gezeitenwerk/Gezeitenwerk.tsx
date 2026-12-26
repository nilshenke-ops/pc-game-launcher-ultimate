// The page that holds the game. The game itself (menus included) needs no React.
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getLanguage } from "../../lib/i18n";
import { inviteLink, newRoomCode, normalizeRoom, playerName, roomUrl, setPlayerName } from "../../lib/play-online";
import { WEB_VERSION } from "../../lib/release";
import { Game } from "./game";
import type { OnlineKit } from "./net/line";
import { firstLang } from "./settings";

const ONLINE: OnlineKit = {
  url: (code, name, key, seat) => roomUrl(code, "gezeitenwerk", name, { key, seat }), code: () => newRoomCode(), clean: normalizeRoom, name: playerName, setName: setPlayerName,
  link: (code) => inviteLink("/spiele/gezeitenwerk", code), version: WEB_VERSION,
};
export default function Gezeitenwerk() {
  const el = useRef<HTMLDivElement>(null), nav = useNavigate(), go = useRef(nav), game = useRef<Game | null>(null), [params, setParams] = useSearchParams(), room = params.get("room") ?? "", asked = useRef(room); go.current = nav;
  useEffect(() => {
    firstLang(getLanguage() === "en" ? "en" : "de"); const root = document.createElement("div"); root.style.cssText = "position:absolute;inset:0"; el.current!.append(root); const title = document.title; document.title = "Gezeitenwerk";
    const g = new Game(root); let gone = false; game.current = g; g.online = ONLINE; g.onExit = () => go.current("/minispiele"); g.invite(asked.current); void g.boot();
    return () => { if (gone) return; gone = true; game.current = null; document.title = title; void Promise.resolve(g.leave()).catch(() => 0).finally(() => { g.dispose(); root.remove(); }); };
  }, []);
  // an invitation: opens the window with the code; the link is then done with
  useEffect(() => { if (!room) return; game.current?.invite(room); setParams({}, { replace: true }); }, [room, setParams]);
  return <div ref={el} style={{ position: "absolute", inset: 0, background: "#202427" }} />;
}
