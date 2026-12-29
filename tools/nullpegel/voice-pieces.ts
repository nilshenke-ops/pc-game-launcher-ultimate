// Writes down everything the radio of NULLPEGEL can say, for voice.py:
//   npx esbuild tools/nullpegel/voice-pieces.ts --bundle --platform=node --format=esm --outfile=/tmp/pieces.mjs && node /tmp/pieces.mjs pieces.json
import { writeFileSync } from "node:fs";
import { VOICES, basics, norm, places } from "../../web/src/games/nullpegel/client/speech";
import { MAPS } from "../../web/src/games/nullpegel/sim/map";
import type { MapId } from "../../web/src/games/nullpegel/sim/map";

const pair = (t: string) => [norm(t), t], maps = Object.keys(MAPS) as MapId[];
writeFileSync(process.argv[2], JSON.stringify(Object.fromEntries((["de", "en"] as const).map((l) => [l, { voices: VOICES[l], base: basics(l).map(pair), maps: Object.fromEntries(maps.map((m) => [m, places(m, l).map(pair)])) }]))));
