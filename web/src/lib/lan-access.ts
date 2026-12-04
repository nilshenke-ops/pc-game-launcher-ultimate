// Can a phone in the home Wi-Fi reach this PC? The Windows companion looks at the firewall and the network type (network.access); the QR
// transfer (3.69.2) shows that right at the QR code, because a phone that scans a code and then cannot open the page is almost always this.

export interface NetworkAccess { supported: boolean; state: string; detail: string; networks: { id: string; name: string; category: number }[]; canFix: boolean }

/** The firewall (or a "public" network) stops phones – a code scanned now would lead to a page that never loads. */
export const lanBlocked = (d: NetworkAccess | null | undefined): d is NetworkAccess => !!d?.supported && d.state !== "allowed" && d.state !== "firewall-off" && d.state !== "unknown";

/** The fix also sets the connected public networks to "private" (only when Windows calls them public). */
export const fixMakesPrivate = (d: NetworkAccess) => d.state === "public-network" || d.networks.some((n) => n.category === 0);

/** "192.168.178.20:8787" from "http://192.168.178.20:8787/" – what a person can type into the phone's browser. */
export const shortAddress = (base: string) => base.replace(/^https?:\/\//, "").replace(/\/$/, "");
