// JARVIS and "my" accounts: GitHub, Chess.com/Lichess details and a Discord server – read from public, key-free APIs only.
// The names live on this device (pgl.jarvis.accounts / the chess keys). Nothing private is read: no passwords, no tokens, no messages.
//  • "Mein GitHub ist octocat" saves the name; "Wie viele Sterne habe ich auf GitHub?" / "Mein letzter Commit?" reads api.github.com.
//  • "Wie war meine letzte Partie auf Chess.com?" and "Wie ist meine Bilanz?" read the public Chess.com data.
//  • "Mein Discord-Server ist discord.gg/abc" saves the invite; "Wie viele sind auf meinem Discord?" reads the public invite info.
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";
import { readJson, writeJson } from "./rpc";
import { chessComGames, chessComProfile } from "./chess-online";

const KEY = "pgl.jarvis.accounts";
interface Accounts { github?: string; discord?: string }
const read = (): Accounts => { const v = readJson<Accounts>(KEY); return v && typeof v === "object" ? v : {}; };
const GH = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/, DC = /^[A-Za-z0-9-]{2,32}$/, CC = /^[A-Za-z0-9_-]{3,25}$/, LI = /^[A-Za-z0-9_-]{2,30}$/;
const reply = (text: string, sources: string[], actions: AssistantAction[] = []): AssistantReply => ({ text, actions, sources, suggestions: [], mode: "device" });
const link = (label: string, url: string): AssistantAction => ({ kind: "openUrl", label, params: { url } });
const storedStr = (k: string) => { const v = readJson<string>(k); return typeof v === "string" ? v.trim() : ""; };

async function getJson<T>(url: string, f: typeof fetch, ms = 6000): Promise<T> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  try { const r = await f(url, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(String(r.status)); return (await r.json()) as T; }
  finally { clearTimeout(timer); }
}

/** "Mein GitHub ist octocat", "Mein Chess.com-Name ist hikaru", "Mein Discord-Server ist discord.gg/abc" → saves; null = no such sentence. */
export function saveAccountAnswer(q: string): AssistantReply | null {
  const s = q.trim().replace(/[.!]+$/, "");
  const m = s.match(/^mein(?:e[nr]?)?\s+(github|chess\.?com|lichess|discord)(?:[- ]?(?:name|benutzername|nutzername|konto|account|server|link|einladung))?\s*(?:ist|lautet|=|:)\s*(?:https?:\/\/)?(?:www\.)?(?:github\.com\/|chess\.com\/member\/|lichess\.org\/@\/|discord\.gg\/|discord\.com\/invite\/)?@?([A-Za-z0-9_-]{2,40})\/?$/i);
  if (!m) return null;
  const kind = m[1].toLowerCase().replace(".", ""), name = m[2];
  if (kind === "github") { if (!GH.test(name)) return null; writeJson(KEY, { ...read(), github: name }); }
  else if (kind === "discord") { if (!DC.test(name)) return null; writeJson(KEY, { ...read(), discord: name }); }
  else if (kind === "chesscom") { if (!CC.test(name)) return null; writeJson("pgl.mg.ch.ccAccount", name); }
  else { if (!LI.test(name)) return null; writeJson("pgl.mg.ch.liAccount", name); }
  const label = { github: "GitHub", discord: "Discord", chesscom: "Chess.com", lichess: "Lichess" }[kind as "github"];
  return reply(t("Gemerkt: dein {n}-Name ist „{v}“ (nur auf diesem Gerät gespeichert). Frag mich jetzt zum Beispiel nach deinen Daten dort.", { n: label, v: name }), [t("Dieses Gerät")]);
}

// ---------------------------------------------------------------- GitHub

export const asksGithub = (q: string) => /\bgithub\b/i.test(q) && /\b(mein\w*|ich|meine[nrm]?|habe)\b/i.test(q);

export async function githubAnswer(q: string, f: typeof fetch = fetch): Promise<AssistantReply | null> {
  const user = read().github;
  if (!user || !GH.test(user)) return reply(t("Sag mir erst deinen GitHub-Namen, z. B. „Mein GitHub ist octocat“ – dann sehe ich nach."), [t("Dieses Gerät")]);
  try {
    const [u, repos] = await Promise.all([
      getJson<{ public_repos?: number; followers?: number; following?: number; html_url?: string; name?: string }>(`https://api.github.com/users/${user}`, f),
      getJson<{ name: string; stargazers_count: number; pushed_at: string; language?: string | null; fork: boolean; html_url: string; description?: string | null }[]>(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=100`, f),
    ]);
    const own = repos.filter((r) => !r.fork), stars = own.reduce((a, r) => a + r.stargazers_count, 0);
    const day = (d: string) => new Date(d).toLocaleDateString("de-DE");
    const recent = repos.slice(0, 3).map((r) => `• ${r.name}${r.language ? ` (${r.language})` : ""} – ${t("zuletzt {d}", { d: day(r.pushed_at) })}`);
    const top = [...own].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
    const lines = [t("GitHub ({u}): {r} öffentliche Repos, {s} Sterne, {f} Follower.", { u: user, r: u.public_repos ?? repos.length, s: stars, f: u.followers ?? 0 })];
    if (top && top.stargazers_count > 0) lines.push(t("Beliebtestes Repo: {n} ({s} Sterne).", { n: top.name, s: top.stargazers_count }));
    if (recent.length) lines.push(t("Zuletzt bearbeitet:"), ...recent);
    void q;
    return reply(lines.join("\n"), [t("GitHub (öffentliche Daten, ohne Anmeldung)")], [link(t("GitHub-Profil"), `https://github.com/${user}`), ...repos.slice(0, 2).map((r) => link(r.name, r.html_url))]);
  } catch { return reply(t("GitHub antwortet gerade nicht (oder den Namen „{u}“ gibt es nicht).", { u: user }), [], [link(t("GitHub-Profil"), `https://github.com/${user}`)]); }
}

// ---------------------------------------------------------------- Chess.com details

export const asksChessDetails = (q: string) => /\b(chess\.?com|schach|lichess)\b/i.test(q) && /\b(letzte[sn]?\s+(?:partie|spiel)|bilanz|siege|gewonnen|verloren|aktuell\w*\s+partie|wie\s+viele\s+partien)\b/i.test(q) && /\b(mein\w*|ich|meine[nrm]?|habe)\b/i.test(q);

export async function chessDetailsAnswer(q: string, f: typeof fetch = fetch): Promise<AssistantReply | null> {
  void f;
  const cc = storedStr("pgl.mg.ch.ccAccount");
  if (!CC.test(cc)) return reply(t("Für Chess.com ist noch kein Name gespeichert – sag „Mein Chess.com ist hikaru“ oder trag ihn im Schach unter „Konto“ ein."), [t("Dieses Gerät")]);
  try {
    if (/bilanz|siege|gewonnen|verloren|wie\s+viele\s+partien/i.test(q)) {
      const p = await chessComProfile(cc);
      const lines = p.ratings.map((r) => `${r.kind}: ${r.rating} – ${r.win} ${t("Siege")}, ${r.loss} ${t("Niederlagen")}, ${r.draw} ${t("Remis")}`);
      return reply(lines.length ? `Chess.com (${p.name}):\n${lines.join("\n")}` : t("Auf Chess.com gibt es noch keine gewerteten Partien."), [t("Chess.com (öffentlich, ohne Anmeldung)")], [link(t("Chess.com-Profil"), `https://www.chess.com/member/${cc}`)]);
    }
    const [g] = await chessComGames(cc, undefined, 1);
    if (!g) return reply(t("Ich finde keine aktuellen Partien von {u} auf Chess.com.", { u: cc }), []);
    const white = g.white.name.toLowerCase() === cc.toLowerCase(), mine = white ? g.white : g.black, opp = white ? g.black : g.white;
    const res = g.result === "1/2-1/2" ? t("Remis") : (g.result === "1-0") === white ? t("gewonnen") : t("verloren");
    return reply(t("Deine letzte Chess.com-Partie ({d}): {r} mit {c} gegen {o}{x}.", { d: new Date(g.date).toLocaleDateString("de-DE"), r: res, c: white ? t("Weiß") : t("Schwarz"), o: `${opp.name}${opp.rating ? ` (${opp.rating})` : ""}`, x: g.opening ? `, ${g.opening}` : "" }) + (mine.accuracy ? ` ${t("Genauigkeit: {a} %.", { a: Math.round(mine.accuracy) })}` : ""), [t("Chess.com (öffentlich, ohne Anmeldung)")], [link(t("Partie ansehen"), g.url)]);
  } catch { return reply(t("Chess.com antwortet gerade nicht."), []); }
}

// ---------------------------------------------------------------- Discord server (public invite info)

export const asksDiscord = (q: string) => /\bdiscord\b/i.test(q) && /\b(mein\w*|meine[nrm]?|ich)\b/i.test(q) && /\b(server|mitglieder|online|wie\s+viele|leute|aktiv)\b/i.test(q);

export async function discordAnswer(f: typeof fetch = fetch): Promise<AssistantReply | null> {
  const code = read().discord;
  if (!code || !DC.test(code)) return reply(t("Ich kann dein Discord nur über einen öffentlichen Einladungslink ansehen: sag „Mein Discord-Server ist discord.gg/abc“. Deine privaten Nachrichten und Konten bleiben tabu – dafür gibt Discord keinen offenen Zugang."), [t("Dieses Gerät")]);
  try {
    const i = await getJson<{ guild?: { name?: string; description?: string | null }; approximate_member_count?: number; approximate_presence_count?: number }>(`https://discord.com/api/v10/invites/${code}?with_counts=true`, f);
    if (!i.guild?.name) return null;
    return reply(t("Discord „{n}“: {m} Mitglieder, davon {o} gerade online.", { n: i.guild.name, m: i.approximate_member_count ?? "?", o: i.approximate_presence_count ?? "?" }) + (i.guild.description ? `\n${i.guild.description}` : ""), [t("Discord (öffentliche Einladungsinfo)")], [link(t("Server öffnen"), `https://discord.gg/${code}`)]);
  } catch { return reply(t("Discord antwortet gerade nicht oder der Einladungslink ist abgelaufen."), [], [link(t("Discord öffnen"), `https://discord.gg/${code}`)]); }
}

export async function accountAnswer(q: string, f: typeof fetch = fetch): Promise<AssistantReply | null> {
  const saved = saveAccountAnswer(q); if (saved) return saved;
  if (asksGithub(q)) return githubAnswer(q, f);
  if (asksChessDetails(q)) return chessDetailsAnswer(q, f);
  if (asksDiscord(q)) return discordAnswer(f);
  return null;
}
