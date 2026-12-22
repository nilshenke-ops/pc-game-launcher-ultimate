import { describe, expect, it } from "vitest";
import { decodeToken, DirectRoom, encodeToken, type Token } from "./friend-direct";
import { lineQuality } from "./friend-call";

const tok: Token = { t: "o", c: "ABC234", n: "Anna", id: "lq1abc23", sdp: "v=0\r\n" + "a=candidate:1 1 udp 2 192.168.0.5 5000 typ host\r\n".repeat(20) };
describe("direct connection codes", () => {
  it("survive a round trip inside any text and are short", async () => {
    const c = await encodeToken(tok);
    expect(await decodeToken(`Hey! https://x.io/#/friends?tab=live&direct=${c} bis gleich`)).toEqual(tok);
    expect(c.length).toBeLessThan(tok.sdp.length / 2);
  });
  it("refuse anything broken", async () => {
    expect(await decodeToken("hallo")).toBeNull();
    expect(await decodeToken("D1.AAAAAAAAAAAAAAAAAAAAAAAAAAAA")).toBeNull();
    expect(await decodeToken(await encodeToken({ ...tok, c: "bad" }))).toBeNull();
    expect(await decodeToken(await encodeToken({ ...tok, sdp: "x" }))).toBeNull();
    expect(await decodeToken(await encodeToken({ ...tok, sdp: "v=0" + "a".repeat(100_000) }))).toBeNull(); // unpacks too big
  });
});
describe("a room over a direct link", () => {
  it("behaves like a cloud room for two players", async () => {
    let a!: DirectRoom, b!: DirectRoom; // eslint-disable-line prefer-const
    a = new DirectRoom("BBBBB2", "ROOM22", 0, (o) => { b.receive(o as never); return true; });
    b = new DirectRoom("AAAAA2", "ROOM22", 1, (o) => { a.receive(o as never); return true; });
    const seen: Record<string, any[]> = { a: [], b: [] }, tick = () => new Promise((r) => setTimeout(r, 5));
    const sa = a.open("Anna"); sa.onmessage = (e) => seen.a.push(JSON.parse(String(e.data))); await tick();
    expect(seen.a.at(-1)).toEqual({ t: "hello", seat: 0, peers: [{ seat: 0, name: "Anna" }] });
    const sb = b.open("Ben"); sb.onmessage = (e) => seen.b.push(JSON.parse(String(e.data))); await tick();
    const both = [{ seat: 0, name: "Anna" }, { seat: 1, name: "Ben" }];
    expect(seen.a.at(-1).peers).toEqual(both); expect(seen.b.at(-1).peers).toEqual(both);
    sa.send(JSON.stringify({ t: "msg", d: { x: 1 } })); expect(seen.b.at(-1)).toEqual({ t: "msg", from: 0, d: { x: 1 } });
    sa.send('{"t":"ping"}'); expect(seen.b.at(-1).t).toBe("msg");
    sb.close(); expect(seen.a.at(-1).peers).toHaveLength(1);
  });
});
it("line quality", () => { expect(lineQuality(0.05, 0)).toBe("good"); expect(lineQuality(0.6, 0)).toBe("weak"); expect(lineQuality(0.05, 0.1)).toBe("weak"); });
