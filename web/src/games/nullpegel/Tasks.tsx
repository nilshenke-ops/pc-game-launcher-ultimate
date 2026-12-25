// The three tasks of the day and the three of the week.
import { Check } from "lucide-react";
import { loadTasks } from "./client/tasks";
import type { Lang } from "./ui";

export function TaskList({ L }: { L: Lang }) {
  const list = (week: boolean) => <ul>{loadTasks(week).map((t) => { const done = t.n >= t.need; return (
    <li key={t.id} className={done ? "done" : ""}><span>{L(t.de, t.en)}</span><em>{done ? <Check size={15} aria-label={L("erledigt", "done")} /> : `${t.n} / ${t.need}`}</em><div className="np-bar"><i style={{ width: `${Math.round(t.n / t.need * 100)}%` }} /></div><small>+{t.xp} XP</small></li>); })}</ul>;
  return <div className="np-card np-tasks"><div className="np-kicker">{L("Aufgaben von heute", "Today's tasks")}</div>{list(false)}<div className="np-kicker np-week">{L("Aufträge der Woche", "Tasks of the week")}</div>{list(true)}</div>;
}
