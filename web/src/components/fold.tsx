// A section of a long page that is folded to one line: what it is, what it is for, how it stands – the rest after a tap.
import { type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function Fold({ icon, title, text, badge, open, children }: { icon?: ReactNode; title: string; text?: string; badge?: ReactNode; open?: boolean; children: ReactNode }) {
  return (
    <details className="fold" open={open}>
      <summary>
        {icon && <span className="fold-icon" aria-hidden>{icon}</span>}
        <span className="fold-text"><b>{title}</b>{text && <span className="small muted">{text}</span>}</span>
        {badge}
        <ChevronDown size={18} className="fold-arrow" aria-hidden />
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
