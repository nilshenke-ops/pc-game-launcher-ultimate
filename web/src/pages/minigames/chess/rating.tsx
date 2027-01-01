// The little round rating icons (brilliant "!!", great "!", best star, excellent thumb, good check, book, ?!, ?, ??),
// drawn here in the colours of the big sites. One 24×24 drawing is used in HTML and inside the board's SVG.
import type { ReactNode } from "react";
import { RATING_COLOR, RATING_SIGN, type Rating } from "../../../lib/chess-rating";

const THUMB = "M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13.17 1 6.59 7.59C6.22 7.95 6 8.45 6 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z";
const STAR = "M12 4.2l2.4 5 5.4.7-4 3.8 1 5.4L12 16.4 7.2 19.1l1-5.4-4-3.8 5.4-.7z";

/** The drawing (a 24×24 box). */
export function ratingGlyph(r: Rating): ReactNode {
  const sign = RATING_SIGN[r];
  return (
    <>
      <circle cx="12" cy="12" r="12" fill={RATING_COLOR[r]} />
      {sign && <text x="12" y="12.6" textAnchor="middle" dominantBaseline="central" fontSize={sign.length > 1 ? 13 : 16} fontWeight="900" fill="#fff" fontFamily="system-ui, sans-serif" letterSpacing="-1">{sign}</text>}
      {r === "only" && <><rect x="5.5" y="10" width="13" height="4.4" rx="1.4" fill="#fff" /><path d="M12 4.4l3.6 4H8.4zM12 19.8l3.6-4H8.4z" fill="#fff" opacity=".55" /></>}
      {r === "best" && <path d={STAR} fill="#fff" />}
      {r === "excellent" && <path d={THUMB} fill="#fff" transform="translate(4.6 4.4) scale(.62)" />}
      {r === "good" && <path d="M6.5 12.6l3.7 3.8 7.3-8.2" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />}
      {r === "book" && <path d="M4.5 7c2.6-.9 5-.6 7.5 1 2.5-1.6 4.9-1.9 7.5-1v10c-2.6-.9-5-.6-7.5 1-2.5-1.6-4.9-1.9-7.5-1zM12 8v10" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />}
    </>
  );
}

export function RatingIcon({ r, size = 20, title }: { r: Rating; size?: number; title?: string }) {
  return <svg className={`chx-ric ${r}`} width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={title ?? r}>{title && <title>{title}</title>}{ratingGlyph(r)}</svg>;
}
