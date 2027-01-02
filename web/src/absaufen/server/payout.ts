// One place, one order: basic win, personal bonuses, bonuses of the surroundings, event, refund.
import { EVENTS, ITEMS, MAX_BONUS, UPGRADES, ampOf } from "../shared/balance";

export interface Boost {
  hook?: boolean; fizz?: boolean; camera?: boolean; hubris?: number; // personal
  mic?: number;                                                    // surroundings: 0…1 how well somebody sings
  happy?: boolean;                                                 // event
  figure?: boolean; police?: boolean; insure?: number;             // refund
  /** the crazy rule of the round: added to a win, share of a loss that comes back */ crazy?: number; back?: number;
  amp?: number; free?: boolean;
}
export interface Payout {
  /** booked amount */ paid: number;
  /** change of the till compared to before the bet */ net: number;
  /** share added to the win */ bonus: number; usedHook: boolean; usedCamera: boolean; usedPolice: boolean; saved: number;
}
export const insuredShare = (n: number) => 1 - (1 - UPGRADES.insure) ** n;

export function payout(stake: number, factor: number, b: Boost): Payout {
  const amp = ampOf(b.amp), base = Math.floor(stake * factor + 1e-6), win = base - stake;
  const out: Payout = { paid: base, net: win, bonus: 0, usedHook: false, usedCamera: false, usedPolice: false, saved: 0 };
  if (win > 0) {
    let k = 0;
    if (b.hook) { k += ITEMS.hookBonus * amp; out.usedHook = true; }
    if (b.fizz) k += ITEMS.fizzBonus * amp;
    if (b.camera) { k += ITEMS.cameraBonus * amp; out.usedCamera = true; }
    k += UPGRADES.hubris * (b.hubris ?? 0);
    k += ITEMS.micBonus * amp * (b.mic ?? 0);
    k += b.crazy ?? 0;
    if (b.happy) k += EVENTS.happyBonus;
    out.bonus = Math.min(MAX_BONUS, k);
    out.net = win + Math.floor(win * out.bonus + 1e-6);
    out.paid = b.free ? out.net : stake + out.net; // a free stake was never in the till
  } else if (win < 0) {
    if (b.free) return { ...out, paid: 0, net: 0 };
    let lost = -win;
    if (b.figure) lost = 0;
    else {
      if (b.police) { lost -= Math.floor(lost * Math.min(1, ITEMS.policeRefund * amp)); out.usedPolice = true; }
      if (b.back) lost -= Math.floor(lost * b.back);
      if (b.insure) lost -= Math.floor(lost * insuredShare(b.insure));
    }
    out.saved = -win - lost; out.net = -lost; out.paid = stake - lost;
  } else if (b.free) out.paid = 0;
  return out;
}
