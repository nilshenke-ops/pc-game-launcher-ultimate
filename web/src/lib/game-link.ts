// A pasted or shared link to a chess game ("Teilen" on Chess.com or Lichess). Small on purpose: the start of the app needs it.
export type Source = "chesscom" | "lichess";
export interface GameLink { source: Source; id: string; daily?: boolean; /** Players named in the shared text or in the link. */ names?: string[] }
/** The game a pasted text leads to, or null. Chess.com's share text also names both players ("A vs B - https://…"). */
export function gameLink(text: string): GameLink | null {
  const cc = /(?:^|[\s/])(?:www\.)?chess\.com\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?(?:analysis\/)?(?:game\/(live\/|daily\/)?|(live|daily)\/game\/)(\d{4,18})(?![\d])([^\s]*)/i.exec(text);
  if (cc) {
    const user = /[?&]username=([A-Za-z0-9_-]{3,25})/.exec(cc[4])?.[1], vs = /([A-Za-z0-9_-]{3,25})\s+(?:vs\.?|gegen)\s+([A-Za-z0-9_-]{3,25})/i.exec(text), names = [...(user ? [user] : []), ...(vs ? [vs[1], vs[2]] : [])];
    return { source: "chesscom", id: cc[3], ...(/daily/i.test(cc[1] ?? cc[2] ?? "") ? { daily: true } : {}), ...(names.length ? { names } : {}) };
  }
  const li = /(?:^|[\s/])lichess\.org\/([A-Za-z0-9]{8})(?:[A-Za-z0-9]{4})?(?=$|[\s/?#])/.exec(text);
  return li && !/^(?:training|analysis|practice|streamer|patronage|variants?)$/i.test(li[1]) ? { source: "lichess", id: li[1] } : null;
}
