// The GitHub access token for JARVIS (optional): lets him see PRIVATE repos, open pull requests and notifications.
// The token is sealed with this device's non-extractable key (same protection as the AI keys), never sent anywhere except api.github.com,
// never shown again and never part of the chat. Create it at github.com/settings/tokens with read-only rights ("repo" read, "notifications").
import { lockDevice, unlockDevice, type Locked } from "./free-ai-local";
import { readJson, writeJson } from "./rpc";

const KEY = "pgl.jarvis.ghToken", PURPOSE = "jarvis-github";
export const tokenLooksRight = (v: string) => /^(ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|gho_[A-Za-z0-9]{30,})$/.test(v.trim());
export const hasGithubToken = () => { const v = readJson<Locked>(KEY); return !!v && v.v === 2; };
export async function saveGithubToken(token: string): Promise<void> {
  if (!tokenLooksRight(token)) throw new Error("Das sieht nicht wie ein GitHub-Token aus (ghp_… oder github_pat_…).");
  writeJson(KEY, await lockDevice(PURPOSE, token.trim()));
}
export const removeGithubToken = () => writeJson(KEY, null);
export async function readGithubToken(): Promise<string | null> {
  const v = readJson<Locked>(KEY);
  return v && v.v === 2 ? unlockDevice(PURPOSE, v) : null;
}
