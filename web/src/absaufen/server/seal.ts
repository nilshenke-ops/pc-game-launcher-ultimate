// Saved trips leave the server sealed (AES-GCM). Nobody can read what is coming in them, and a changed file does not open.
export interface Sealer { seal(text: string): Promise<string>; /** null = changed, broken or from another server */ open(file: string): Promise<string | null> }

const toText = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
const toBytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const pipe = async (b: Uint8Array<ArrayBuffer>, t: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());

/** `secret` is any text; the same text opens the files again. */
export async function makeSealer(secret: string): Promise<Sealer> {
  const enc = new TextEncoder(), hash = await crypto.subtle.digest("SHA-256", enc.encode(`absaufen/${secret}`));
  const key = await crypto.subtle.importKey("raw", hash, "AES-GCM", false, ["encrypt", "decrypt"]);
  const packs = typeof CompressionStream !== "undefined";
  return {
    async seal(text) {
      const raw = enc.encode(text), body = packs ? await pipe(raw, new CompressionStream("deflate-raw")) : raw, iv = crypto.getRandomValues(new Uint8Array(12));
      const tag = packs ? "Z" : "P", ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(tag) }, key, body));
      const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
      return tag + toText(all);
    },
    async open(file) {
      try {
        const all = toBytes(file.slice(1)), body = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12), additionalData: enc.encode(file[0]) }, key, all.slice(12)));
        return new TextDecoder().decode(file[0] === "Z" ? await pipe(body, new DecompressionStream("deflate-raw")) : body);
      } catch { return null; }
    },
  };
}
export const newSecret = () => toText(crypto.getRandomValues(new Uint8Array(32)));
