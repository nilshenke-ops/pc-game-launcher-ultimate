// "Mach den PC an", "weck meinen Computer", "turn on my pc" – and not "schalte Remote Desktop am PC ein" or "starte den PC neu".
const PC = "(?:pc|computer|rechner|laptop|gaming-?pc)", OWN = "(?:den |meinen |dem |my |the )?";
const RX = [
  new RegExp(`^(?:mach|mache|schalt|schalte|knips)e? (?:bitte |mal )*${OWN}${PC}(?: bitte| mal| jetzt)* (?:an|ein)$`),
  new RegExp(`^${OWN}${PC} (?:bitte |jetzt )*(?:an|ein|anmachen|einschalten|anschalten|aufwecken|wecken|hochfahren|starten)$`),
  new RegExp(`^(?:weck|wecke|starte|start) (?:bitte |mal )*${OWN}${PC}(?: bitte| mal| jetzt)*(?: auf)?$`),
  new RegExp(`^(?:fahr|fahre) (?:bitte |mal )*${OWN}${PC}(?: bitte| mal| jetzt)* hoch$`),
  new RegExp(`^(?:please )?(?:turn|switch|power) on ${OWN}${PC}$`), new RegExp(`^(?:please )?(?:turn|switch|power) ${OWN}${PC} on$`), new RegExp(`^(?:please )?(?:wake|boot|start) (?:up )?${OWN}${PC}(?: up)?$`),
];
export function wakeIntent(q: string): boolean {
  const s = q.toLowerCase().replace(/[.!?,]+/g, " ").replace(/\s+/g, " ").trim().replace(/^(?:hey |hi |ok |okay )?jarvis /, "").replace(/^(?:kannst du|könntest du|kannst du bitte|can you|could you) /, "").replace(/^bitte /, "").replace(/ (?:please)$/, "");
  return RX.some((r) => r.test(s));
}
