// Aiming by tilting the phone. Works on the difference between two positions of the device, so it does not matter how it is held.
type Q = [number, number, number, number]; const D = Math.PI / 180;
/** Position of the device from the angles of the browser (turned about z, then x, then y). */
export function pose(alpha: number, beta: number, gamma: number): Q {
  const [a, b, c] = [alpha * D / 2, beta * D / 2, gamma * D / 2], [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  return [ca * sb * cc - sa * cb * sc, ca * cb * sc + sa * sb * cc, sa * cb * cc + ca * sb * sc, ca * cb * cc - sa * sb * sc];
}
/** How far the device turned between two positions, about its own axes: right, up, towards the face (radians). */
export function turned(p: Q, q: Q): [number, number, number] {
  let x = p[3] * q[0] - p[0] * q[3] - p[1] * q[2] + p[2] * q[1], y = p[3] * q[1] + p[0] * q[2] - p[1] * q[3] - p[2] * q[0], z = p[3] * q[2] - p[0] * q[1] + p[1] * q[0] - p[2] * q[3], w = p[3] * q[3] + p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const s = Math.hypot(x, y, z), k = s < 1e-9 ? 2 : 2 * Math.atan2(s, w) / s; return [x * k, y * k, z * k];
}
/** View change for a turn of the device; `screen` = how far the picture is turned on the device in degrees. */
export function toView(t: [number, number, number], screen: number): { yaw: number; pitch: number } { const a = screen * D, c = Math.cos(a), s = Math.sin(a); return { yaw: t[1] * c + t[0] * s, pitch: t[0] * c - t[1] * s }; }

export class Tilt {
  private last: Q | null = null; private at = 0; private on = false; /** the browser sent something at least once */ alive = false;
  constructor(private move: (yaw: number, pitch: number) => void) {}
  private take = (e: DeviceOrientationEvent) => {
    if (e.alpha === null || e.beta === null || e.gamma === null) return; this.alive = true; const q = pose(e.alpha, e.beta, e.gamma), t = performance.now(), p = this.last; this.last = q; const gap = t - this.at; this.at = t; if (!p || gap > 200) return;
    const d = turned(p, q); if (Math.hypot(...d) > 0.6) return; const v = toView(d, screen.orientation?.angle ?? Number((window as { orientation?: number }).orientation) ?? 0); this.move(v.yaw, v.pitch);
  };
  /** Has to be called from a tap: some phones ask first. */
  async start(): Promise<boolean> {
    if (typeof DeviceOrientationEvent === "undefined") return false; const ask = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
    if (ask) try { if (await ask.call(DeviceOrientationEvent) !== "granted") return false; } catch { return false; }
    if (!this.on) { this.on = true; window.addEventListener("deviceorientation", this.take); } return true;
  }
  stop() { if (this.on) window.removeEventListener("deviceorientation", this.take); this.on = false; this.last = null; }
}
