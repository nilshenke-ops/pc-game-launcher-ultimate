import type { GameState } from "../shared/protocol";

/**
 * The cash the payday plate calculates with. Once the bill is paid the till already shows the rest,
 * so the bill must not come off a second time: take what was there before the payment.
 */
export function paydayMoney(s: Pick<GameState, "money" | "paidAt" | "lastBill">): number {
  return s.paidAt && s.lastBill?.paid ? s.lastBill.surplus + s.lastBill.amount : s.money;
}
