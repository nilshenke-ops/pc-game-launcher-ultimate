// Writes blender/park.json: the numbers of the rides and roads as the game knows them, so that models and collisions can never differ.
import { build } from "esbuild";
import { writeFileSync } from "node:fs";
const src = `export * from "./rides"; export * from "./park"; export * as EX from "./wild"; export * as LA from "./lands"; export { COURTS, GROUND, RALLY, LANE, PINS, ARCHERY, BASKET, CANS, basketSpot, STACKS } from "./sport"; export { HOUSES, HARBOUR } from "./level"; export { CITY_HOUSES, ROOMS } from "./city";`, dir = new URL("../src/absaufen/shared/", import.meta.url).pathname;
const r = await build({ stdin: { contents: src, resolveDir: dir, loader: "ts" }, bundle: true, write: false, format: "esm" });
const m = await import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].contents).toString("base64"));
const track = (t, step) => { const n = Math.round(t.length / step), out = []; for (let i = 0; i < n; i++) { const q = t.spot((i * t.length) / n, { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, roll: 0 }), l = Math.hypot(q.dx, q.dy, q.dz); out.push([q.x, q.y, q.z, q.dx / l, q.dy / l, q.dz / l, q.roll].map((v) => +v.toFixed(4))); } return out; };
const { WHEEL, TOWER, CABLE, CAROUSEL, COASTER, FLUME, SHIP, KRAKEN, STATIONS, FENCES, COASTER_POSTS, FLUME_POSTS, PARK_GATE } = m;
writeFileSync(new URL("./blender/park.json", import.meta.url), JSON.stringify({ WHEEL, TOWER, CABLE, CAROUSEL, COASTER, FLUME, SHIP, KRAKEN, STATIONS, FENCES, COASTER_POSTS, FLUME_POSTS, PARK_GATE, coaster: track(m.COASTER_TRACK, 0.95), flume: track(m.FLUME_TRACK, 0.95) }) + "\n");
writeFileSync(new URL("./blender/wood.json", import.meta.url), JSON.stringify(m.EX) + "\n");
writeFileSync(new URL("./blender/lands.json", import.meta.url), JSON.stringify(m.LA) + "\n");
writeFileSync(new URL("./blender/sport.json", import.meta.url), JSON.stringify({ COURTS: m.COURTS, GROUND: m.GROUND, RALLY: m.RALLY, LANE: m.LANE, PINS: m.PINS, ARCHERY: m.ARCHERY, BASKET: m.BASKET, CANS: m.CANS, spots: [0, 1, 2, 3, 4].map(m.basketSpot) }) + "\n");
writeFileSync(new URL("./blender/houses.json", import.meta.url), JSON.stringify({ old: m.HOUSES, town: m.CITY_HOUSES, rooms: m.ROOMS, touch: m.HARBOUR.touch }) + "\n");
console.log("park.json", COASTER_POSTS.length, "+", FLUME_POSTS.length, "posts,", m.PARK_SOLID.length, "solid boxes");
