import type { GameId } from "../../lib/games-meta";

/* Cover renders (Blender, tools/ninja/make_covers.py): one 3D scene per game on a lit floor in the game's colour. */
const URLS = import.meta.glob("./covers/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

export function Cover({ id }: { id: GameId }) {
  const src = URLS[`./covers/${id}.webp`];
  return src ? <img className="mg-scene" src={src} alt="" loading="lazy" decoding="async" draggable={false} /> : null;
}
