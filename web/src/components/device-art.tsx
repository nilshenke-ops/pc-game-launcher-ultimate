// Drawn devices for "Geräte wecken": one light from above, the same metal, one accent – the screen (or the lamp) shines in the colour of the
// design while the device is on, and is dark while it is off.
import { useId } from "react";

import type { OwnKind } from "../lib/device-id";
export function DeviceArt({ kind, on, size = 48 }: { kind: OwnKind; on?: boolean; size?: number }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, ""), body = `url(#b${u})`, edge = `url(#e${u})`, screen = on ? `url(#s${u})` : `url(#d${u})`, lamp = on ? "rgb(var(--primary-rgb))" : "#59617a";
  const shine = (d: string) => <path d={d} fill="#fff" opacity={on ? 0.22 : 0.07} />;
  return (
    <svg className={`dev-art ${on ? "on" : ""}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={`b${u}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f1f3f9" /><stop offset="1" stopColor="#a4acc2" /></linearGradient>
        <linearGradient id={`e${u}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c5cbdb" /><stop offset="1" stopColor="#737b93" /></linearGradient>
        <linearGradient id={`d${u}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2c3247" /><stop offset="1" stopColor="#141826" /></linearGradient>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="1" y2="1"><stop style={{ stopColor: "rgb(var(--primary-rgb))" }} /><stop offset="1" style={{ stopColor: "color-mix(in srgb, rgb(var(--primary-rgb)) 45%, #101426)" }} /></linearGradient>
      </defs>
      {kind === "pc" && <>
        <rect x="4" y="12" width="37" height="27" rx="3.5" fill={body} /><rect x="6.5" y="14.5" width="32" height="20.5" rx="1.8" fill={screen} />{shine("M6.5 16.3c0-1 .8-1.8 1.8-1.8H27L13 35H8.300c-1 0-1.800-.8-1.800-1.800z")}
        <path d="M19 39h7l1.200 7.500h-9.400z" fill={edge} /><rect x="13" y="46" width="19" height="3.200" rx="1.600" fill={body} />
        <rect x="45" y="9" width="15" height="40.200" rx="3" fill={body} /><rect x="47.500" y="11.500" width="10" height="24" rx="1.800" fill={screen} /><circle cx="52.500" cy="18" r="3.300" fill="none" stroke="#fff" strokeOpacity={on ? 0.75 : 0.25} strokeWidth="1.300" /><circle cx="52.500" cy="28.500" r="3.300" fill="none" stroke="#fff" strokeOpacity={on ? 0.75 : 0.25} strokeWidth="1.300" /><circle cx="52.500" cy="42" r="1.900" fill={lamp} />
      </>}
      {kind === "laptop" && <>
        <rect x="11" y="13" width="42" height="29" rx="3.500" fill={body} /><rect x="13.500" y="15.500" width="37" height="24" rx="1.800" fill={screen} />{shine("M13.500 17.300c0-1 .8-1.800 1.800-1.800H36L20.500 39.500h-5.200c-1 0-1.800-.8-1.800-1.800z")}
        <path d="M5 43h54v2.500c0 2.800-2.200 5-5 5H10c-2.800 0-5-2.200-5-5z" fill={body} /><path d="M5 46.300c.4 2.400 2.500 4.200 5 4.200h44c2.500 0 4.600-1.800 5-4.200z" fill={edge} opacity=".75" /><path d="M26 43h12c0 1.500-1 2.300-2.300 2.300h-7.400C27 45.300 26 44.500 26 43z" fill="#7d859c" />
      </>}
      {kind === "console" && <>
        <path d="M20 17h24c8 0 13.500 6 15 14.500l1.600 9.500c.9 5.300-1.800 9-5.900 9-3 0-5.200-1.700-7-4.600L45 41.500H19l-2.700 3.900c-1.800 2.900-4 4.600-7 4.600-4.100 0-6.800-3.700-5.900-9L5 31.500C6.500 23 12 17 20 17z" fill={body} /><path d="M19 41.500h26l2.700 3.900c1.800 2.900 4 4.600 7 4.600 3.300 0 5.700-2.400 6-6.100-1 1.600-2.700 2.500-4.700 2.500-3 0-5.200-1.700-7-4.600L46.300 38H17.700L15 41.800c-1.800 2.900-4 4.600-7 4.600-2 0-3.700-.9-4.700-2.500.3 3.700 2.700 6.100 6 6.100 3 0 5.200-1.700 7-4.600z" fill={edge} opacity=".7" />
        <path d="M17.200 23.500h3.600v3.700h3.700v3.600h-3.700v3.700h-3.600v-3.700h-3.700v-3.600h3.700z" fill="#2c3247" /><g fill="#2c3247"><circle cx="45" cy="24.800" r="2.100" /><circle cx="45" cy="33.200" r="2.100" /><circle cx="40.800" cy="29" r="2.100" /><circle cx="49.200" cy="29" r="2.100" /></g><rect x="27.500" y="22" width="9" height="4" rx="2" fill={lamp} />
      </>}
      {kind === "tv" && <>
        <rect x="4" y="11" width="56" height="35" rx="3.500" fill={body} /><rect x="6.300" y="13.300" width="51.400" height="29.700" rx="1.800" fill={screen} />{shine("M6.300 15.100c0-1 .8-1.800 1.800-1.800h28.400L17 43H8.100c-1 0-1.800-.8-1.800-1.800z")}
        <path d="M17 46h5l-3.500 7h-4.200zM42 46h5l2.700 7h-4.200z" fill={edge} />
      </>}
      {(kind === "phone" || kind === "tablet") && (() => { const [x, y, w, h] = kind === "phone" ? [18, 5, 28, 54] : [10, 7, 44, 50]; return <>
        <rect x={x} y={y} width={w} height={h} rx={kind === "phone" ? 6.500 : 5} fill={body} /><rect x={x + 2.200} y={y + 2.200} width={w - 4.400} height={h - 4.400} rx={kind === "phone" ? 4.600 : 3} fill={screen} />
        {shine(`M${x + 2.200} ${y + 6}c0-2 1.600-3.800 3.800-3.800h${w * 0.45}L${x + 2.200} ${y + h * 0.68}z`)}<rect x={x + w / 2 - 3.500} y={y + 4.600} width="7" height="1.800" rx=".9" fill="#101426" opacity=".7" />
      </>; })()}
      {kind === "nas" && <>
        <rect x="12" y="8" width="40" height="46" rx="5" fill={body} /><path d="M12 47v2c0 2.800 2.200 5 5 5h30c2.800 0 5-2.200 5-5v-2z" fill={edge} />
        {[12.500, 23.500, 34.500].map((y) => <g key={y}><rect x="16.500" y={y} width="31" height="8.500" rx="2" fill={`url(#d${u})`} /><rect x="20" y={y + 3.300} width="13" height="1.900" rx=".95" fill="#fff" opacity=".28" /><circle cx="42.500" cy={y + 4.250} r="1.700" fill={lamp} /></g>)}
      </>}
    </svg>
  );
}
