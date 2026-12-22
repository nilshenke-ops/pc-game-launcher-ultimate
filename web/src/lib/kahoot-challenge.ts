// Kahoot challenge: arithmetic evaluator (no eval), challenge key and connection token.

/** Evaluates + - * / % with parentheses and unary signs, e.g. Kahoot's "((84*33)*28)+28*61". No eval. */
export function evalArithmetic(expr: string): number {
  const s = expr.replace(/\s+/g, "");
  let i = 0;
  const parseSum = (): number => {
    let v = parseProduct();
    while (s[i] === "+" || s[i] === "-") { const op = s[i++]; const r = parseProduct(); v = op === "+" ? v + r : v - r; }
    return v;
  };
  const parseProduct = (): number => {
    let v = parseUnary();
    while (s[i] === "*" || s[i] === "/" || s[i] === "%") { const op = s[i++]; const r = parseUnary(); v = op === "*" ? v * r : op === "/" ? v / r : v % r; }
    return v;
  };
  const parseUnary = (): number => {
    if (s[i] === "+") { i++; return parseUnary(); }
    if (s[i] === "-") { i++; return -parseUnary(); }
    if (s[i] === "(") { i++; const v = parseSum(); if (s[i++] !== ")") throw new Error("bad expression"); return v; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error("bad expression");
    i += m[0].length;
    return Number(m[0]);
  };
  const v = parseSum();
  if (i !== s.length || !Number.isFinite(v)) throw new Error("bad expression");
  return v;
}

/**
 * Solves the challenge snippet from /reserve/session the same way the current kahoot.it controller does: the message
 * is the first single-quoted word string, the offset is the expression between the first "=" and the next ";".
 * The key is ((charCode * position + offset) % 77) + 48. Kahoot hides unicode spaces in the snippet.
 * Older snippets ("var offset = …; decode.call(this, '…')") are still supported as a fallback.
 */
export function solveChallenge(challenge: string): string {
  const ascii = challenge.replace(/[^\x20-\x7E]/g, " ");
  const message =
    /'(\d*[a-z]*[A-Z]*\w+)'/.exec(ascii)?.[1] ??
    /decode\.call\(\s*this\s*,\s*['"]([^'"]+)['"]\s*\)/.exec(ascii)?.[1];
  if (!message) throw new Error("challenge message not found");
  let offset: number | null = null;
  const eq = ascii.indexOf("=");
  if (eq >= 0) {
    const rest = ascii.slice(eq + 1);
    const semi = rest.indexOf(";");
    const expr = (semi >= 0 ? rest.slice(0, semi) : rest).trim();
    try { offset = evalArithmetic(expr); } catch { /* try the legacy form below */ }
  }
  if (offset === null) {
    const legacy = /(?:var\s+)?offset\s*=\s*([^;]+);/.exec(ascii)?.[1];
    if (!legacy) throw new Error("challenge offset not found");
    offset = evalArithmetic(legacy);
  }
  let out = "";
  for (let i = 0; i < message.length; i++) out += String.fromCharCode(((message.charCodeAt(i) * i + offset) % 77) + 48);
  return out;
}

/** Connection token for wss://kahoot.it/cometd/<pin>/<token>: base64-decoded session token XOR challenge key (cyclic). */
export function combineSessionToken(headerB64: string, challenge: string): string {
  const key = solveChallenge(challenge);
  if (!key) throw new Error("empty challenge key");
  const raw = atob(headerB64);
  let out = "";
  for (let i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  return out;
}
