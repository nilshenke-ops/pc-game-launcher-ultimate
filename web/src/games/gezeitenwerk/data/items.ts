// All goods of the game. Names live in the language files under "item.<id>".
export type Phase = "solid" | "liquid" | "gas";
export type ItemKind = "ore" | "material" | "part" | "fluid" | "plant" | "find" | "gear";
/** how the item looks on a belt and in its icon */
export type Shape = "rubble" | "bar" | "plates" | "rods" | "rivets" | "coil" | "gear" | "box" | "drum" | "lens" | "beam" | "motor" | "lamp" | "blocks" | "sack" | "board" | "computer" | "orb" | "vial" | "cell" | "prism" | "core" | "drop" | "cloud" | "leaf" | "log" | "bottle" | "tool" | "pearl" | "rope" | "cloth" | "bowl" | "fork" | "bell" | "chime" | "mirror" | "sail" | "beacon" | "strands";
export interface ItemDef { id: string; phase: Phase; kind: ItemKind; color: string; accent: string; shape: Shape; stack: number; /** worth when donated to the fleet */ value: number }

const d = (id: string, kind: ItemKind, shape: Shape, color: string, accent: string, stack: number, value: number, phase: Phase = "solid"): ItemDef => ({ id, kind, shape, color, accent, stack, value, phase });

export const ITEMS: ItemDef[] = [
  d("rosterz", "ore", "rubble", "#b5583a", "#e39a6c", 100, 1),
  d("gruenspat", "ore", "rubble", "#4b9c86", "#9fe0c4", 100, 1),
  d("muschelkalk", "ore", "rubble", "#d9ccb0", "#fff6e0", 100, 1),
  d("quarzsand", "ore", "sack", "#e2c58d", "#fff0c4", 100, 1),
  d("schwarztorf", "ore", "rubble", "#4b3c35", "#8a6a55", 100, 1),
  d("salzkristall", "ore", "rubble", "#e9f0f4", "#ffffff", 100, 2),
  d("leuchtalgen", "ore", "leaf", "#45c9a0", "#b8ffe4", 100, 2),
  d("mondsilbererz", "ore", "rubble", "#8f9cc4", "#e4ecff", 100, 6),
  d("sole", "fluid", "drop", "#7fc4cc", "#d8f6f6", 1, 1, "liquid"),
  d("schieferoel", "fluid", "drop", "#5a4636", "#a67f55", 1, 1, "liquid"),
  d("glutgas", "fluid", "cloud", "#f2745f", "#ffd0a0", 1, 3, "gas"),
  d("rosteisen", "material", "bar", "#a4705a", "#e0b49a", 100, 2),
  d("gruenkupfer", "material", "bar", "#c98a55", "#7ec2a4", 100, 2),
  d("kalkmoertel", "material", "sack", "#eadfc9", "#b98b45", 100, 4),
  d("glas", "material", "plates", "#bfe6e4", "#ffffff", 100, 4),
  d("torfkoks", "material", "rubble", "#33302f", "#77706a", 100, 4),
  d("blech", "part", "plates", "#9aa7a8", "#dfe8e6", 200, 4),
  d("stab", "part", "rods", "#a79a90", "#e4d8cc", 200, 3),
  d("niete", "part", "rivets", "#b98b45", "#f1cf8c", 500, 1),
  d("draht", "part", "coil", "#d08a4c", "#ffd09a", 500, 1),
  d("zahnrad", "part", "gear", "#b98b45", "#f3d596", 100, 8),
  d("gehaeuse", "part", "box", "#f3e9d7", "#b98b45", 100, 14),
  d("spule", "part", "coil", "#b8623a", "#f3e9d7", 100, 10),
  d("laufwerk", "part", "motor", "#0f5560", "#b98b45", 50, 36),
  d("linse", "part", "lens", "#a7dfe6", "#b98b45", 100, 16),
  d("schwarzstahl", "material", "bar", "#4a5560", "#94a5b4", 100, 6),
  d("traeger", "part", "beam", "#55616c", "#a7b8c6", 100, 20),
  d("tidenmotor", "part", "motor", "#f2745f", "#f3e9d7", 50, 110),
  d("signallampe", "part", "lamp", "#f0b45c", "#fff1c9", 50, 50),
  d("leichtoel", "fluid", "drop", "#e7b34c", "#ffe9ae", 1, 2, "liquid"),
  d("teer", "fluid", "drop", "#2d2a2c", "#7c6f72", 1, 1, "liquid"),
  d("harz", "material", "blocks", "#d9822f", "#ffcf8a", 100, 8),
  d("lauge", "fluid", "drop", "#b6e3a8", "#f2ffe4", 1, 2, "liquid"),
  d("dichtmasse", "material", "sack", "#3c5a60", "#8fb7b9", 100, 12),
  d("druckgehaeuse", "part", "drum", "#0e3b43", "#b98b45", 50, 120),
  d("schaltplatte", "part", "board", "#1f7f6c", "#f3d596", 100, 24),
  d("rechenwerk", "part", "computer", "#f3e9d7", "#7be0c3", 25, 240),
  d("mondsilber", "material", "bar", "#c5cfee", "#ffffff", 100, 30),
  d("leuchtextrakt", "material", "vial", "#7be0c3", "#e4fff6", 100, 16),
  d("glutzelle", "part", "cell", "#f2745f", "#ffe0a8", 25, 420),
  d("prisma", "part", "prism", "#cfd8ff", "#7be0c3", 25, 300),
  d("leuchtfeuerkern", "part", "core", "#fff0c2", "#f2745f", 5, 3000),
  d("seegras", "plant", "leaf", "#5c9d6a", "#a9dc9c", 200, 1),
  d("farnwedel", "plant", "leaf", "#3fa38b", "#8ff0cf", 200, 1),
  d("kelpholz", "plant", "log", "#6d5a3a", "#a89a60", 200, 1),
  d("salzbluete", "plant", "leaf", "#f1b7c0", "#ffffff", 100, 2),
  d("schwammholz", "plant", "log", "#d98e6c", "#f7d0b2", 200, 1),
  d("perle", "find", "pearl", "#f2e6ee", "#ffffff", 50, 60),
  d("wrackteil", "find", "gear", "#6e6a5e", "#c2a56a", 50, 30),
  d("flaschenpost", "find", "bottle", "#7fb8a0", "#f3e9d7", 50, 20),
  d("handpickel", "gear", "tool", "#b98b45", "#f3e9d7", 1, 5),
  d("laterne", "gear", "lamp", "#f0b45c", "#fff1c9", 1, 5),
  d("harpunenseil", "gear", "tool", "#f2745f", "#f3e9d7", 1, 40),
  d("segelschirm", "gear", "tool", "#f3e9d7", "#f2745f", 1, 60),
  d("taucherglocke", "gear", "drum", "#b98b45", "#bfe6e4", 1, 60),
  d("druckanzug", "gear", "drum", "#0e3b43", "#f2745f", 1, 200),
  d("schlickschuhe", "gear", "tool", "#0f5560", "#7be0c3", 1, 20),
  d("echolot", "gear", "tool", "#7be0c3", "#0e3b43", 1, 40),
  d("klangstab", "gear", "tool", "#c5cfee", "#b98b45", 1, 40),
  d("farbspritze", "gear", "tool", "#f2745f", "#7be0c3", 1, 20),
  // sail works, bell works, light works: always added at the end, belts remember goods by their place in this list
  d("faser", "material", "strands", "#a9b98a", "#d8c9a6", 200, 2), d("tau", "part", "rope", "#c2a878", "#8a6f4c", 100, 6), d("segeltuch", "part", "cloth", "#e6dcc2", "#b98b45", 100, 9), d("oeltuch", "part", "cloth", "#1d5a63", "#e6dcc2", 100, 22), d("takelage", "part", "rope", "#8a6f4c", "#b98b45", 50, 34), d("drachensegel", "part", "sail", "#efe4cf", "#144f59", 25, 260),
  d("glockenbronze", "material", "bar", "#a9793f", "#e3b972", 100, 6), d("klangschale", "part", "bowl", "#b98645", "#efcf8e", 100, 14), d("stimmgabel", "part", "fork", "#c79a58", "#f3dca8", 100, 8), d("glocke", "part", "bell", "#a9793f", "#efe4cf", 50, 48), d("resonator", "part", "chime", "#b98645", "#7be0c3", 50, 90), d("glockenspiel", "part", "chime", "#c79a58", "#efe4cf", 10, 520),
  d("klarglas", "material", "plates", "#d6f1ee", "#ffffff", 100, 9), d("spiegel", "part", "mirror", "#dfe9ee", "#b98b45", 100, 16), d("lichtfaden", "part", "strands", "#bff3ea", "#ffffff", 200, 5), d("stufenlinse", "part", "lens", "#c4eef0", "#76563d", 50, 52), d("leuchtglas", "material", "plates", "#5fd3b0", "#9aeed4", 100, 30), d("scheinwerfer", "part", "beacon", "#efe4cf", "#b98b45", 10, 480),
];
export const ITEM_INDEX: Record<string, number> = Object.fromEntries(ITEMS.map((i, n) => [i.id, n]));
export const item = (id: string): ItemDef => { const i = ITEMS[ITEM_INDEX[id]]; if (!i) throw new Error(`unknown item ${id}`); return i; };
export const isFluid = (id: string) => item(id).phase !== "solid";
export const RAW_NODE_ITEMS = ["rosterz", "gruenspat", "muschelkalk", "quarzsand", "schwarztorf", "salzkristall", "mondsilbererz"] as const;
