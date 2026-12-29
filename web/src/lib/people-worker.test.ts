// "Freunde finden" in the cloud: the worker's own code on a real SQL database.
import { expect, it } from "vitest";
// @ts-expect-error plain JS module of the worker
import { deletePeopleData, handlePeople, movePeopleData } from "../../../cloud-account-worker/src/people.js";

const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as unknown as { DatabaseSync: new (p: string) => { exec(s: string): void; prepare(s: string): { all(...a: unknown[]): unknown[]; run(...a: unknown[]): { changes: number } } } };
const db = new DatabaseSync(":memory:"); db.exec("CREATE TABLE accounts (user TEXT PRIMARY KEY)"); for (const u of ["nils", "anna", "ben", "a_b"]) db.prepare("INSERT INTO accounts VALUES (?1)").run(u);
const stmt = (sql: string, a: unknown[] = []) => { const run = async () => (/^\s*select/i.test(sql) ? { results: db.prepare(sql).all(...a) } : { results: [], meta: { changes: db.prepare(sql).run(...a).changes } }); return { bind: (...b: unknown[]) => stmt(sql, b), first: async () => (await run()).results[0] ?? null, all: run, run }; };
const env = { DB: { prepare: (s: string) => stmt(s), batch: async (l: { run(): Promise<unknown> }[]) => { for (const x of l) await x.run(); } } };
type R = { ok: boolean; error?: string; list: { user: string; name: string }[]; me: { name: string; hidden: boolean }; in: { user: string; name: string }[]; done: { user: string; name: string; code: string }[]; code?: string; name?: string };
const json = (b: unknown) => b, fail = (error: string) => ({ ok: false, error }), api = (action: string, user: string, body: object = {}, now?: number) => handlePeople(env, action, user, body, {}, { json, fail }, now) as Promise<R>;
const A = "ABCDEF", B = "GHJKLM";

it("Suche, eindeutige Namen, unsichtbar, Anfrage annehmen und ablehnen – Codes verschwinden danach", async () => {
  expect((await api("people", "nils")).list.map((x) => x.user)).toEqual(["a_b", "anna", "ben"]); expect((await api("people", "nils", { q: "_" })).list.map((x) => x.user)).toEqual(["a_b"]);                 // the sign itself, not "anything"
  expect((await api("people", "nils")).me).toEqual({ name: "nils", hidden: false });                              // the user name is the standard name
  expect(await api("peopleme", "anna", { name: "Anna B." })).toMatchObject({ name: "Anna B." }); expect((await api("people", "nils", { q: "anna b" })).list).toEqual([{ user: "anna", name: "Anna B." }]);
  for (const n of ["anna b.", "NILS"]) expect((await api("peopleme", "ben", { name: n })).error).toBe("name-taken"); expect((await api("peopleme", "anna", { name: "ANNA B." })).ok).toBe(true); await api("peopleme", "anna", { name: "Anna B." });
  await api("peopleme", "ben", { hidden: true }); expect((await api("people", "nils")).list.map((x) => x.user)).not.toContain("ben");
  expect((await api("friendask", "nils", { to: "nils", code: A })).error).toBe("invalid-params"); expect((await api("friendask", "nils", { to: "wer", code: A })).error).toBe("not-found"); expect((await api("friendask", "nils", { to: "anna", code: A })).ok).toBe(true);
  expect((await api("friendbox", "anna")).in).toMatchObject([{ user: "nils", name: "nils" }]); expect(JSON.stringify(await api("friendbox", "anna"))).not.toContain(A); expect((await api("friendbox", "ben")).in).toEqual([]);
  expect((await api("friendreply", "ben", { who: "nils", ok: true, code: B })).error).toBe("not-found");          // only the person asked can answer
  expect(await api("friendreply", "anna", { who: "nils", ok: true, code: B })).toMatchObject({ code: A, name: "nils" }); expect((await api("friendbox", "nils")).done).toEqual([{ user: "anna", name: "Anna B.", code: B }]);
  expect((await api("friendbox", "nils", { got: ["anna"] })).done).toEqual([]); expect(db.prepare("SELECT * FROM friend_asks").all()).toEqual([]);
  await api("friendask", "nils", { to: "ben", code: A }); await api("friendreply", "ben", { who: "nils", ok: false }); await api("friendask", "nils", { to: "ben", code: A }); expect((await api("friendbox", "ben")).in).toEqual([]);   // refused stays refused
  await movePeopleData(env, "anna", "anja"); expect(db.prepare("SELECT user FROM people WHERE name = 'Anna B.'").all()).toMatchObject([{ user: "anja" }]); await deletePeopleData(env, "ben"); expect(db.prepare("SELECT * FROM friend_asks").all()).toEqual([]);
});
