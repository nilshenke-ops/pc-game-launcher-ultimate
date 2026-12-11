// Mini games (3.79): overview at /minispiele and one page per game. Each game is its own
// component; this file gives them the shared page frame (title, accent colour, back link).
import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Volume2, VolumeX, Wifi } from "lucide-react";
import { t } from "../../lib/i18n";
import { PageHead } from "../../components/ui";
import { GAMES, GAME_ORDER, type GameId, type GameKind } from "../../lib/games-meta";
import { onSoundChange, setSoundOn, sfx, soundOn } from "./fx";
import { useStored } from "./shared";
import "../apps.css";
import "./minigames.css";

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

const VIEWS: Record<GameId, React.ComponentType> = { ttt: TicTacToe, flags: FlagQuiz, c4: ConnectFour, rps: RockPaper, pairs: Pairs, snake: SnakeGame, tiles: Tiles, mines: Minesweeper,
  reversi: Reversi, ships: Battleship, sudoku: Sudoku, math: MathSprint, hockey: AirHockey, bricks: Breakout,
  chess: Chess, dame: Checkers, muehle: Muehle, solitaire: Solitaire, dots: DotsBoxes, dice: DiceBlock, words: WordGuess, poker: Poker, blackjack: Blackjack };

/** The tiles that link to every game, used on the overview and on the tools page. */
export function GameTiles({ filter = "all" }: { filter?: GameKind | "all" }) {
  return (
    <div className="apps-grid mg-tiles">
      {GAME_ORDER.filter((id) => filter === "all" || GAMES[id].kinds.includes(filter)).map((id) => { const g = GAMES[id]; return (
        <Link key={id} to={g.path} className="apps-tile mg-tile" style={{ "--app-c": g.color } as CSSProperties}>
          <span className="apps-ico"><g.icon size={22} /></span>
          <b>{t(g.label)}</b>
          <p>{t(g.text)}</p>
          <span className="mg-tags">{g.online && <Wifi size={13} />}{t(g.tags)}</span>
        </Link>
      ); })}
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

export default function Minigames({ game }: { game?: GameId }) {
  if (!game) return <Overview />;
  const m = GAMES[game], View = VIEWS[game];
  return (
    <div className="stack app-page mg-page" style={{ "--app-c": m.color } as CSSProperties}>
      <div className="mg-top"><Link to="/minispiele" className="mg-back"><ArrowLeft size={15} />{t("Alle Minispiele")}</Link><SoundToggle /></div>
      <PageHead eyebrow={t("Minispiele")} title={t(m.label)} text={t(m.text)} />
      <Suspense fallback={<div className="app-skel">{t("Lädt …")}</div>}><View /></Suspense>
    </div>
  );
}

function Overview() {
  const [filter, setFilter] = useStored<GameKind | "all">("pgl.mg.filter", "all");
  const n = GAME_ORDER.length;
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
