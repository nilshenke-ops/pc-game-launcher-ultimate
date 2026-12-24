// Small side-view pictures of weapons and buoys (buy menu, kill feed, inventory list). They are rendered from the real models
// by tools/nullpegel/icons.mjs and lie ready in public/nullpegel/icons, so nobody has to load 37 models to see a menu.
import { GRENADES, WEAPONS } from "../sim/data";

export const icon = (id: string) => id in WEAPONS || id in GRENADES ? `${import.meta.env.BASE_URL}nullpegel/icons/${id}.webp` : undefined;
