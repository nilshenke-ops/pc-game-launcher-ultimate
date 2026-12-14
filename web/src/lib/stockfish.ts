// Stockfish 17.1 in the browser (3.88): the real engine as WebAssembly in a Web Worker (public/stockfish, GPL-3,
// unmodified stockfish.js build). It is a separate program; this file only talks to it over the UCI text protocol.
// Everything runs on this device – no position leaves the browser.

const BASE = location.href.split("#")[0].split("?")[0];
const ENGINE_URL = new URL("stockfish/stockfish-17.1-lite-single-03e3232.js", BASE).href;

export interface SfScore { cp: number | null; mate: number | null; depth: number; pv: string[]; best: string | null }
interface Job { fen: string; go: string; options?: Record<string, string | number>; resolve: (r: SfScore) => void; reject: (e: Error) => void; onInfo?: (r: SfScore) => void }

export class StockfishError extends Error {}

/** One engine instance. Jobs run one after another; `cancel()` stops the running one and drops the queue. */
export class Stockfish {
  private w: Worker | null = null;
  private ready: Promise<void> | null = null;
  private queue: Job[] = [];
  private cur: Job | null = null;
  private last: SfScore = { cp: null, mate: null, depth: 0, pv: [], best: null };
  private wait: ((line: string) => void) | null = null;
  private options = new Map<string, string>();
  private dead = false;

  private start(): Promise<void> {
    if (this.ready) return this.ready;
    this.ready = new Promise<void>((res, rej) => {
      try { this.w = new Worker(ENGINE_URL); } catch (e) { rej(new StockfishError(String(e))); return; }
      const fail = () => { this.dead = true; rej(new StockfishError("Stockfish ließ sich nicht starten")); this.failAll(); };
      const timer = window.setTimeout(fail, 20000);
      this.w.onerror = () => { window.clearTimeout(timer); fail(); };
      this.w.onmessage = (e: MessageEvent<string>) => this.line(String(e.data));
      this.wait = (l) => { if (l === "uciok") { this.send("isready"); } else if (l === "readyok") { window.clearTimeout(timer); this.wait = null; res(); } };
      this.send("uci");
    });
    return this.ready;
  }
  private send(cmd: string) { this.w?.postMessage(cmd); }
  private failAll() { const all = [...(this.cur ? [this.cur] : []), ...this.queue]; this.cur = null; this.queue = []; all.forEach((j) => j.reject(new StockfishError("Stockfish ist nicht verfügbar"))); }

  private line(l: string) {
    if (this.wait) { this.wait(l); return; }
    const j = this.cur;
    if (!j) return;
    if (l.startsWith("info ") && l.includes(" pv ") && !l.includes(" multipv 2")) {
      const tok = l.split(" ");
      const at = (k: string) => tok.indexOf(k);
      const depth = Number(tok[at("depth") + 1]) || 0;
      const si = at("score");
      if (si < 0) return;
      const kind = tok[si + 1], v = Number(tok[si + 2]);
      const pv = tok.slice(at("pv") + 1);
      // scores come from the side to move; we keep them from White's view
      const sign = j.fen.split(" ")[1] === "b" ? -1 : 1;
      this.last = { depth, cp: kind === "cp" ? v * sign : null, mate: kind === "mate" ? v * sign : null, pv, best: pv[0] ?? null };
      j.onInfo?.(this.last);
    } else if (l.startsWith("bestmove")) {
      const best = l.split(" ")[1];
      const r = { ...this.last, best: best && best !== "(none)" ? best : this.last.best };
      this.cur = null;
      j.resolve(r);
      this.next();
    }
  }

  private next() {
    if (this.cur || !this.queue.length) return;
    const j = this.queue.shift()!;
    this.cur = j;
    this.last = { cp: null, mate: null, depth: 0, pv: [], best: null };
    for (const [k, v] of Object.entries(j.options ?? {})) {
      if (this.options.get(k) !== String(v)) { this.send(`setoption name ${k} value ${v}`); this.options.set(k, String(v)); }
    }
    this.send(`position fen ${j.fen}`);
    this.send(j.go);
  }

  /** Evaluates `fen`. `go` is a UCI go command, e.g. "go depth 16 movetime 1500". */
  async run(fen: string, go: string, options?: Record<string, string | number>, onInfo?: (r: SfScore) => void): Promise<SfScore> {
    if (this.dead) throw new StockfishError("Stockfish ist nicht verfügbar");
    await this.start();
    return new Promise<SfScore>((resolve, reject) => { this.queue.push({ fen, go, options, resolve, reject, onInfo }); this.next(); });
  }

  /** Stops the running search (its promise still resolves with what it has) and rejects everything queued. */
  cancel() {
    const q = this.queue; this.queue = [];
    q.forEach((j) => j.reject(new StockfishError("abgebrochen")));
    if (this.cur) this.send("stop");
  }

  stopNow() { if (this.cur) this.send("stop"); }

  quit() { this.cancel(); this.w?.terminate(); this.w = null; this.ready = null; this.dead = true; }
}

/** Skill levels for playing: 0 (weak) … 20 (full strength) plus a think time. */
export const SF_LEVELS = [
  { id: 1, skill: 0, ms: 250, label: "Anfänger" },
  { id: 2, skill: 3, ms: 350, label: "Gelegenheitsspieler" },
  { id: 3, skill: 6, ms: 450, label: "Vereinsspieler" },
  { id: 4, skill: 10, ms: 600, label: "Fortgeschritten" },
  { id: 5, skill: 14, ms: 800, label: "Experte" },
  { id: 6, skill: 17, ms: 1000, label: "Meister" },
  { id: 7, skill: 20, ms: 1500, label: "Großmeister" },
  { id: 8, skill: 20, ms: 3000, label: "Volle Stärke" },
] as const;
