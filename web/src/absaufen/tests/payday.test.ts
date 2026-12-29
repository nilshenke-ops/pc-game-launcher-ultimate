import { describe, expect, it } from "vitest";
import { paydayMoney } from "../client/payday";

const bill = (paid: boolean) => ({ paid, buoy: !paid, amount: 640, surplus: paid ? 4360 : 0, marks: { base: 0, surplus: 0, tasks: 0, quest: 0, lucky: 0, press: 0 } });

describe("Zahltag-Tafel", () => {
  it("rechnet vor dem Bezahlen mit der Kasse", () => expect(paydayMoney({ money: 5000 })).toBe(5000));
  it("zieht die Rechnung nach dem Bezahlen nicht noch einmal ab", () => expect(paydayMoney({ money: 4360, paidAt: 1, lastBill: bill(true) }) - 640).toBe(4360));
  it("lässt die leere Kasse nach dem Rettungsring stehen", () => expect(paydayMoney({ money: 0, paidAt: 1, lastBill: bill(false) })).toBe(0));
});
