// Shared HTTP helpers of the worker: CORS headers and JSON answers (success and error).

/**
 * CORS is not the auth boundary (every call needs the account key or session material); it only lets the allowed
 * app origins read answers. Allowed are the origins from ALLOWED_ORIGINS, or "*" for the whole API.
 */
export function corsHeaders(request, env, methods = "GET, POST, OPTIONS") {
  const base = {
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    Vary: "Origin",
  };
  const allowed = String(env?.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (allowed.includes("*")) return { ...base, "Access-Control-Allow-Origin": "*" };
  const origin = request.headers.get("origin") ?? "";
  if (origin && (allowed.includes(origin) || origin === new URL(request.url).origin)) {
    return { ...base, "Access-Control-Allow-Origin": origin };
  }
  return base;
}

export function json(body, status, headers, extra) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, ...extra, "Content-Type": "application/json; charset=utf-8" },
  });
}

export function fail(error, message, status, headers, extra) {
  return json({ ok: false, error, message }, status, headers, extra);
}
