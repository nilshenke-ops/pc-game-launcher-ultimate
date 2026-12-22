// Phones and tablets play in landscape. In portrait this sign covers the game until the device is turned.
import { useEffect, useState } from "react";
import { de } from "../i18n/de";
import { Btn, Plate } from "./parts";

/** A phone or tablet, also an iPad with a keyboard (it introduces itself as a Mac, but Macs have no touch screen). */
export const handheld = () => matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 1 && /Android|iPhone|iPad|Macintosh/.test(navigator.userAgent));
type Lockable = ScreenOrientation & { lock?: (o: string) => Promise<void> };
const canLock = () => typeof (screen.orientation as Lockable | undefined)?.lock === "function" && !!document.documentElement.requestFullscreen;
let ours = false;
/** Android turns the picture by itself in full screen. Apple devices do not allow that; there the player turns the device. */
export async function goLandscape() {
  if (!handheld() || !canLock()) return;
  try {
    if (!document.fullscreenElement) { await document.documentElement.requestFullscreen({ navigationUI: "hide" }); ours = true; }
    await (screen.orientation as Lockable).lock!("landscape");
  } catch { /* refused: the sign asks to turn the device */ }
}
export function endLandscape() {
  if (!ours) return;
  ours = false;
  try { screen.orientation.unlock(); } catch { /* not locked */ }
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
}

export function Turn() {
  const [up, set] = useState(false);
  useEffect(() => {
    const m = matchMedia("(orientation: portrait)"), f = () => set(m.matches && handheld());
    f(); m.addEventListener("change", f);
    return () => { m.removeEventListener("change", f); endLandscape(); };
  }, []);
  if (!up) return null;
  return (
    <div className="ab-turn" role="alertdialog" aria-label={de.turn.title} data-testid="turn"><Plate className="ab-net">
      <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><g className="ab-turn-phone"><rect x="38" y="16" width="44" height="88" rx="9" fill="#10202B" stroke="#D9A441" strokeWidth="5" /><rect x="45" y="27" width="30" height="62" rx="3" fill="#2F7F79" /><path d="M45 62q7-6 15 0t15 0v27H45z" fill="#F6E7C8" opacity=".5" /><circle cx="60" cy="96.500" r="3" fill="#D9A441" /></g></svg>
      <h2>{de.turn.title}</h2><p>{de.turn.text}</p>
      {canLock() ? <Btn kind="main" onClick={() => void goLandscape()}>{de.turn.go}</Btn> : <p className="ab-small">{de.turn.lock}</p>}
    </Plate></div>
  );
}
