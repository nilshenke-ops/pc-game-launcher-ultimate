// Server randomness. Web Crypto exists in Node and in Cloudflare Workers; rejection sampling keeps it unbiased.
export interface Rng { int(n: number): number; float(): number }

export const cryptoRng: Rng = {
  int(n: number): number {
    const limit = Math.floor(0x1_0000_0000 / n) * n;
    const buf = new Uint32Array(1);
    do crypto.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
  },
  float(): number {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    return ((buf[0] >>> 5) * 67108864 + (buf[1] >>> 6)) / 9007199254740992;
  },
};
