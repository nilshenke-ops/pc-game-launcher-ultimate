import { BUILD } from "../data/buildings";
import { isLine } from "../sim/geom";
export { BUILD };
export const isBuildLine = (id: string) => isLine(BUILD[id]);
