// Names of the places on the list of finds: some have had one for long, the others came with the wood.
import { T } from "./i18n";
export function placeName(id: string): string {
  const f = T.fair as unknown as Record<string, string>, c = T.city.places as unknown as Record<string, string>;
  return (T.ex.places as unknown as Record<string, string>)[id] ?? (id === "sport" ? T.sport.title : c[id] ?? f[id] ?? id);
}
