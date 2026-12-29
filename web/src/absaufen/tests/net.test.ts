import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Net, SILENCE } from "../client/net";

class Socket {
  static OPEN = 1;
  static all: Socket[] = [];
  readyState = 1; closed = false;
  onmessage: ((e: { data: string }) => void) | null = null; onclose: (() => void) | null = null; onopen: (() => void) | null = null;
  send() {}
  close() { this.closed = true; this.readyState = 3; }
  hear() { this.onmessage?.({ data: JSON.stringify({ t: "hb", at: 0 }) }); }
}

describe("Herzschlag", () => {
  let clock = 0;
  beforeEach(() => {
    vi.useFakeTimers(); clock = 0; Socket.all = [];
    vi.stubGlobal("performance", { now: () => clock });
    vi.stubGlobal("window", { setInterval, setTimeout, addEventListener() {}, removeEventListener() {} });
    vi.stubGlobal("document", { hidden: false });
    vi.stubGlobal("WebSocket", Socket);
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const connect = () => new Net("ABCDE", "Mia", true, "", { message() {}, status() {}, refused() {} }, () => { const s = new Socket(); Socket.all.push(s); return s as unknown as WebSocket; });
  /** Time passes and the timers run on time. */
  const pass = (ms: number) => { for (let i = 0; i < ms; i += 100) { clock += 100; vi.advanceTimersByTime(100); } };

  it("trennt eine wirklich tote Leitung", () => {
    const net = connect(); pass(SILENCE + 2500);
    expect(Socket.all[0].closed).toBe(true); net.stop();
  });
  it("trennt nicht, wenn nur die Seite selbst lange stand", () => {
    const net = connect(); pass(2000);
    clock += 15_000; vi.advanceTimersByTime(2000); // the main thread was blocked: the timer comes late
    Socket.all[0].hear(); pass(3000);
    expect(Socket.all[0].closed).toBe(false); net.stop();
  });
  it("erkennt den Ausfall auch nach einer Blockade", () => {
    const net = connect(); pass(2000);
    clock += 15_000; vi.advanceTimersByTime(2000); pass(SILENCE + 2500);
    expect(Socket.all[0].closed).toBe(true); net.stop();
  });
  it("lässt wartende Nachrichten vor dem Trennen an die Reihe", () => {
    const net = connect(); pass(SILENCE);
    clock += 2000; vi.advanceTimersByTime(2000); // the check is due …
    Socket.all[0].hear(); pass(200); // … and the waiting message comes first
    expect(Socket.all[0].closed).toBe(false); net.stop();
  });
});
