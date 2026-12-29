// Own line icons in one style: thick rounded strokes like cut tin. No emoji, no icon font.
import type { ReactNode } from "react";
import type { EmoteId, GameId, OfferId } from "../../shared/balance";

const S = ({ children, size = 32, label }: { children: ReactNode; size?: number; label?: string }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>{children}</svg>
);
const f = { fill: "currentColor", stroke: "none" };

const ITEM: Record<OfferId, ReactNode> = {
  grate: <><path d="M5 16h19" /><path d="M10 11v10M15 10v12M20 11v10" /><path d="M24 16l4-5v10z" {...f} /><circle cx="5.5" cy="16" r="2.5" {...f} /></>,
  pump: <><path d="M8 27V13h10v14z" /><path d="M13 13V5M8 5h10" /><path d="M18 19h6v5" /><path d="M24 28v.01" /></>,
  police: <><path d="M8 4h12l5 5v19H8z" /><path d="M20 4v5h5M12 14h9M12 18h9" /><circle cx="15" cy="24" r="1.6" {...f} /></>,
  hook: <><path d="M12 5v13a5 5 0 1 1-8 0" /><path d="M20 5v13a5 5 0 1 0 8 0" /><path d="M12 5h8" /></>,
  lock: <><rect x="6" y="14" width="20" height="14" rx="3" /><path d="M10 14v-4a6 6 0 0 1 12 0v4M16 20v3" /></>,
  whistle: <><circle cx="12" cy="19" r="7" /><path d="M12 12h16v5h-9" /><circle cx="12" cy="19" r="1.8" {...f} /><path d="M20 4v3M26 4l-2 3" /></>,
  megaphone: <><path d="M5 13v6h5l13 7V6l-13 7z" /><path d="M11 19l2 8M27 13v6" /></>,
  glove: <><path d="M10 28V15l-3-4M10 15V6M15 14V4M20 14V6M24 17v-6M24 17c0 6-2 11-5 11h-9" /></>,
  boots: <><path d="M11 4v14l-5 4v5h20v-5c-5 0-8-2-8-6V4z" /><path d="M6 27h20" /></>,
  bell: <><path d="M7 24c0-12 2-18 9-18s9 6 9 18z" /><path d="M16 6V3" /><circle cx="16" cy="16" r="3.4" /><path d="M5 28h22" /></>,
  bubble: <><circle cx="16" cy="16" r="11" /><path d="M10 13a7 7 0 0 1 4-4" /></>,
  tooth: <><path d="M6 6h20c-1 10-5 18-10 21C11 24 7 16 6 6z" /><path d="M11 11c1 5 2 8 5 11" /></>,
  oyster: <><path d="M4 18c2-9 7-12 12-12s10 3 12 12" /><path d="M4 18h24c-2 6-7 9-12 9S6 24 4 18z" /><circle cx="16" cy="17" r="3.4" {...f} /></>,
  eel: <><path d="M4 22c4 0 4-8 8-8s4 8 8 8 4-6 7-9" /><circle cx="27" cy="11" r="2.2" {...f} /><path d="M14 4l-3 5h5l-3 5" /></>,
  hourglass: <><path d="M8 4h16M8 28h16M10 4c0 7 6 8 6 12S10 21 10 28M22 4c0 7-6 8-6 12s6 5 6 12" /><path d="M13 26h6l-3-4z" {...f} /></>,
  fizz: <><path d="M10 12h12l-1.500 16h-9z" /><path d="M10 12V8h12v4M14 8V4h4v4" /><path d="M14 17v.01M18 20v.01M15 23v.01" /></>,
  harpoon: <><path d="M4 28L24 8" /><path d="M28 4l-9 3 6 6z" {...f} /><path d="M9 17l6 6" /></>,
  camera: <><rect x="4" y="10" width="24" height="16" rx="3" /><path d="M11 10l2-4h6l2 4" /><circle cx="16" cy="18" r="4.500" /><path d="M24 14v.01" /></>,
  mic: <><rect x="17" y="3" width="10" height="12" rx="5" transform="rotate(40 22 9)" /><path d="M16 15L5 27" /><path d="M5 9v6M9 6v5" /></>,
  crate: <><path d="M5 11h22v16H5z" /><path d="M5 11l3-6h16l3 6M5 19h22" /><path d="M14 16h4" /></>,
  figure: <><circle cx="17" cy="8" r="4" /><path d="M17 12c-5 2-7 7-5 11 1 3 5 5 10 5M17 12c4 2 5 5 4 9M12 6c-3 1-4 4-3 7" /></>,
  jelly: <><path d="M6 16c0-7 4-11 10-11s10 4 10 11z" /><path d="M10 16c0 4-2 5-1 10M16 16c0 5-1 6 0 11M22 16c0 4 2 5 1 10" /><path d="M13 11v.01M19 11v.01" /></>,
  rat: <><path d="M5 22c0-6 5-10 11-10 5 0 9 3 11 8l-3 3H8" /><circle cx="19" cy="10" r="3.200" /><path d="M23 18v.01M8 23c-4 0-4 5 1 5h8" /></>,
  paddle: <><path d="M5 27l12-12" /><rect x="15" y="3" width="10" height="15" rx="5" transform="rotate(45 20 10)" /></>,
  amp: <><path d="M5 27L13 9l5 9 3-5 6 14z" /><path d="M20 4v5M17.500 6.500h5" /></>,
  hubris: <><path d="M5 24V10l6 5 5-9 5 9 6-5v14z" /><path d="M5 28h22" /></>,
  insure: <><path d="M16 4l10 4v7c0 7-4 11-10 13C10 26 6 22 6 15V8z" /><path d="M11 16l4 4 6-8" /></>,
  lucky: <><path d="M4 9h24v5a2.500 2.500 0 0 0 0 5v5H4v-5a2.500 2.500 0 0 0 0-5z" /><path d="M16 12l1.300 2.700 3 .3-2.200 2 .7 3-2.800-1.600L13.200 20l.7-3-2.200-2 3-.3z" {...f} /></>,
  hat: <><path d="M6 19c0-7 4-10 10-10s10 3 10 10" /><path d="M4 22c6-3 18-3 24 0-2 3-22 3-24 0z" /><path d="M16 12v4M14 14h4" /></>,
};
export const ItemIcon = ({ id, size }: { id: OfferId; size?: number }) => <S size={size}>{ITEM[id]}</S>;

const GAME: Record<GameId, ReactNode> = {
  boiler: <><path d="M8 27V13a8 8 0 0 1 16 0v14z" /><circle cx="16" cy="16" r="4" /><path d="M16 16l2-2M12 5l-1-2M20 5l1-2" /></>,
  cannon: <><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="3" {...f} /><path d="M16 4v9M16 19v9M4 16h9M19 16h9" /></>,
  slots: <><rect x="4" y="7" width="20" height="18" rx="3" /><path d="M10 12v8M14 12v8M18 12v8M24 18h4V9" /><circle cx="28" cy="7" r="1.8" {...f} /></>,
  crabs: <><ellipse cx="16" cy="19" rx="8" ry="5.5" /><path d="M9 15C5 14 4 10 6 7M23 15c4-1 5-5 3-8M13 14v-3M19 14v-3M9 23l-3 3M23 23l3 3" /></>,
  allin: <><path d="M6 27h20" /><path d="M9 27v-6h14v6" /><path d="M11 21v-4a5 5 0 0 1 10 0v4" /><path d="M16 3v5M7 7l3 3M25 7l-3 3" /></>,
  dice: <><rect x="5" y="5" width="22" height="22" rx="5" /><circle cx="11" cy="11" r="2" {...f} /><circle cx="21" cy="21" r="2" {...f} /><circle cx="16" cy="16" r="2" {...f} /></>,
  chests: <><path d="M5 15c0-5 3-7 11-7s11 2 11 7v11H5z" /><path d="M5 16h22" /><rect x="13" y="14" width="6" height="6" rx="1.5" /></>,
  roulette: <><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="6.500" /><path d="M16 4v5.500M16 22.500V28M4 16h5.500M22.500 16H28" /><circle cx="22" cy="9" r="1.800" {...f} /></>,
  helm: <><circle cx="16" cy="16" r="8" /><circle cx="16" cy="16" r="2" {...f} /><path d="M16 3v10M16 19v10M3 16h10M19 16h10M7 7l7 7M18 18l7 7M25 7l-7 7M14 18l-7 7" /></>,
  baccarat: <><rect x="4" y="6" width="10" height="15" rx="2" /><rect x="18" y="11" width="10" height="15" rx="2" /><path d="M9 11v5M23 16v5" /></>,
  poker: <><path d="M6 24L4 10l6-1M10 25V8h7v17zM17 9l6-1 3 15-9 2" /></>,
  crossing: <><path d="M7 20h18l-3 6H10z" /><path d="M16 20V6l7 9h-7" /><path d="M3 12h5M3 7h8M26 7h3" /></>,
  keno: <><circle cx="9" cy="9" r="4" /><circle cx="23" cy="9" r="4" {...f} /><circle cx="9" cy="23" r="4" {...f} /><circle cx="23" cy="23" r="4" /></>,
  tower: <><path d="M9 28V8l7-5 7 5v20z" /><path d="M9 14h14M9 21h14" /><path d="M16 24v.01M16 17v.01M16 10v.01" /></>,
  plinko: <><path d="M16 7v.01M11 13v.01M21 13v.01M6 19v.01M16 19v.01M26 19v.01" strokeWidth="4" /><path d="M4 26h24" /><circle cx="13.500" cy="16" r="1.500" {...f} /></>,
  depth: <><path d="M16 3v14" /><path d="M12 17h8l-2 9h-4z" {...f} /><path d="M4 8h5M4 14h3M4 20h5M4 26h3" /></>,
  craps: <><rect x="4" y="12" width="13" height="13" rx="3" /><path d="M15 9l8-4 6 11-8 4" /><circle cx="8.500" cy="16.500" r="1.500" {...f} /><circle cx="12.500" cy="20.500" r="1.500" {...f} /></>,
  mines: <><circle cx="16" cy="17" r="8" /><path d="M16 9V4M8 11L5 8M24 11l3-3M8 23l-3 3M24 23l3 3" /><circle cx="13" cy="14" r="1.600" {...f} /></>,
  blackjack: <><rect x="5" y="7" width="12" height="18" rx="2.5" /><path d="M17 10l8 2-3 16-10-2" /><path d="M11 13v6" /></>,
};
export const GameIcon = ({ id, size }: { id: GameId; size?: number }) => <S size={size}>{GAME[id]}</S>;

const EMOTE: Record<EmoteId, ReactNode> = {
  wave: <><circle cx="13" cy="9" r="4.5" /><path d="M13 14v9M13 17l-6 4M13 17l8-3 3-7M13 23l-4 6M13 23l4 6" /></>,
  cheer: <><circle cx="16" cy="10" r="4.5" /><path d="M16 15v8M16 18L8 9M16 18l8-9M16 23l-4 6M16 23l4 6" /></>,
  clap: <><path d="M9 26l-4-8 3-1 3 4-3-12 3-1 4 10" /><path d="M23 26l4-8-3-1-3 4 3-12-3-1-4 10" /><path d="M16 4v3M11 3l1 3M21 3l-1 3" /></>,
  thumbs: <><path d="M5 15h5v12H5z" /><path d="M10 16l5-11c3 0 4 2 3 5l-1 4h8c2 0 3 2 2 4l-2 7c-1 2-2 2-4 2H10" /></>,
  no: <><circle cx="16" cy="15" r="8" /><path d="M13 14v.01M19 14v.01M13 19h6" /><path d="M4 11c-2 3-2 6 0 9M28 11c2 3 2 6 0 9" /></>,
  shrug: <><circle cx="16" cy="9" r="4.500" /><path d="M16 14v9M16 17l-6 2-2-6M8 13H4M16 17l6 2 2-6M24 13h4M16 23l-4 6M16 23l4 6" /></>,
  laugh: <><circle cx="16" cy="16" r="11" /><path d="M10 12l3 1.500-3 1.500M22 12l-3 1.500 3 1.500" /><path d="M10 18h12c0 7-12 7-12 0z" {...f} /></>,
  bow: <><circle cx="8" cy="15" r="4.500" /><path d="M13 14h9l1 15M22 14l-7 6M18 29h8" /></>,
  pray: <><path d="M16 5v20M16 5c-3 5-5 9-5 14l-4 4 4 5 5-3M16 5c3 5 5 9 5 14l4 4-4 5-5-3" /></>,
  trumpet: <><path d="M3 13v4l17 1 7 6V6l-7 6z" /><path d="M8 13V9M12 12V8M16 12V8" /><path d="M9 17c0 6 9 6 9 1" /></>,
  sit: <><circle cx="13" cy="7" r="4.500" /><path d="M13 12v9h9v8M13 15l6 4" /><path d="M6 14v15M6 24h7" /></>,
  highfive: <><path d="M14 27L5 20l3-3 3 2-2-10 3 0 2 7V6l3 0v11" /><path d="M19 27l8-6-1-10-3 0-1 6" /><path d="M20 3l1 3M26 4l-2 3M29 8l-3 1" /></>,
  hug: <><circle cx="11" cy="9" r="4.500" /><circle cx="21" cy="9" r="4.500" /><path d="M8 14c-3 5-2 10 0 15M24 14c3 5 2 10 0 15M8 18c5 4 11 4 16 0M8 23c5-3 11-3 16 0" /></>,
  rps: <><circle cx="8" cy="12" r="5" /><path d="M20 4l8 3-3 10-8-3z" /><path d="M9 28l11-7M9 21l11 7" /><circle cx="7" cy="20" r="2" /><circle cx="7" cy="29" r="2" /></>,
  facepalm: <><circle cx="16" cy="10" r="5" /><path d="M16 15v9M16 19l7-3-5-5M16 19l-6 5M16 24l-4 5M16 24l4 5" /></>,
  beg: <><circle cx="13" cy="9" r="4.5" /><path d="M13 14v8M13 17l8-2M13 19l8-4M13 22h7v6M13 22l-4 6h7" /></>,
  dance: <><circle cx="16" cy="8" r="4.5" /><path d="M16 13l-2 9M15 16l-8-3M15 16l8 3 3-5M14 22l-6 4M14 22l7 2-1 5" /></>,
  point: <><circle cx="10" cy="9" r="4.5" /><path d="M10 14v9M10 17h15M21 13l4 4-4 4M10 23l-4 6M10 23l4 6" /></>,
  cry: <><circle cx="16" cy="16" r="11" /><path d="M11 13h2M19 13h2M11 22c3-3 7-3 10 0M12 16v4M20 16v4" /></>,
  salute: <><circle cx="15" cy="10" r="4.5" /><path d="M15 15v8M15 18l8-3-5-7M15 18l-5 5M15 23l-3 6M15 23l3 6M9 6h12" /></>,
};
export const EmoteIcon = ({ id, size }: { id: EmoteId; size?: number }) => <S size={size}>{EMOTE[id]}</S>;

export type IconName = keyof typeof UI;
export const Icon = ({ n, size, label }: { n: keyof typeof UI; size?: number; label?: string }) => <S size={size} label={label}>{UI[n]}</S>;
const UI = {
  gear: <><circle cx="16" cy="16" r="5" /><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.500 7.500l3 3M21.500 21.500l3 3M24.500 7.500l-3 3M10.500 21.500l-3 3" /></>,
  close: <path d="M8 8l16 16M24 8L8 24" />,
  jump: <><path d="M16 25V8M9 15l7-7 7 7" /><path d="M8 28h16" /></>,
  crouch: <><path d="M16 5v17M9 15l7 7 7-7" /><path d="M8 28h16" /></>,
  hand: <><path d="M10 28V15l-3-3M10 15V7M15 14V5M20 14V7M24 17v-6M24 17c0 6-2 11-5 11h-9" /></>,
  push: <><path d="M4 16h15M14 10l6 6-6 6" /><path d="M26 6v20" /></>,
  throw: <><circle cx="23" cy="9" r="4" /><path d="M5 26c2-9 7-14 13-15M5 18l0 8 8 0" /></>,
  run: <><path d="M6 10l6 6-6 6M14 10l6 6-6 6M22 10l6 6-6 6" /></>,
  cup: <><path d="M9 11h14l-2 15H11z" /><path d="M16 11l3-7h4" /></>,
  bite: <><path d="M20 6a10 10 0 1 0 6 8a4 4 0 0 1-4-4a4 4 0 0 1-2-4z" /><path d="M12 14v.01M14 20v.01M19 17v.01" /></>,
  moon: <path d="M21 5a12 12 0 1 0 6 19a10 10 0 0 1-6-19z" />,
  heart: <path d="M16 26C6 19 4 14 6 10c2-4 8-4 10 1 2-5 8-5 10-1 2 4 0 9-10 16z" />,
  smile: <><circle cx="16" cy="16" r="11" /><path d="M11 13v.01M21 13v.01M11 19c3 4 7 4 10 0" /></>,
  mic: <><rect x="12" y="4" width="8" height="14" rx="4" /><path d="M7 15a9 9 0 0 0 18 0M16 24v4" /></>,
  chat: <path d="M5 7h22v14H15l-6 6v-6H5z" />,
  ping: <><path d="M16 29C9 21 7 17 7 13a9 9 0 0 1 18 0c0 4-2 8-9 16z" /><circle cx="16" cy="13" r="3" {...f} /></>,
  crown: <path d="M5 24V10l6 5 5-9 5 9 6-5v14z" />,
  check: <path d="M6 17l7 7L26 8" />, bill: <path d="M8 4h16v24l-4-2.500-4 2.500-4-2.500-4 2.500zM12 10h8M12 15h8M12 20h4" />,
  buoy: <><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="5" /><path d="M7.500 7.500l5 5M24.500 7.500l-5 5M7.500 24.500l5-5M24.500 24.500l-5-5" /></>,
  qr: <><rect x="5" y="5" width="8" height="8" rx="1" /><rect x="19" y="5" width="8" height="8" rx="1" /><rect x="5" y="19" width="8" height="8" rx="1" /><path d="M19 19h3v3M27 19v.01M19 27h.01M23 27h4v-4" /></>,
  link: <><path d="M13 19l6-6" /><path d="M15 9l3-3a5.600 5.600 0 0 1 8 8l-3 3M17 23l-3 3a5.600 5.600 0 0 1-8-8l3-3" /></>,
  sound: <><path d="M5 13v6h5l7 6V7l-7 6zM22 12c2 2 2 6 0 8M25 8c5 5 5 11 0 16" /></>,
  mute: <><path d="M5 13v6h5l7 6V7l-7 6zM22 13l6 6M28 13l-6 6" /></>,
  door: <><path d="M8 28V4h13v24M4 28h24" /><path d="M17 16v.01" /></>,
  book: <><path d="M6 5h17a3 3 0 0 1 3 3v19H9a3 3 0 0 1-3-3z" /><path d="M6 24a3 3 0 0 1 3-3h17M11 10h10M11 15h7" /></>,
  star: <path d="M16 3l4 9 9 .8-7 6 2.200 9.200-8.200-5-8.200 5L10 18.800l-7-6 9-.8z" />,
  medal: <><circle cx="16" cy="20" r="8" /><path d="M11 13L7 3h6l3 7 3-7h6l-4 10" /><path d="M16 16v8" /></>,
  map: <><path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z" /><path d="M12 5v19M20 8v19" /></>,
  boat: <><path d="M4 18h24l-4 8H8z" /><path d="M10 18v-6h12v6M3 29c3-2 5-2 8 0 3-2 7-2 10 0 3-2 5-2 8 0" /></>,
  stow: <><path d="M7 13h18l-2 15H9z" /><path d="M11 13a5 5 0 0 1 10 0M16 17v7M13 21l3 3 3-3" /></>,
  note: <><path d="M12 24V7l13-3v17" /><circle cx="9" cy="24" r="3.500" {...f} /><circle cx="22" cy="21" r="3.500" {...f} /></>,
  clock: <><circle cx="16" cy="16" r="12" /><path d="M16 9v7l5 3" /></>,
  repeat: <><path d="M6 14a10 10 0 0 1 18-4l2 3M26 5v8h-8M26 18a10 10 0 0 1-18 4l-2-3M6 27v-8h8" /></>,
  play: <path d="M10 6l16 10-16 10z" {...f} />,
  pause: <><rect x="8" y="6" width="6" height="20" rx="1.500" {...f} /><rect x="18" y="6" width="6" height="20" rx="1.500" {...f} /></>,
  photo: <><rect x="4" y="6" width="24" height="20" rx="2.500" /><path d="M5 23l7-8 5 5 4-4 6 6" /><circle cx="22" cy="12" r="2" {...f} /></>,
  mark: <><circle cx="16" cy="16" r="11" /><path d="M16 9v14M11 12c3 3 7 3 10 0" /></>,
};

/** Shapes for the colour aid: every selectable colour also has its own symbol. */
export const Shape = ({ n, size = 18 }: { n: number; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    {[<circle key="a" cx="10" cy="10" r="7" />, <path key="b" d="M10 2l8 15H2z" />, <path key="c" d="M10 1l2.600 6 6.400.600-4.900 4.300 1.500 6.300-5.600-3.400-5.600 3.400 1.500-6.300L1 7.600 7.400 7z" />, <rect key="d" x="3" y="3" width="14" height="14" rx="2" />, <path key="e" d="M10 1l9 9-9 9-9-9z" />, <path key="f" d="M8 2h4v6h6v4h-6v6H8v-6H2V8h6z" />, <path key="g" d="M10 3a7 7 0 1 0 0 14A9 9 0 0 1 10 3z" />, <path key="h" d="M2 4h16l-8 13z" />, <path key="i" d="M10 18C3 12 1 9 1 6.500A4.500 4.500 0 0 1 10 5a4.500 4.500 0 0 1 9 1.500C19 9 17 12 10 18z" />, <path key="j" d="M5 2h10l4 8-4 8H5l-4-8z" />, <path key="k" d="M2 3h16v5H2zM2 12h16v5H2z" />, <path key="l" d="M4 2h12v3l-5 5 5 5v3H4v-3l5-5-5-5z" />][n % 12]}
  </svg>
);
export const Suit = ({ n, size = 20 }: { n: number; size?: number }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true">
    {[<path key="a" d="M0 9L-10 0A10 10 0 0 1 10 0z" />, <path key="b" d="M0-7V9M-5-3H5M-8 2a8 8 0 0 0 16 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />, <path key="c" d="M0-10l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />, <path key="d" d="M-10 0C-6-7 2-7 5-1l5-5v12L5 1C2 7-6 7-10 0z" />][n]}
  </svg>
);
