// "Mach den PC an", "kannst du mal bitte meinen Rechner hochfahren", "turn on my pc", "weck den Fernseher" (a device of the wake list), also with a
// further order: "starte den PC und öffne dann Steam". Not: "schalte Remote Desktop am PC ein", "starte den PC neu", "ist der PC an?".
const PC = "(?:(?:gaming|spiele|zocker)[- ]?(?:pc|computer|rechner|laptop)|pc|computer|rechner|laptop|kiste|desktop|maschine)";
const OWN = "(?:(?:den|die|das|dem|meinen|meine|mein|unseren|my|the) )?";
/** Words that only make the sentence friendlier. */
const SOFT = /\b(?:bitte|mal|doch|jetzt|gleich|schnell|eben|kurz|schon|wieder|please|now)\b/g;
const LEAD = /^(?:(?:hey|hi|hallo|ok|okay|yo) )*(?:jarvis )?(?:(?:kannst|könntest|würdest|magst|willst) du |(?:can|could|would) you |ich (?:will|möchte|würde gern(?:e)?) |ich will dass du |i want (?:you )?to )?/;
const rx = (what: string) => {
  const X = `${OWN}${what}`;
  return [
    `^(?:mach|mache|schalt|schalte|knips|knipse|dreh|stell) ${X} (?:an|ein)$`,
    `^${X} (?:an|ein|anmachen|einschalten|anschalten|anstellen|aufwecken|wecken|hochfahren|starten|booten|an machen|hoch fahren|wach machen)$`,
    `^(?:weck|wecke|starte|start|boote|boot) ${X}(?: auf| hoch)?$`, `^(?:fahr|fahre) ${X} hoch$`, `^mach ${X} (?:wach|startklar)$`,
    `^(?:turn|switch|power) on ${X}$`, `^(?:turn|switch|power) ${X} on$`, `^(?:wake|boot|start) (?:up )?${X}(?: up)?$`,
  ].map((r) => new RegExp(r));
};
const RX = rx(PC), esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const tidy = (q: string) => q.toLowerCase().replace(/[.!?,;:„“"]+/g, " ").replace(SOFT, " ").replace(/\s+/g, " ").trim().replace(LEAD, "").trim();

export interface WakeIntent { /** The device of the wake list, null = the PC. */ device: string | null; /** What to do once the PC is on. */ then: string | null }
const one = (q: string, names: string[]): string | null | undefined => {
  const s = tidy(q); if (!s) return undefined;
  const hit = names.filter((n) => n.trim().length > 1).sort((a, b) => b.length - a.length).find((n) => rx(esc(tidy(n))).some((r) => r.test(s)));
  return hit ?? (RX.some((r) => r.test(s)) ? null : undefined);
};
export function wakeOrder(q: string, names: string[] = []): WakeIntent | null {
  const whole = one(q, names);
  if (whole !== undefined) return { device: whole, then: null };
  const m = /^(.{4,80}?)(?:,\s*|\s+)(?:und dann|und danach|und|dann|danach|and then|and|then)\s+(.{3,180})$/i.exec(q.trim());
  const first = m ? one(m[1], names) : undefined;
  return m && first !== undefined ? { device: first, then: m[2].replace(/^(?:dann|danach|then)\s+/i, "").replace(/[.!]+$/, "").trim() } : null;
}
export const wakeIntent = (q: string): boolean => wakeOrder(q)?.device === null;
