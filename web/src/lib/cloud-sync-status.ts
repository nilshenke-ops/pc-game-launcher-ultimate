// The state of the cloud sync as a tiny store of its own: pages and the shared overview (state.ts) can read it without loading the whole
// sync (cloud-sync.ts with the account, sealing and outbox code) – the small windows of the companion (widget-main.tsx) never start it.
import { useSyncExternalStore } from "react";

export interface CloudSyncStatus {
  /** Signed in with an account on a cloud service (otherwise there is nothing to sync). */
  active: boolean;
  user: string | null;
  /** "ok" the cloud answered, "unreachable" it did not, "unknown" not asked yet. */
  cloud: "ok" | "unreachable" | "unknown";
  /** A pull or a send is running right now. */
  syncing: boolean;
  /** Changes made here that the cloud does not have yet. */
  pending: number;
  /** When the cloud last answered / when the PC last uploaded. */
  okAt: number | null;
  pcSyncedAt: number | null;
  pcName: string | null;
  /** The newest state was taken over from the cloud and is shown. */
  upToDate: boolean;
  error: string | null;
}

let status: CloudSyncStatus = { active: false, user: null, cloud: "unknown", syncing: false, pending: 0, okAt: null, pcSyncedAt: null, pcName: null, upToDate: false, error: null };
const listeners = new Set<() => void>();
export const setCloudSyncStatus = (p: Partial<CloudSyncStatus>) => { status = { ...status, ...p }; listeners.forEach((l) => l()); };
export const cloudSyncStatus = () => status;
export const useCloudSync = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => status);
