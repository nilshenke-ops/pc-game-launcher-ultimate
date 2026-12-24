// The playground: everything can be fetched, changed and tried out. Nothing of it counts.
import { useState, type ReactNode } from "react";
import { EVENT_IDS, ITEM_IDS } from "../../shared/balance";
import { clock, fmt, gameName, money, T, thing } from "../i18n";
import { setUi, useUi } from "../store";
import { game, send } from "../game";
import { ItemIcon } from "./icons";
import { Btn, Plate } from "./parts";

const TABS = ["things", "places", "ship"] as const;
type Tab = (typeof TABS)[number];
let last: Tab = "things";
const close = () => { setUi({ overlay: "none" }); game.world?.input.lock(); };
const Group = ({ title, children }: { title: string; children: ReactNode }) => <section><h3>{title}</h3><div className="ab-tools">{children}</div></section>;

export function Tools() {
  const s = useUi((u) => u.state)!, [tab, set] = useState<Tab>(last), t = T.play, round = s.phase === "round";
  const go = (id: string) => { send({ t: "tool", do: "go", id }); close(); };
  const pages: Record<Tab, () => ReactNode> = {
    things: () => <>
      <Group title={t.items}>{ITEM_IDS.map((id) => <button key={id} type="button" className="ab-tool" data-testid={`tool-${id}`} title={thing(id)[1]} onClick={() => { game.sound?.play("click"); send({ t: "tool", do: "item", id }); }}><ItemIcon id={id} size={34} /><span>{thing(id)[0]}</span></button>)}</Group>
      <Group title={t.money}>{[0, 100, 1000, 10000, 1e6].map((n) => <Btn key={n} data-testid={`tool-money-${n}`} onClick={() => send({ t: "tool", do: "money", n })}>{money(n)}</Btn>)}<Btn onClick={() => send({ t: "tool", do: "marks", n: s.marks + 10 })}>{t.marks}</Btn></Group>
    </>,
    places: () => <>
      <Group title={t.halls}>{T.sections.map(([name], i) => <Btn key={i} kind={sectionNow(s.round) === i && s.phase !== "harbour" ? "main" : "plain"} data-testid={`tool-hall-${i}`} onClick={() => { send({ t: "tool", do: "hall", n: i }); close(); }}>{name}</Btn>)}{round && <Btn data-testid="tool-harbour" onClick={() => { send({ t: "tool", do: "harbour" }); close(); }}>{t.harbour}</Btn>}</Group>
      {round && <Group title={t.jump}><Btn data-testid="tool-start" onClick={() => go("start")}>{t.start}</Btn><Btn data-testid="tool-lift" onClick={() => go("lift")}>{T.folder.lift}</Btn>{s.tables.map((x) => <Btn key={x.id} data-testid={`tool-go-${x.game}`} onClick={() => go(x.id)}>{gameName(x.game)}</Btn>)}</Group>}
    </>,
    ship: () => round ? <>
      <Group title={t.clock}><Btn kind={s.frozen ? "main" : "plain"} aria-pressed={!!s.frozen} data-testid="tool-freeze" onClick={() => send({ t: "tool", do: "clock" })}>{s.frozen ? t.run : t.freeze}</Btn>{[300, 150, 70, 15].map((n) => <Btn key={n} data-testid={`tool-clock-${n}`} onClick={() => send({ t: "tool", do: "clock", n })}>{fmt(t.left, { time: clock(n) })}</Btn>)}</Group>
      <Group title={t.events}>{EVENT_IDS.map((id) => <Btn key={id} kind={s.event?.id === id ? "main" : "plain"} data-testid={`tool-event-${id}`} onClick={() => send({ t: "tool", do: "event", id })}>{T.events[id]}</Btn>)}</Group>
      <Group title={t.suit}><Btn onClick={() => send({ t: "tool", do: "heal" })}>{t.heal}</Btn></Group>
    </> : <p>{t.onBoard}</p>,
  };
  return (
    <div className="ab-shade" onClick={close}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how ab-toolbox" label={t.box}>
      <header><h2>{t.box}</h2><Btn kind="main" data-back data-testid="tools-close" onClick={close}>{T.lobby.done}</Btn></header>
      <nav className="ab-tabs" aria-label={t.box}>{TABS.map((x) => <button key={x} type="button" aria-current={tab === x ? "page" : undefined} data-testid={`tools-${x}`} onClick={() => { last = x; game.sound?.play("click"); set(x); }}>{t.tabs[x]}</button>)}</nav>
      <div className="ab-page">{pages[tab]()}</div>
    </Plate></div></div>
  );
}
const sectionNow = (round: number) => Math.min(3, Math.floor((round - 1) / 3));
/** Always in the picture there: this is only for trying things out. */
export function PlayBadge() {
  const on = useUi((u) => !!u.state?.rules.play && u.state.phase !== "lobby"), frozen = useUi((u) => !!u.state?.frozen);
  return on ? <button type="button" className="ab-playbadge" data-testid="play-badge" onClick={() => { game.world?.input.unlock(); setUi({ overlay: "tools" }); }}><b>{T.play.name}</b><span>{frozen ? T.play.still : T.play.free}</span></button> : null;
}
