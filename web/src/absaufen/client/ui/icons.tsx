// Own line icons in one style: thick rounded strokes like cut tin. No emoji, no icon font.
import type { ReactNode } from "react";
import type { EmoteId, GameId, ItemId } from "../../shared/balance";

const S = ({ children, size = 32, label }: { children: ReactNode; size?: number; label?: string }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>{children}</svg>
);
const f = { fill: "currentColor", stroke: "none" };

const ITEM: Record<ItemId, ReactNode> = {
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
  hat: <><path d="M6 19c0-7 4-10 10-10s10 3 10 10" /><path d="M4 22c6-3 18-3 24 0-2 3-22 3-24 0z" /><path d="M16 12v4M14 14h4" /></>,
};
export const ItemIcon = ({ id, size }: { id: ItemId; size?: number }) => <S size={size}>{ITEM[id]}</S>;

const GAME: Record<GameId, ReactNode> = {
  boiler: <><path d="M8 27V13a8 8 0 0 1 16 0v14z" /><circle cx="16" cy="16" r="4" /><path d="M16 16l2-2M12 5l-1-2M20 5l1-2" /></>,
  cannon: <><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="3" {...f} /><path d="M16 4v9M16 19v9M4 16h9M19 16h9" /></>,
  slots: <><rect x="4" y="7" width="20" height="18" rx="3" /><path d="M10 12v8M14 12v8M18 12v8M24 18h4V9" /><circle cx="28" cy="7" r="1.8" {...f} /></>,
  crabs: <><ellipse cx="16" cy="19" rx="8" ry="5.5" /><path d="M9 15C5 14 4 10 6 7M23 15c4-1 5-5 3-8M13 14v-3M19 14v-3M9 23l-3 3M23 23l3 3" /></>,
  allin: <><path d="M6 27h20" /><path d="M9 27v-6h14v6" /><path d="M11 21v-4a5 5 0 0 1 10 0v4" /><path d="M16 3v5M7 7l3 3M25 7l-3 3" /></>,
  dice: <><rect x="5" y="5" width="22" height="22" rx="5" /><circle cx="11" cy="11" r="2" {...f} /><circle cx="21" cy="21" r="2" {...f} /><circle cx="16" cy="16" r="2" {...f} /></>,
  chests: <><path d="M5 15c0-5 3-7 11-7s11 2 11 7v11H5z" /><path d="M5 16h22" /><rect x="13" y="14" width="6" height="6" rx="1.5" /></>,
  blackjack: <><rect x="5" y="7" width="12" height="18" rx="2.5" /><path d="M17 10l8 2-3 16-10-2" /><path d="M11 13v6" /></>,
};
export const GameIcon = ({ id, size }: { id: GameId; size?: number }) => <S size={size}>{GAME[id]}</S>;

const EMOTE: Record<EmoteId, ReactNode> = {
  wave: <><circle cx="13" cy="9" r="4.5" /><path d="M13 14v9M13 17l-6 4M13 17l8-3 3-7M13 23l-4 6M13 23l4 6" /></>,
  cheer: <><circle cx="16" cy="10" r="4.5" /><path d="M16 15v8M16 18L8 9M16 18l8-9M16 23l-4 6M16 23l4 6" /></>,
  facepalm: <><circle cx="16" cy="10" r="5" /><path d="M16 15v9M16 19l7-3-5-5M16 19l-6 5M16 24l-4 5M16 24l4 5" /></>,
  beg: <><circle cx="13" cy="9" r="4.5" /><path d="M13 14v8M13 17l8-2M13 19l8-4M13 22h7v6M13 22l-4 6h7" /></>,
  dance: <><circle cx="16" cy="8" r="4.5" /><path d="M16 13l-2 9M15 16l-8-3M15 16l8 3 3-5M14 22l-6 4M14 22l7 2-1 5" /></>,
  point: <><circle cx="10" cy="9" r="4.5" /><path d="M10 14v9M10 17h15M21 13l4 4-4 4M10 23l-4 6M10 23l4 6" /></>,
  cry: <><circle cx="16" cy="16" r="11" /><path d="M11 13h2M19 13h2M11 22c3-3 7-3 10 0M12 16v4M20 16v4" /></>,
  salute: <><circle cx="15" cy="10" r="4.5" /><path d="M15 15v8M15 18l8-3-5-7M15 18l-5 5M15 23l-3 6M15 23l3 6M9 6h12" /></>,
};
export const EmoteIcon = ({ id, size }: { id: EmoteId; size?: number }) => <S size={size}>{EMOTE[id]}</S>;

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
  smile: <><circle cx="16" cy="16" r="11" /><path d="M11 13v.01M21 13v.01M11 19c3 4 7 4 10 0" /></>,
  mic: <><rect x="12" y="4" width="8" height="14" rx="4" /><path d="M7 15a9 9 0 0 0 18 0M16 24v4" /></>,
  chat: <path d="M5 7h22v14H15l-6 6v-6H5z" />,
  ping: <><path d="M16 29C9 21 7 17 7 13a9 9 0 0 1 18 0c0 4-2 8-9 16z" /><circle cx="16" cy="13" r="3" {...f} /></>,
  crown: <path d="M5 24V10l6 5 5-9 5 9 6-5v14z" />,
  check: <path d="M6 17l7 7L26 8" />,
  buoy: <><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="5" /><path d="M7.500 7.500l5 5M24.500 7.500l-5 5M7.500 24.500l5-5M24.500 24.500l-5-5" /></>,
  qr: <><rect x="5" y="5" width="8" height="8" rx="1" /><rect x="19" y="5" width="8" height="8" rx="1" /><rect x="5" y="19" width="8" height="8" rx="1" /><path d="M19 19h3v3M27 19v.01M19 27h.01M23 27h4v-4" /></>,
  link: <><path d="M13 19l6-6" /><path d="M15 9l3-3a5.600 5.600 0 0 1 8 8l-3 3M17 23l-3 3a5.600 5.600 0 0 1-8-8l3-3" /></>,
  sound: <><path d="M5 13v6h5l7 6V7l-7 6zM22 12c2 2 2 6 0 8M25 8c5 5 5 11 0 16" /></>,
  mute: <><path d="M5 13v6h5l7 6V7l-7 6zM22 13l6 6M28 13l-6 6" /></>,
  door: <><path d="M8 28V4h13v24M4 28h24" /><path d="M17 16v.01" /></>,
  mark: <><circle cx="16" cy="16" r="11" /><path d="M16 9v14M11 12c3 3 7 3 10 0" /></>,
};

/** Shapes for the colour aid: every selectable colour also has its own symbol. */
export const Shape = ({ n, size = 18 }: { n: number; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    {[<circle key="a" cx="10" cy="10" r="7" />, <path key="b" d="M10 2l8 15H2z" />, <path key="c" d="M10 1l2.600 6 6.400.600-4.900 4.300 1.500 6.300-5.600-3.400-5.600 3.400 1.500-6.300L1 7.600 7.400 7z" />, <rect key="d" x="3" y="3" width="14" height="14" rx="2" />, <path key="e" d="M10 1l9 9-9 9-9-9z" />, <path key="f" d="M8 2h4v6h6v4h-6v6H8v-6H2V8h6z" />, <path key="g" d="M10 3a7 7 0 1 0 0 14A9 9 0 0 1 10 3z" />, <path key="h" d="M2 4h16l-8 13z" />][n % 8]}
  </svg>
);
export const Suit = ({ n, size = 20 }: { n: number; size?: number }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true">
    {[<path key="a" d="M0 9L-10 0A10 10 0 0 1 10 0z" />, <path key="b" d="M0-7V9M-5-3H5M-8 2a8 8 0 0 0 16 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />, <path key="c" d="M0-10l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />, <path key="d" d="M-10 0C-6-7 2-7 5-1l5-5v12L5 1C2 7-6 7-10 0z" />][n]}
  </svg>
);
