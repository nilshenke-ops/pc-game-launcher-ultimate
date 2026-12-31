// What somebody at a sport does with mouse, finger, keys or controller; written by the window (ui/Sport.tsx), read by the picture (engine/sport.ts).
export const sportIn = { /** where one points: -1 to 1, right and up */ x: 0, y: 0, /** the button is down since (time of the server), 0 = not */ since: 0, /** where one pointed when the button went down */ x0: 0, /** aimed with keys or stick instead of a pointer */ keys: false };
/** What the picture knows and the window needs. */
export const sportOut: { /** aim for the server, worked out from the camera */ throwNow: ((held: number) => { a: number; b: number; p: number } | null) | null } = { throwNow: null };
