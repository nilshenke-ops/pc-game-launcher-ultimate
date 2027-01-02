// What somebody at a sport does, and what the picture knows: written by the world (engine/world-hands.ts, engine/sport.ts), read by the window (ui/Sport.tsx) and the hands.
export const sportIn = { /** the button is down since (time of the server), 0 = not */ since: 0, /** a match is on */ on: false, /** own place in the world and where one looks */ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, /** where one looked when the button went down */ yaw0: 0, /** the mouse turns slower while one aims closely */ slow: 1 };
/** What the picture knows and the window needs. */
export const sportOut: { /** aim for the server, worked out from the eyes */ throwNow: ((held: number) => { a: number; b: number; p: number } | null) | null; /** how well the ball could be struck right now: below 1 = in reach */ reach: number; /** the ball is for me */ mine: boolean; /** narrower view while aiming, 1 = normal */ zoom: number; /** the own stroke (time of the server), until the answer comes */ strike: number; /** the last stroke met the ball: the arm is free again sooner */ hit: boolean; /** eyes at the last own throw */ from: [number, number, number] | null; /** the ball is outside the picture: in this direction (radians, 0 = right, up = positive), null = one sees it */ edge: number | null; /** somebody throws for the hoop from the wrong place */ away: boolean } = { throwNow: null, reach: 9, mine: false, zoom: 1, strike: -9, hit: true, from: null, edge: null, away: false };
/** In a duel: when the picture first showed the green lamp (own clock), and of which go. */
export const duelOut = { key: "", lampAt: 0 };
/** At the fair: sits in a ride with the bar down; swings the hammer since (own clock, ms; 0 = not). */
export const fairOut = { riding: false, lukas: 0 };
export type ArmKind = "" | "ride" | "hammer" | "racket" | "bat" | "volley" | "bow" | "can" | "basket" | "bowl";
/** What the own arms do: which tool, how far drawn or swung back (0 to 1), when they last struck (own clock, ms), and whether the hands are up. */
export const sportArm = { kind: "" as ArmKind, draw: 0, swing: -1e9, high: false, ball: false, gold: false };
/** Basketball: what the picture knows (who has the ball, how wide the green field is) and since when the shot is held. */
export const hoopOut = { has: false, ours: false, mate: false, three: false, half: 0.1, yaw: 0, ball: { x: 0, z: 0 }, /** the shot is held since (time of the server), 0 = not */ since: 0, /** the legs jump by themselves until (own clock) */ jump: 0 };
