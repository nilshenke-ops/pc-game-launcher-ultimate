import { STREET } from "../../shared/city";
/** Which part of the town a thing in the street belongs to; each is drawn finely only from nearby. */
export const LIFE_ZONES = [[-44, -20, -30, 20], [-20, 20, -30, 20], [20, 44, -30, 20], [-44, -20, -50, -30], [-20, 20, -50, -30], [20, 44, -50, -30], [-44, -12, -86, -50], [-12, 12, -86, -50], [12, 44, -86, -50], [-44, -12, -152, -86], [-12, 12, -152, -86], [12, 44, -152, -86], [-44, -12, -222, -152], [-12, 12, -222, -152], [12, 44, -222, -152], [-44, -12, -300, -222], [-12, 12, -300, -222], [12, 44, -300, -222]] as const;
export const lifeZone = (x: number, z: number) => LIFE_ZONES.findIndex((a) => x >= a[0] && x < a[1] && z >= a[2] && z < a[3]);
/** The parts with street furniture of their own; the park has only benches and lamps. */
export const LIVED = LIFE_ZONES.map((_, i) => i).filter((i) => STREET.some(([, x, z]) => lifeZone(x, z) === i));
