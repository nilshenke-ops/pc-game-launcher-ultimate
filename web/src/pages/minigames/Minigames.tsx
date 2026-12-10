// Mini games (3.79): overview at /minispiele and one page per game. Each game is its own
// component; this file gives them the shared page frame (title, accent colour, back link).
import { lazy, Suspense, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Wifi } from "lucide-react";
import { t } from "../../lib/i18n";
import { PageHead } from "../../components/ui";
import { GAMES, GAME_ORDER, type GameId } from "../../lib/games-meta";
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

const VIEWS: Record<GameId, React.ComponentType> = { ttt: TicTacToe, flags: FlagQuiz, c4: ConnectFour, rps: RockPaper, pairs: Pairs, snake: SnakeGame, tiles: Tiles, mines: Minesweeper };

/** The tiles that link to every game, used on the overview and on the tools page. */
export function GameTiles() {
  return (
    <div className="apps-grid mg-tiles">
      {GAME_ORDER.map((id) => { const g = GAMES[id]; return (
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

export default function Minigames({ game }: { game?: GameId }) {
  if (!game) return (
    <div className="stack app-page" style={{ "--app-c": "#a78bfa" } as CSSProperties}>
      <PageHead eyebrow={t("Spielbegleiter")} title={t("Minispiele")} text={t("Kleine Spiele für zwischendurch – allein, zu zweit an einem Gerät oder online mit Freunden über einen Raumcode.")} />
      <GameTiles />
    </div>
  );
  const m = GAMES[game], View = VIEWS[game];
  return (
    <div className="stack app-page mg-page" style={{ "--app-c": m.color } as CSSProperties}>
      <Link to="/minispiele" className="mg-back"><ArrowLeft size={15} />{t("Alle Minispiele")}</Link>
      <PageHead eyebrow={t("Minispiele")} title={t(m.label)} text={t(m.text)} />
      <Suspense fallback={<div className="app-skel">{t("Lädt …")}</div>}><View /></Suspense>
    </div>
  );
}
