// What came in over the phone's "Teilen" button: a chess game goes straight to the analysis, everything else to the inbox ("An PC senden").
import { gameLink } from "./chess-online";

const KEY = "pgl.chessLink";
export const sharedTo = (text: string) => (gameLink(text) ? "#/schach" : "#/inbox");
/** Keeps the shared text for the page it belongs to and returns that page. */
export function keepShared(text: string): string {
  const to = sharedTo(text); sessionStorage.setItem(to === "#/inbox" ? "pgl.share" : KEY, text.slice(0, 4000));
  if (to !== "#/inbox") localStorage.setItem("pgl.mg.ch.tab", JSON.stringify("analyse"));
  return to;
}
/** The chess link that was shared – once. */
export function takeChessLink(): string | null { try { const x = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); return x; } catch { return null; } }
