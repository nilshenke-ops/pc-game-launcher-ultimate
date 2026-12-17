// Full-screen shell for the in-page canvas games (3.153): the game fills the whole screen, portrait or landscape; the back arrow leaves the game.
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { t } from "../../lib/i18n";
import { portalRoot } from "./shared";

export function Shell({ children, bg = "#15101f", className = "" }: { children: ReactNode; bg?: string; className?: string }) {
  const nav = useNavigate();
  return createPortal(
    <div className={`gshell ${className}`} style={{ background: bg }}>
      <button type="button" className="gshell-back" onClick={() => nav(-1)} aria-label={t("Zurück")}><ArrowLeft size={22} /></button>
      {children}
    </div>,
    portalRoot(),
  );
}
