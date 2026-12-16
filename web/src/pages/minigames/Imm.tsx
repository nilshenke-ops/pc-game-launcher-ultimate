// Full-screen stage for the arcade games (3.139): covers the whole screen, back arrow top left, content centred.
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft } from "lucide-react";
import { t } from "../../lib/i18n";
import { portalRoot } from "./shared";

export function Imm({ children, onBack, bg }: { children: ReactNode; onBack: () => void; bg?: string }) {
  return createPortal(
    <div className="imm2" style={bg ? { background: bg } : undefined}>
      <button type="button" className="imm2-back" onClick={onBack} aria-label={t("Zurück")}><ArrowLeft size={22} /></button>
      <div className="imm2-body">{children}</div>
    </div>,
    portalRoot(),
  );
}
