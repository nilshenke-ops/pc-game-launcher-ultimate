// The ship's folder: map of the deck, the crew's ledger and the reference book.
import { useEffect, useState } from "react";
import { CRATE, GAME_IDS, GAME_INFO, ITEM_IDS, MARKS, PRICES, SECTION_GAMES, UPGRADE_IDS, sectionOf, COLORS, type OfferId } from "../../shared/balance";
import { buildLevel, DECK_HEIGHT, DECK_X, FINALE_Y, STAIR_Z, type Level } from "../../shared/level";
import { questById, QUESTS } from "../../shared/quests";
import { fmt, gameName, odds, percent, questText, T, thing } from "../i18n";
import { useCaps } from "../keys";
import { setUi, ui, useUi } from "../store";
import { game } from "../game";
import { GameIcon, Icon, ItemIcon, Shape } from "./icons";
import { Book } from "./Overlays";
import { Btn, inkOn, Plate } from "./parts";
import { Keys } from "./Settings";
import type { GameState } from "../../shared/protocol";

const close = () => { setUi({ overlay: "none" }); if (ui().screen === "game") game.world?.input.lock(); };
const PAGES = ["map", "book", "help"] as const;

export function Folder() {
  const { folder, state, screen } = useUi(), cap = useCaps(), t = T.folder, pages = state && state.phase !== "lobby" ? PAGES : (["help"] as const), now = (pages as readonly string[]).includes(folder) ? folder : "help";
  useEffect(() => {
    if (screen === "game") return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
  }, [screen]);
  return (
    <div className="ab-shade" onClick={close}><div className="ab-folder-box" onClick={(e) => e.stopPropagation()}>
      <Plate className="ab-folder" label={t.title}>
        <header><nav className="ab-tabs" aria-label={t.title}>{pages.map((x) => <button key={x} type="button" aria-current={now === x ? "page" : undefined} data-testid={`folder-${x}`} onClick={() => { game.sound?.play("click"); setUi({ folder: x }); }}><Icon n={x === "map" ? "map" : x === "book" ? "mark" : "book"} size={20} />{t[x]}{!ui().touch && screen === "game" && x !== "book" && !ui().pad && <kbd>{cap(x)}</kbd>}</button>)}</nav>
          <Btn kind="main" data-back data-testid="book-close" onClick={close}>{t.close}</Btn></header>
        <div className="ab-page" key={now} data-page={now}>{now === "map" ? <DeckMap /> : now === "book" ? <Book /> : <Reference />}</div>
      </Plate></div></div>
  );
}

// ───────────────────────── map ─────────────────────────
const deckAt = (y: number) => (y > FINALE_Y - 2 ? 3 : Math.max(0, Math.min(2, Math.floor((y + 0.6) / DECK_HEIGHT))));
let cached: { key: string; level: Level } | null = null;
const levelOf = (s: GameState) => { const section = sectionOf(s.round), key = `${s.seed}/${section}`; if (cached?.key !== key) cached = { key, level: buildLevel(s.seed, section) }; return cached.level; };

function DeckMap() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), t = T.folder, [, tick] = useState(0), [deck, setDeck] = useState(() => Math.min(2, deckAt(game.world?.position().y ?? 0)));
  useEffect(() => { const id = window.setInterval(() => tick((n) => n + 1), 200); return () => clearInterval(id); }, []);
  if (s.phase === "harbour" || !s.tables.length) return <p>{t.noMap}</p>;
  const l = levelOf(s), y = deck * DECK_HEIGHT, on = (b: { y0: number; y1: number }) => b.y0 < y + 1 && b.y1 > y + 0.4;
  const crew = game.world?.crew() ?? [], found = fmt(t.found, { a: s.found.length, b: s.tables.length }), secret = l.secret && l.secret.deck === deck && s.secret?.by;
  // the walls of the ship come first; behind the lift doors follow the hidden room and the furniture, which must not give anything away
  const doors = l.doors ?? [], own = l.walls.indexOf(doors[0]), walls = [...l.walls.slice(0, own), ...(secret ? l.walls.slice(own + doors.length, own + doors.length + 3) : [])].filter((w) => on(w) && w.y1 - w.y0 > 0.9);
  const up = l.ramps.filter((r) => r.y0 === y), down = l.ramps.filter((r) => r.y1 === y), shut = s.tables.some((q) => q.flooded && l.tables.find((x) => x.id === q.id)?.deck === deck);
  return (
    <div className="ab-map">
      <div className="ab-map-bar"><div className="ab-seg ab-seg-3" role="radiogroup" aria-label={t.map}>{[2, 1, 0].map((d) => <button key={d} type="button" role="radio" aria-checked={deck === d} data-testid={`deck-${d}`} onClick={() => setDeck(d)}>{T.decks[d]}</button>)}</div>
        <p data-testid="found" data-n={s.found.length}>{found}{shut && <b className="ab-bad"> {T.decks[deck]}: {t.flooded}</b>}</p></div>
      <svg viewBox="-19.500 -12.200 39 24.400" role="img" aria-label={fmt(t.mapOf, { deck: T.decks[deck], found })}>
        <path d={`M-19 -11.700h33q5 5 5 11.700t-5 11.700h-33q-2 -11.700 0 -23.400z`} transform="scale(1.02)" className="ab-map-hull" />
        <rect x={-DECK_X} y={-STAIR_Z} width={DECK_X * 2} height={STAIR_Z * 2} className={`ab-map-floor ab-floor-${l.section}`} />
        {down.map((r) => <rect key={`d${r.z0}`} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} className="ab-map-hole" />)}
        {[...up.map((r) => ({ r, dir: 1 })), ...down.map((r) => ({ r, dir: -1 }))].map(({ r, dir }) => <g key={`${dir}${r.z0}`} className="ab-map-stairs">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${r.x0 + i + 1} ${r.z0 + 0.4}v2.200`} />)}<path className="ab-map-way" d={dir > 0 ? `M${r.x0 + 1.500} ${r.z0 + 1.500}h6.500m-1.200-.9l1.200.9-1.200.9` : `M${r.x1 - 1.500} ${r.z0 + 1.500}h-6.500m1.200-.9l-1.200.9 1.200.9`} /></g>)}
        {walls.map((w, i) => <rect key={i} x={w.x0} y={w.z0} width={w.x1 - w.x0} height={w.z1 - w.z0} className="ab-map-wall" />)}
        {l.modules.filter((m) => m.deck === deck).map((m) => <text key={m.x} x={m.x} y={-6.700} className="ab-map-room">{T.rooms[m.id]}</text>)}
        <g className="ab-map-lift"><rect x={-1.100} y={8.500} width={2.200} height={2.400} rx={0.3} /><path d="M-.45 9.500l.45-.55.45.55M-.45 10l.45.55.45-.55" />{s.lift?.deck === deck && <circle cx={0.75} cy={8.850} r={0.18} />}<title>{t.lift}</title></g>
        {deck === 1 && <><g transform={`translate(${l.bell.x} ${l.bell.z})`} className="ab-map-spot"><circle r={0.85} /><path d="M-.42.25h.84q-.18-.12-.18-.5a.24.24 0 0 0-.48 0q0 .38-.18.5zM0 .25v.18" /><title>{t.bell}</title></g><g transform={`translate(${l.lift.x} ${l.lift.z})`} className="ab-map-spot"><circle r={0.85} /><path d="M-.4-.25h.8v.62h-.8zM-.4 0h.8M0-.25v.62" /><title>{t.hatch}</title></g></>}
        {s.chores.filter((c) => c.readyAt <= s.now && l.chores.find((x) => x.id === c.id)?.deck === deck).map((c) => { const at = l.chores.find((x) => x.id === c.id)!; return <g key={c.id} transform={`translate(${at.x} ${at.z})`} className="ab-map-job"><path d="M0-.55L.55 0 0 .55-.55 0z" /><title>{T.chores[c.kind]}</title></g>; })}
        {secret && <g transform={`translate(${15.6 * l.secret!.side} 9.600)`} className="ab-map-spot"><circle r={0.85} /><path d="M-.42-.2h.84v.55h-.84zM-.42-.2q.42-.35.84 0M0 0v.15" /><title>{t.secret}</title></g>}
        {l.tables.filter((q) => q.deck === deck).map((q) => { const st = s.tables.find((x) => x.id === q.id), seen = s.found.includes(q.id); return (
          <g key={q.id} transform={`translate(${q.x} ${q.z})`} className={`ab-map-table ${seen ? "" : "ab-unknown"} ${st?.flooded ? "ab-wet" : ""}`} data-testid={`map-${q.id}`} data-found={seen}>
            <circle r={1.250} />{seen ? <><svg x={-0.85} y={-0.85} width={1.700} height={1.700} viewBox="0 0 24 24"><GameIcon id={q.game} size={24} /></svg><text y={q.x > l.modules.find((m) => m.deck === deck && Math.abs(m.x - q.x) < 6)!.x + 1 ? -1.600 : 2.150}>{gameName(q.game)}</text></> : <text y={0.4} className="ab-map-q">?</text>}<title>{seen ? `${gameName(q.game)}${st?.flooded ? `, ${t.flooded}` : ""}` : t.hidden}</title></g>); })}
        {crew.filter((p) => deckAt(p.y) === deck).sort((a) => (a.id === you ? 1 : -1)).map((p) => <g key={p.id} transform={`translate(${p.x} ${p.z})`} className={p.id === you ? "ab-map-you" : "ab-map-mate"} data-testid={p.id === you ? "map-you" : `map-${p.name}`}>
          {p.id === you && <path transform={`rotate(${(-p.yaw * 180) / Math.PI})`} d="M0-1.450l.75 1h-1.500z" />}<circle r={0.62} fill={COLORS[p.color]} /><g color={inkOn(p.color)}><svg x={-0.42} y={-0.42} width={0.84} height={0.84} viewBox="0 0 24 24"><Shape n={p.color} size={24} /></svg></g><text y={-1.500}>{p.id === you ? t.you : p.name}</text></g>)}
      </svg>
      <ul className="ab-map-key" aria-label={t.legend}><li><i className="ab-k-table" />{T.help.parts.tables}</li><li><i className="ab-k-job" />{t.job}</li><li><i className="ab-k-stairs" />{T.folder.stairs}</li><li><i className="ab-k-lift" />{t.lift}</li>{crew.filter((p) => deckAt(p.y) !== deck).map((p) => <li key={p.id}><i className="ab-k-mate" style={{ background: COLORS[p.color] }} />{p.id === you ? t.you : p.name}: {T.decks[deckAt(p.y)] ?? ""}</li>)}</ul>
    </div>
  );
}

// ───────────────────────── reference ─────────────────────────
const PARTS = ["basics", "tables", "items", "upgrades", "quests", "keys"] as const;
type Part = (typeof PARTS)[number];
let lastPart: Part = "basics";

function Goods({ list }: { list: OfferId[] }) {
  const s = useUi((u) => u.state), section = s?.round ? sectionOf(s.round) : 0;
  return <ul className="ab-lex">{list.map((id) => { const [name, text] = thing(id), p = PRICES[id]; return <li key={id} data-testid={`lex-${id}`}><ItemIcon id={id} size={40} /><div><b>{name}</b><p>{text}</p>{id === "crate" && <p className="ab-small">{CRATE.map(([x, n]) => `${thing(x)[0]} ${percent(n / CRATE.reduce((a, [, k]) => a + k, 0))}`).join(", ")}</p>}<small>{p[section] ? fmt(T.help.prices, { list: p.join(" / ") }) : T.help.noPrice}</small></div></li>; })}</ul>;
}
export function Reference() {
  const [part, setPart] = useState<Part>(lastPart), t = T.help, s = useUi((u) => u.state);
  const go = (x: Part) => { lastPart = x; game.sound?.play("click"); setPart(x); };
  return (
    <div className="ab-ref">
      <nav aria-label={T.folder.help}>{PARTS.map((x) => <button key={x} type="button" aria-current={part === x ? "page" : undefined} data-testid={`ref-${x}`} onClick={() => go(x)}>{t.parts[x]}</button>)}</nav>
      <div className="ab-ref-page" key={part} data-part={part} tabIndex={0} role="region" aria-label={t.parts[part]}>
        {part === "basics" && <dl className="ab-basics">{t.basics.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {part === "tables" && <ul className="ab-lex">{GAME_IDS.map((g) => { const at = SECTION_GAMES.flatMap((l, i) => (l.includes(g) ? [T.sections[i][0]] : [])); return <li key={g} data-testid={`lex-${g}`}><GameIcon id={g} size={40} /><div><b>{T.games[g][0]}</b><p>{T.games[g][1]}</p><ul className="ab-odds-list">{odds(g).map((o) => <li key={o}>{o}</li>)}</ul><small>{fmt(t.where, { list: g === "allin" || !at.length ? t.everywhere : at.join(", ") })}{GAME_INFO[g].limit < 1 ? ` ${fmt(t.halfLimit, { p: percent(GAME_INFO[g].limit) })}` : ""}</small></div></li>; })}</ul>}
        {part === "items" && <Goods list={ITEM_IDS} />}
        {part === "upgrades" && <><p>{t.upgradeNote}</p><Goods list={UPGRADE_IDS} /></>}
        {part === "quests" && [0, 1, 2, 3].map((n) => <section key={n}><h3>{T.sections[n][0]} <small>{fmt(t.rounds, { a: n * 3 + 1, b: n * 3 + 3 })}</small></h3><ul className="ab-lex ab-lex-slim">{QUESTS.filter((q) => q.section === n).map((q) => { const [name, text] = questText(q.id); return <li key={q.id} data-testid={`lex-${q.id}`} className={s?.quest?.id === q.id && s.quest.taken ? "ab-on" : ""}><div><b>{name}</b><p>{text}</p><small>{T.harbour.levels[questById(q.id)!.level]}, {fmt(t.reward, { n: MARKS.quest[q.section][q.level] })}</small></div></li>; })}</ul></section>)}
        {part === "keys" && <Keys still />}
      </div>
    </div>
  );
}
