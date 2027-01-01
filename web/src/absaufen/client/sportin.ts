// What somebody at a sport does with mouse, finger, keys or controller; written by the window (ui/Sport.tsx), read by the picture (engine/sport.ts).
export const sportIn = { /** where one points: -1 to 1, right and up */ x: 0, y: 0, /** the button is down since (time of the server), 0 = not */ since: 0, /** where one pointed when the button went down */ x0: 0, /** aimed with keys or stick instead of a pointer */ keys: false };
/** What the picture knows and the window needs. */
export const sportOut: { /** aim for the server, worked out from the camera */ throwNow: ((held: number) => { a: number; b: number; p: number } | null) | null } = { throwNow: null };
/** Basketball: what the picture knows (who has the ball, how wide the green field is) and since when the shot is held. */
export const hoopOut = { has: false, ours: false, mate: false, three: false, half: 0.1, yaw: 0, ball: { x: 0, z: 0 }, /** the shot is held since (time of the server), 0 = not */ since: 0, /** the legs jump by themselves until (own clock) */ jump: 0 };
