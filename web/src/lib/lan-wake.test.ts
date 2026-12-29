import { expect, it } from "vitest";
import { cleanMac, homeIp } from "./lan-wake";
it("MAC-Adressen in jeder Schreibweise, IP nur aus dem Heimnetz", () => {
  for (const m of ["a483e75d104c", "A4-83-E7-5D-10-4C", "a4:83:e7:5d:10:4c", " A4 83 E7 5D 10 4C "]) expect(cleanMac(m), m).toBe("A4:83:E7:5D:10:4C");
  for (const m of ["", "A4:83:E7", "G4:83:E7:5D:10:4C", "A4:83:E7:5D:10:4C:11", "zA483E75D104C"]) expect(cleanMac(m), m).toBeNull();
  for (const i of ["192.168.178.20", "10.0.0.1", "172.31.0.1", "255.255.255.255", "100.100.1.1"]) expect(homeIp(i), i).toBe(true);
  for (const i of ["8.8.8.8", "192.168.178", "192.168.178.256", "fritz.box", "172.32.0.1", "127.0.0.1"]) expect(homeIp(i), i).toBe(false);
});
