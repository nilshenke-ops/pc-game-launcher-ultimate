// The page that holds the game. The game itself (menus included) needs no React.
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getLanguage } from "../../lib/i18n";
import { Game } from "./game";
import { firstLang } from "./settings";

export default function Gezeitenwerk() {
  const el = useRef<HTMLDivElement>(null), nav = useNavigate(), go = useRef(nav); go.current = nav;
  useEffect(() => {
    firstLang(getLanguage() === "en" ? "en" : "de"); const root = document.createElement("div"); root.style.cssText = "position:absolute;inset:0"; el.current!.append(root); const title = document.title; document.title = "Gezeitenwerk";
    const g = new Game(root); let gone = false; g.onExit = () => go.current("/minispiele"); void g.boot();
    return () => { if (gone) return; gone = true; document.title = title; void Promise.resolve(g.leave()).catch(() => 0).finally(() => { g.dispose(); root.remove(); }); };
  }, []);
  return <div ref={el} style={{ position: "absolute", inset: 0, background: "#0a3038" }} />;
}
