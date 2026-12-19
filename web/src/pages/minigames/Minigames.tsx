// Mini games (3.79): overview at /minispiele and one page per game. Each game is its own
// component; this file gives them the shared page frame (title, accent colour, back link).
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Maximize2, Minimize2, Volume2, VolumeX, Wifi } from "lucide-react";
import { t } from "../../lib/i18n";
import { PageHead } from "../../components/ui";
import { GAMES, GAME_ORDER, type GameId, type GameKind } from "../../lib/games-meta";
import { onSoundChange, setSoundOn, sfx, soundOn } from "./fx";
import { useStored } from "./shared";
import "../apps.css";
import "./minigames.css";
import "./newgames.css";
import "./polish.css";
import "./arcade34.css";

const TicTacToe = lazy(() => import("./TicTacToe"));
const FlagQuiz = lazy(() => import("./FlagQuiz"));
const ConnectFour = lazy(() => import("./ConnectFour"));
const RockPaper = lazy(() => import("./RockPaper"));
const Pairs = lazy(() => import("./Arcade").then((m) => ({ default: m.Pairs })));
const SnakeGame = lazy(() => import("./Arcade").then((m) => ({ default: m.SnakeGame })));
const Tiles = lazy(() => import("./Arcade").then((m) => ({ default: m.Tiles })));
const Minesweeper = lazy(() => import("./Arcade").then((m) => ({ default: m.Minesweeper })));
const Reversi = lazy(() => import("./Reversi"));
const Battleship = lazy(() => import("./Battleship"));
const Sudoku = lazy(() => import("./Sudoku"));
const MathSprint = lazy(() => import("./MathSprint"));
const AirHockey = lazy(() => import("./AirHockey"));
const Breakout = lazy(() => import("./Breakout"));
const Chess = lazy(() => import("./Chess"));
const Checkers = lazy(() => import("./Checkers"));
const Muehle = lazy(() => import("./Muehle"));
const Solitaire = lazy(() => import("./Solitaire"));
const Poker = lazy(() => import("./Poker"));
const Blackjack = lazy(() => import("./Blackjack"));
const DotsBoxes = lazy(() => import("./DotsBoxes"));
const DiceBlock = lazy(() => import("./DiceBlock"));
const WordGuess = lazy(() => import("./WordGuess"));
const Geography = lazy(() => import("./Geography"));
const Blockfall = lazy(() => import("./Blockfall"));
const Wortle = lazy(() => import("./Wortle"));
const Chess4 = lazy(() => import("./Chess4"));
const Wirbel = lazy(() => import("./Wirbel"));
const Romme = lazy(() => import("./Romme"));
const Ladders = lazy(() => import("./Ladders"));
const Gomoku = lazy(() => import("./Gomoku"));
const Invaders = lazy(() => import("./Invaders"));
const Flutter = lazy(() => import("./Flutter"));
const BlockPuzzle = lazy(() => import("./BlockPuzzle"));
const NutsBolts = lazy(() => import("./NutsBolts"));
const WallJump = lazy(() => import("./WallJump"));
const Soccer = lazy(() => import("./Soccer"));
const TugOfWar = lazy(() => import("./TugOfWar"));
const GravityRun = lazy(() => import("./GravityRun"));
const Minigolf = lazy(() => import("./Minigolf"));
const Simon = lazy(() => import("./Quick").then((m) => ({ default: m.Simon })));
const LightsOut = lazy(() => import("./Quick").then((m) => ({ default: m.LightsOut })));
const SlidePuzzle = lazy(() => import("./Quick").then((m) => ({ default: m.SlidePuzzle })));
const Typing = lazy(() => import("./Quick").then((m) => ({ default: m.Typing })));
const Reaction = lazy(() => import("./Quick").then((m) => ({ default: m.Reaction })));

const VIEWS: Record<GameId, React.ComponentType> = { ttt: TicTacToe, flags: FlagQuiz, c4: ConnectFour, rps: RockPaper, pairs: Pairs, snake: SnakeGame, tiles: Tiles, mines: Minesweeper,
  reversi: Reversi, ships: Battleship, sudoku: Sudoku, math: MathSprint, hockey: AirHockey, bricks: Breakout,
  chess: Chess, chess4: Chess4, wirbel: Wirbel, romme: Romme, ladders: Ladders, dame: Checkers, muehle: Muehle, solitaire: Solitaire, dots: DotsBoxes, dice: DiceBlock, words: WordGuess, poker: Poker, blackjack: Blackjack,
  geo: Geography, blocks: Blockfall, wortle: Wortle, gomoku: Gomoku, invaders: Invaders, flutter: Flutter, blockpuzzle: BlockPuzzle, nutsbolts: NutsBolts, walljump: WallJump, soccer: Soccer, tugofwar: TugOfWar, gravityrun: GravityRun, golf: Minigolf, simon: Simon, lights: LightsOut, slide: SlidePuzzle, typing: Typing, reaction: Reaction };

/** The tiles that link to every game, used on the overview and on the tools page. */
const SECTIONS: { title: string; ids: GameId[] }[] = [
  { title: "Kartenspiele", ids: ["romme", "wirbel", "poker", "blackjack", "solitaire"] },
  { title: "Brett- & Strategiespiele", ids: ["chess", "chess4", "ladders", "ttt", "c4", "reversi", "dame", "muehle", "dots", "dice", "ships", "gomoku"] },
  { title: "Denken & Wörter", ids: ["blockpuzzle", "nutsbolts", "words", "flags", "geo", "wortle", "sudoku", "math", "pairs", "mines", "lights", "slide", "tiles", "typing"] },
  { title: "Arcade & Geschick", ids: ["hockey", "bricks", "snake", "blocks", "invaders", "flutter", "walljump", "soccer", "tugofwar", "gravityrun", "golf", "simon", "reaction", "rps"] },
];
/** First sentence of the description – the card is for browsing, the game page has the full text. */
const brief = (s: string) => { const m = /^(.{25,}?[.!])\s/.exec(s); return m ? m[1] : s; };
const POPULAR = new Set<GameId>(["chess", "romme", "poker", "wirbel", "blackjack", "c4"]);

import { Cover } from "./covers";
function Tile({ id }: { id: GameId }) {
  const g = GAMES[id];
  return (
    <Link to={g.path} className="mg-card" style={{ "--c": g.color } as CSSProperties}>
      <span className="mg-art" aria-hidden="true"><Cover id={id} /><span className="ico"><g.icon size={22} /></span></span>
      {(g.online || POPULAR.has(id)) && <span className="badge">{g.online ? <><Wifi size={11} /> {t("Online")}</> : "★"}</span>}
      <span className="mg-body">
        <b>{t(g.label)}</b>
        <p>{t(brief(g.text))}</p>
        <span className="mg-chips">{g.tags.split(" · ").filter((x) => x !== "Online").map((x) => <span key={x}>{t(x)}</span>)}</span>
      </span>
    </Link>
  );
}

export function GameTiles({ filter = "all" }: { filter?: GameKind | "all" }) {
  const shown = (ids: GameId[]) => ids.filter((id) => filter === "all" || GAMES[id].kinds.includes(filter));
  const listed = new Set(SECTIONS.flatMap((x) => x.ids));
  const rest = GAME_ORDER.filter((id) => !listed.has(id));
  const sections = [...SECTIONS, ...(rest.length ? [{ title: "Weitere", ids: rest }] : [])].map((x) => ({ ...x, ids: shown(x.ids) })).filter((x) => x.ids.length);
  return (
    <div className="stack">
      {sections.map((x) => (
        <section key={x.title}>
          <div className="mg-sec"><h2>{t(x.title)}</h2><span>{x.ids.length}</span></div>
          <div className="mg-tiles" style={{ marginTop: 10 }}>{x.ids.map((id) => <Tile key={id} id={id} />)}</div>
        </section>
      ))}
    </div>
  );
}

const FILTERS: { id: GameKind | "all"; label: string }[] = [
  { id: "all", label: "Alle" }, { id: "online", label: "Online" }, { id: "duo", label: "Zu zweit" }, { id: "solo", label: "Allein" }, { id: "think", label: "Denken" }, { id: "arcade", label: "Arcade" },
];

/** Sound on/off for all mini games (stored on this device). */
function SoundToggle() {
  const [on, setOn] = useState(soundOn());
  useEffect(() => onSoundChange(setOn), []);
  return (
    <button type="button" className={`mg-sound ${on ? "on" : ""}`} aria-pressed={on} onClick={() => { setSoundOn(!on); if (!on) sfx("tap"); }} title={on ? t("Ton aus") : t("Ton an")}>
      {on ? <Volume2 size={16} /> : <VolumeX size={16} />}<span>{on ? t("Ton an") : t("Ton aus")}</span>
    </button>
  );
}

type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };
const isAppleTouch = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const fsElement = () => document.fullscreenElement ?? (document as FsDoc).webkitFullscreenElement ?? null;

/** Fullscreen for a game: the real Fullscreen API where the browser has it, otherwise (iPhone) the stage
 *  covers the whole window. Overlays that are portalled to <body> use `portalRoot()` so they stay visible. */
function useFullscreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  // touch devices: games open window-filling right away (the field is never below the fold); the button leaves it
  const [fake, setFake] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches);
  const leaving = useRef(false);
  useEffect(() => {
    const on = () => {
      const now = !!fsElement() && fsElement() === ref.current;
      // a touch gesture ended fullscreen without the button: keep the game big (window-filling) instead
      setFull((was) => { if (was && !now && !leaving.current && matchMedia("(pointer: coarse)").matches) setFake(true); return now; });
      leaving.current = false;
    };
    document.addEventListener("fullscreenchange", on); document.addEventListener("webkitfullscreenchange", on);
    return () => { document.removeEventListener("fullscreenchange", on); document.removeEventListener("webkitfullscreenchange", on); };
  }, []);
  useEffect(() => {
    if (!fake) return;
    document.body.classList.add("mg-full-on");
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setFake(false); };
    window.addEventListener("keydown", key);
    return () => { document.body.classList.remove("mg-full-on"); window.removeEventListener("keydown", key); };
  }, [fake]);
  // leaving the page ends it
  useEffect(() => () => { if (fsElement()) void (document.exitFullscreen?.() ?? (document as FsDoc).webkitExitFullscreen?.()); }, []);
  const toggle = useCallback(async () => {
    const el = ref.current as FsEl | null;
    if (!el) return;
    if (full) { leaving.current = true; await (document.exitFullscreen?.() ?? (document as FsDoc).webkitExitFullscreen?.()); return; }
    if (fake) { setFake(false); return; }
    // iPad/iPhone: the browser's own fullscreen ends on almost any swipe (scrolling a side panel is enough),
    // so there the stage simply covers the window and stays until the button is pressed.
    if (isAppleTouch()) { setFake(true); return; }
    try {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: "hide" });
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else throw new Error("no api");
    } catch { setFake(true); }
  }, [full, fake]);
  return { ref, on: full || fake, toggle };
}

export default function Minigames({ game }: { game?: GameId }) {
  if (!game) return <Overview />;
  return <GamePage key={game} game={game} />;
}

function GamePage({ game }: { game: GameId }) {
  const m = GAMES[game], View = VIEWS[game];
  const fs = useFullscreen();
  return (
    <div className="stack app-page mg-page" style={{ "--app-c": m.color } as CSSProperties}>
      <div className="mg-top"><Link to="/minispiele" className="mg-back"><ArrowLeft size={15} />{t("Alle Minispiele")}</Link></div>
      <PageHead eyebrow={t("Minispiele")} title={t(m.label)} text={t(m.text)} />
      <div ref={fs.ref} className={`mg-stage ${fs.on ? "mg-full" : ""}`} style={{ "--app-c": m.color } as CSSProperties}>
        <div className="mg-stage-bar">
          <span className="mg-stage-ico" aria-hidden="true"><m.icon size={18} /></span>
          <b className="mg-stage-title">{t(m.label)}</b>
          <SoundToggle />
          <button type="button" className="mg-fs" onClick={() => void fs.toggle()} aria-pressed={fs.on} title={fs.on ? t("Vollbild beenden") : t("Vollbild")}>
            {fs.on ? <Minimize2 size={16} /> : <Maximize2 size={16} />}<span>{fs.on ? t("Vollbild beenden") : t("Vollbild")}</span>
          </button>
        </div>
        <div className="mg-stage-body">
          <Suspense fallback={<div className="app-skel">{t("Lädt …")}</div>}><View /></Suspense>
        </div>
      </div>
    </div>
  );
}

function Overview() {
  const [filter, setFilter] = useStored<GameKind | "all">("pgl.mg.filter", "all");
  const n = GAME_ORDER.length;
  // safety net: a game left the page locked (overflow hidden / fullscreen flag) – the overview must always scroll
  useEffect(() => { document.body.style.overflow = ""; document.body.classList.remove("mg-full-on"); }, []);
  return (
    <div className="stack app-page" style={{ "--app-c": "#a78bfa" } as CSSProperties}>
      <PageHead eyebrow={t("Spielbegleiter")} title={t("Minispiele")} text={t("{n} kleine Spiele für zwischendurch – allein, zu zweit an einem Gerät oder online mit Freunden über einen Raumcode.").replace("{n}", String(n))} />
      <div className="mg-filter-row">
        <div className="mg-filters" role="group" aria-label={t("Filter")}>
          {FILTERS.map((f) => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{t(f.label)}</button>)}
        </div>
        <SoundToggle />
      </div>
      <GameTiles filter={filter} />
    </div>
  );
}
