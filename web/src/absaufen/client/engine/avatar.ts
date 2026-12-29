// The clumsy diver: one skinned mesh with 11 rigid bones per person (one draw call), animated in code.
import * as THREE from "three";
import { thingGeometry } from "./things";
import { COLORS, EMOTE_TIME, GUEST_HAT, type EmoteId, type ItemId } from "../../shared/balance";
import type { Look, PlayerState } from "../../shared/protocol";
import { FLAG } from "../../shared/protocol";
import type { Level } from "../graphics";
import { merge, primitive, at, type Assets, type Part } from "./assets";
import { PAL, TextSprite, VoiceSign, solid, type SolidMaterial } from "./materials";
import { stolenHat } from "./guests";
import { Ragdoll } from "./ragdoll";
import type { Level as Hall } from "../../shared/level";

const BONES = ["root", "hips", "chest", "head", "armL", "handL", "armR", "handR", "legL", "footL", "legR", "footR"] as const;
/** Bones of the face, all on the head: rest position in the standing figure. */
const FACE = { eyeL: [0.062, 1.35, 0.243], eyeR: [-0.062, 1.35, 0.243], pupilL: [0.06, 1.348, 0.262], pupilR: [-0.06, 1.348, 0.262], browL: [0.064, 1.427, 0.25], browR: [-0.064, 1.427, 0.25], smile: [0, 1.278, 0.255], mouth: [0, 1.262, 0.252], sad: [0, 1.242, 0.255] } as const;
type FaceBone = keyof typeof FACE;
type BoneName = (typeof BONES)[number];
const TRINKET_BONE: BoneName[] = ["head", "chest", "chest", "chest", "head", "hips"];
export type Mood = "calm" | "happy" | "sad" | "scared";
/** The parts of the suit that decide how the figure looks. */
/** A guest's hat as a hat of your own: the right way round and as big as a helmet needs it. */
const guestHats = new Map<number, THREE.BufferGeometry>();
function guestHat(n: number) { let g = guestHats.get(n); if (!g) { g = stolenHat(n).clone().rotateY(Math.PI).scale(1.35, 1.35, 1.35).translate(0, 0.36, 0); guestHats.set(n, g); } return g; }
export type Dress = Look & Partial<Pick<PlayerState, "off" | "pets" | "topper" | "bare">>;
/** Stands for "nothing": without normals three would build a flat-shaded variant that our shader does not support. */
const EMPTY = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(new Array(9).fill(0), 3)).setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
const ALL_BONES: string[] = [...BONES, ...Object.keys(FACE)];
const MESH_BONE: [string, BoneName][] = [["torso", "chest"], ["sleeveL", "armL"], ["gloveL", "handL"], ["sleeveR", "armR"], ["gloveR", "handR"], ["thighL", "legL"], ["bootL", "footL"], ["thighR", "legR"], ["bootR", "footR"]];

const face = (() => {
  let g: [THREE.BufferGeometry, FaceBone][] | null = null;
  const one = (...parts: Part[]) => merge(parts);
  return () => g ??= [
    ...(["eyeL", "eyeR"] as const).map((b): [THREE.BufferGeometry, FaceBone] => [one({ geo: primitive(new THREE.SphereGeometry(0.058, 14, 10), "#FFFDF4"), matrix: at(FACE[b][0], FACE[b][1], FACE[b][2], 0, 1, 1.2, 0.36) }), b]),
    ...(["pupilL", "pupilR"] as const).map((b): [THREE.BufferGeometry, FaceBone] => [one({ geo: primitive(new THREE.SphereGeometry(0.025, 10, 8), PAL.ink), matrix: at(FACE[b][0], FACE[b][1], FACE[b][2], 0, 1, 1.15, 0.3) }, { geo: primitive(new THREE.SphereGeometry(0.008, 6, 5), "#FFFDF4"), matrix: at(FACE[b][0] + 0.009, FACE[b][1] + 0.011, FACE[b][2] + 0.007, 0, 1, 1, 0.4) }), b]),
    ...(["browL", "browR"] as const).map((b): [THREE.BufferGeometry, FaceBone] => [one({ geo: primitive(new THREE.CapsuleGeometry(0.011, 0.06, 2, 6).rotateZ(Math.PI / 2), PAL.ink), matrix: at(FACE[b][0], FACE[b][1], FACE[b][2]) }), b]),
    [one({ geo: primitive(new THREE.TorusGeometry(0.05, 0.0105, 5, 12, Math.PI).rotateZ(Math.PI), PAL.ink), matrix: at(...FACE.smile) }), "smile"],
    [one({ geo: primitive(new THREE.SphereGeometry(0.038, 12, 8), PAL.ink), matrix: at(FACE.mouth[0], FACE.mouth[1], FACE.mouth[2], 0, 1, 1, 0.35) }, { geo: primitive(new THREE.SphereGeometry(0.02, 8, 6), "#C2504A"), matrix: at(0, FACE.mouth[1] - 0.012, FACE.mouth[2] + 0.006, 0, 1, 0.6, 0.35) }), "mouth"],
    [one({ geo: primitive(new THREE.TorusGeometry(0.042, 0.0105, 5, 12, Math.PI), PAL.ink), matrix: at(...FACE.sad) }), "sad"],
  ];
})();
/** Without the helmet: a round head with a red nose and three stubborn hairs. */
let bald: THREE.BufferGeometry | null = null;
const bareHead = () => bald ??= merge([
  { geo: primitive(new THREE.SphereGeometry(0.225, 18, 14), "#F4B08C"), matrix: at(0, 1.34, 0.045, 0, 1, 1.04, 0.95) }, { geo: primitive(new THREE.SphereGeometry(0.04, 10, 8), "#E8604C"), matrix: at(0, 1.312, 0.272) },
  ...[-1, 1].map((s) => ({ geo: primitive(new THREE.SphereGeometry(0.05, 10, 8), "#E99B78"), matrix: at(s * 0.225, 1.33, 0.03, 0, 0.5, 1, 0.8) })),
  ...[-0.35, 0, 0.35].map((r) => ({ geo: primitive(new THREE.CapsuleGeometry(0.009, 0.11, 2, 6).rotateZ(r).translate(-r * 0.12, 0, 0), PAL.ink), matrix: at(0, 1.6, 0.02) })),
]);
/** The face each gesture makes. */
const EMOTE_MOOD: Partial<Record<EmoteId, Mood>> = { wave: "happy", cheer: "happy", clap: "happy", thumbs: "happy", laugh: "happy", dance: "happy", highfive: "happy", hug: "happy", facepalm: "sad", beg: "sad", cry: "sad", pray: "scared", no: "sad" };

/** `duet` runs from the moment both found each other; `talk` is the loudness of the voice, 0…1. */
export interface Pose { speed: number; flags: number; emote: string; pitch: number; vy: number; duet?: number; talk?: number; /** what the eyes follow */ gaze?: { x: number; y: number; z: number } | null; drowned?: boolean; vx?: number; vz?: number; /** what the body falls onto */ level?: Hall; water?: number; /** holds somebody up in the air */ hoist?: boolean }

export class Avatar {
  root = new THREE.Group();
  mesh: THREE.SkinnedMesh;
  mat: SolidMaterial;
  bones = {} as Record<BoneName, THREE.Bone>; private face = {} as Record<FaceBone, THREE.Bone>;
  label: TextSprite; sign = new VoiceSign(); private talkFor = 0;
  bubble: TextSprite;
  private hatMesh: THREE.Mesh; private top = -1;
  private inHand: THREE.Mesh; private handKind = "";
  private pets: { mesh: THREE.Mesh; id: ItemId; x: number; y: number; z: number }[] = [];
  legless = false;
  private key = "";
  private phase = Math.random() * 6;
  private t = Math.random() * 10;
  private act = { push: 0, throw: 0, bonk: 0, reach: 0 }; private target = new THREE.Vector3();
  /** Falling over: a spring, so the body swings into its place, and the time since it began. */
  private tumble = 0; private tumbleV = 0; private fallT = 9; private fallSide = 1; private lying = 0;
  private mood: Mood = "calm"; private moodUntil = 0; private blink = 2; private smile = 0; private sad = 0; private open = 0; private wide = 0; private eyesShut = 0;
  private stolen: THREE.Mesh | null = null; private topper = 0;
  private hipsZ = 0; private doll: Ragdoll; private riseT = 0;
  hatOn = true; private hatLift = 0;
  private hatFly = 0;

  constructor(private assets: Assets, quality: Level, look: Dress, name: string) {
    this.mat = solid(quality);
    for (const n of BONES) { const b = new THREE.Bone(); b.name = n; this.bones[n] = b; }
    for (const n of BONES) {
      const p = this.parent(n), w = assets.joints.get(n) ?? new THREE.Vector3();
      if (p) { this.bones[p].add(this.bones[n]); this.bones[n].position.copy(w).sub(assets.joints.get(p) ?? new THREE.Vector3()); }
    }
    for (const n of Object.keys(FACE) as FaceBone[]) { const b = this.face[n] = new THREE.Bone(), h = assets.joints.get("head")!; b.position.set(FACE[n][0] - h.x, FACE[n][1] - h.y, FACE[n][2] - h.z); this.bones.head.add(b); }
    this.root.add(this.bones.root); this.doll = new Ragdoll(assets.joints);
    this.root.updateMatrixWorld(true);
    this.mesh = new THREE.SkinnedMesh(new THREE.BufferGeometry(), this.mat);
    this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.hatMesh = new THREE.Mesh(EMPTY, this.mat); this.inHand = new THREE.Mesh(EMPTY, this.mat);
    this.rebuild(look);
    this.mesh.bind(new THREE.Skeleton([...BONES.map((n) => this.bones[n]), ...Object.values(this.face)]), new THREE.Matrix4());
    this.root.add(this.mesh);
    this.hatMesh.castShadow = this.inHand.castShadow = true; this.inHand.visible = false;
    this.bones.head.add(this.hatMesh); this.root.add(this.inHand);
    this.label = new TextSprite({ size: 0.2 });
    this.label.position.y = 2.0; this.label.set(name);
    this.bubble = new TextSprite({ size: 0.24, back: PAL.cream, color: PAL.ink });
    this.bubble.position.y = 2.28; this.bubble.visible = false;
    this.root.add(this.label, this.bubble, this.sign);
  }
  private parent(n: BoneName): BoneName | null {
    const p = this.assets.parents.get(n);
    return p && (BONES as readonly string[]).includes(p) ? (p as BoneName) : null;
  }

  rebuild(look: Dress) {
    const A = this.assets, off = look.off ?? [];
    /** Clothes load after the start: until then the free part (or nothing) is worn. */
    const own = (kind: string, i: number | undefined, end = "") => (i && A.has(`${kind}_${i}${end}`) ? i : 0);
    const top = look.top === 1 ? 1 : (look.top ?? 0) > GUEST_HAT ? look.top! : own("top", look.top), mask = own("face", look.face), wear = own("wear", look.wear), gear = own("glove", look.gear, "L"), trinket = own("trinket", look.trinket), back = A.has(`back_${look.back}`) ? look.back : 0;
    this.legless = off.includes("legs");
    // tall helmets carry the hat higher up
    const neck = A.joints.get("head")!, dome = A.geometry(`helmet_${look.helmet}`); dome.boundingBox ?? dome.computeBoundingBox(); this.hatLift = Math.max(0, dome.boundingBox!.max.y - 1.57) * 0.4; if (this.hatOn) this.hatMesh.position.y = this.hatLift;
    if (top !== this.top) { this.top = top; this.hatMesh.geometry = top > GUEST_HAT ? guestHat(top - GUEST_HAT) : top ? A.pivoted(top === 1 ? "hat" : `top_${top}`, neck.x, neck.y, neck.z) : EMPTY; }
    // a hat taken from a guest sits on top of whatever is worn
    const topper = look.topper ?? 0; if (topper !== this.topper || !this.stolen) { this.topper = topper; if (!this.stolen) { this.stolen = new THREE.Mesh(EMPTY, this.mat); this.stolen.castShadow = true; this.bones.head.add(this.stolen); } this.stolen.geometry = topper ? stolenHat(topper) : EMPTY; this.stolen.scale.setScalar(1.35); }
    this.stolen.position.set(0, dome.boundingBox!.max.y - neck.y + (top ? 0.2 : 0.02), 0); this.stolen.visible = topper > 0; this.stolen.rotation.set(0, Math.PI, 0.08);
    this.keepPets(look.pets ?? []);
    this.mat.own.uTint.value.set(COLORS[look.color] ?? COLORS[0]);
    this.mat.own.uPattern.value = look.pattern;
    const key = [look.helmet, back, mask, wear, gear, trinket, off.join(), look.bare].join("|");
    if (key === this.key) return;
    this.key = key;
    const body = this.legless ? MESH_BONE.filter(([, b]) => !/^(leg|foot)/.test(b)) : MESH_BONE;
    const list: [THREE.BufferGeometry, BoneName | FaceBone][] = [...body.map(([m, b]) => [A.geometry(gear ? m.replace(/^(glove|boot)/, `$1_${gear}`) : m), b] as [THREE.BufferGeometry, BoneName]),
      [look.bare ? bareHead() : A.geometry(`helmet_${look.helmet}`), "head"], [A.geometry(`back_${back}`), "chest"], ...face()];
    this.hatMesh.scale.setScalar(look.bare ? 0.001 : 1);
    if (mask) list.push([A.geometry(`face_${mask}`), "head"]);
    if (wear) list.push([A.geometry(`wear_${wear}`), "chest"]);
    if (trinket) list.push([A.geometry(`trinket_${trinket}`), TRINKET_BONE[trinket]]);
    if (off.includes("eye")) list.push([A.geometry("plaster"), "head"]);
    if (this.legless) list.push([A.geometry("roller"), "hips"]);
    const g = merge(list.map(([geo]) => ({ geo })));
    const n = g.getAttribute("position").count, idx = new Uint8Array(n * 4), w = new Uint8Array(n * 4);
    let o = 0;
    for (const [geo, bone] of list) { const c = geo.getAttribute("position").count, b = ALL_BONES.indexOf(bone); for (let i = 0; i < c; i++, o++) { idx[o * 4] = b; w[o * 4] = 255; } }
    g.setAttribute("skinIndex", new THREE.BufferAttribute(idx, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4, true));
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
  }

  /** What everybody can see in the gloves. */
  hold(kind: string) {
    if (kind === this.handKind) return;
    this.handKind = kind; this.inHand.visible = kind !== "";
    if (kind) this.inHand.geometry = kind === "guest" ? EMPTY : thingGeometry(this.assets, kind);
  }
  private keepPets(ids: ItemId[]) {
    if (ids.length === this.pets.length && ids.every((id, i) => this.pets[i].id === id)) return;
    for (const p of this.pets) p.mesh.removeFromParent();
    this.pets = ids.map((id) => { const mesh = new THREE.Mesh(this.assets.geometry(`i_${id}`), this.mat); mesh.castShadow = true; return { mesh, id, x: this.root.position.x, y: this.root.position.y, z: this.root.position.z }; });
  }
  /** Pets trot behind their person in the world, not in the figure. */
  updatePets(scene: THREE.Object3D, dt: number, show: boolean) {
    this.pets.forEach((p, i) => {
      if (!p.mesh.parent) scene.add(p.mesh);
      const r = this.root.position, yaw = this.root.rotation.y, side = i ? -0.55 : 0.55, tx = r.x - Math.sin(yaw) * 0.75 + Math.cos(yaw) * side, tz = r.z - Math.cos(yaw) * 0.75 - Math.sin(yaw) * side;
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), k = d > 6 ? 1 : Math.min(1, dt * 3.2);
      p.x += dx * k; p.z += dz * k; p.y += (r.y - p.y) * Math.min(1, dt * 8);
      const jelly = p.id === "jelly", go = Math.min(1, d);
      p.mesh.visible = show; p.mesh.position.set(p.x, p.y + (jelly ? 0.75 + Math.sin(this.t * 2) * 0.12 : Math.abs(Math.sin(this.t * 12)) * 0.05 * go), p.z);
      p.mesh.rotation.set(0, d > 0.1 ? Math.atan2(dx, dz) : yaw, jelly ? Math.sin(this.t * 1.5) * 0.12 : 0);
      if (jelly) p.mesh.scale.set(1 + Math.sin(this.t * 4) * 0.06, 1 - Math.sin(this.t * 4) * 0.08, 1 + Math.sin(this.t * 4) * 0.06);
    });
  }

  /** Shows a feeling for a while, for example after a win. */
  feel(mood: Mood, seconds: number) { this.mood = mood; this.moodUntil = this.t + seconds; }
  private updateFace(dt: number, p: Pose, asleep: boolean, tumbling: boolean, fizz: boolean, singing: boolean) {
    const e = p.emote as EmoteId | "", mood: Mood = tumbling ? "scared" : e && EMOTE_MOOD[e] ? EMOTE_MOOD[e] : this.t < this.moodUntil ? this.mood : p.drowned || p.flags & FLAG.float ? "scared" : "calm";
    const talk = singing ? 0.35 + 0.5 * Math.abs(Math.sin(this.t * 7)) : Math.min(1, p.talk ?? 0), k = Math.min(1, dt * 12);
    this.blink -= dt; if (this.blink < 0) this.blink = 1.6 + Math.random() * 3.6;
    const shut = asleep || p.emote === "sleep" || e === "pray" || (e === "hug" && p.duet !== undefined) ? 1 : e === "laugh" || (e === "cry" && Math.sin(this.t * 2) > 0) ? 0.75 : this.blink < 0.13 ? 1 : 0;
    const open = p.drowned ? 0.28 : Math.max(talk, asleep ? 0.2 + 0.12 * Math.sin(this.t * 1.2) : 0, mood === "scared" ? 0.75 : 0, e === "laugh" ? 0.7 + 0.3 * Math.sin(this.t * 15) : e === "cheer" ? 0.8 : e === "trumpet" ? 0.35 : e === "cry" ? 0.55 : 0);
    this.open += (open - this.open) * Math.min(1, dt * 22); this.eyesShut += (shut - this.eyesShut) * Math.min(1, dt * 30);
    const flat = Math.max(0, 1 - this.open * 3.2);
    this.smile += ((mood === "happy" ? 1.15 : mood === "calm" ? 0.72 : 0) * flat - this.smile) * k; this.sad += ((mood === "sad" ? 1 : 0) * flat - this.sad) * k; this.wide += ((mood === "scared" ? 1 : 0) - this.wide) * k;
    const F = this.face, z = 0.001, eye = Math.max(0.09, 1 - this.eyesShut) * (1 + this.wide * 0.22), big = 1 + this.wide * 0.18;
    F.eyeL.scale.set(big, eye * (fizz ? 0.55 : 1), big); F.eyeR.scale.set(big * (fizz ? 1.2 : 1), eye * (fizz ? 1.2 : 1), big);
    // the pupils follow whoever or whatever is interesting
    { const g = p.gaze, R = this.root; let gx = 0, gy = 0; if (g) { const dx = g.x - R.position.x, dz = g.z - R.position.z, a = Math.atan2(dx, dz) - R.rotation.y - this.bones.head.rotation.y, l = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(l) < 2) { gx = Math.max(-1, Math.min(1, l * 1.1)); gy = Math.max(-1, Math.min(1, Math.atan2(g.y - R.position.y - 1.35, Math.hypot(dx, dz) || 1) * 1.6)); } } this.lookX += (gx - this.lookX) * Math.min(1, dt * 9); this.lookY += (gy - this.lookY) * Math.min(1, dt * 9); }
    for (const [b, n] of [[F.pupilL, "pupilL"], [F.pupilR, "pupilR"]] as const) { const H = this.assets.joints.get("head")!; b.position.set(FACE[n][0] - H.x + this.lookX * 0.026, FACE[n][1] - H.y + this.lookY * 0.03 * eye, FACE[n][2] - H.z - Math.abs(this.lookX) * 0.004); b.scale.set(big * (fizz ? 0.7 : 1), eye < 0.3 ? 0.05 : eye * (fizz ? 0.7 : 1), eye < 0.3 ? 0.05 : 1); }
    F.smile.scale.set(Math.max(z, this.smile), Math.max(z, this.smile * (mood === "happy" ? 1.05 : 0.6)), this.smile > 0.03 ? 1 : z); F.sad.scale.set(Math.max(z, this.sad), Math.max(z, this.sad * 0.8), this.sad > 0.03 ? 1 : z);
    F.mouth.scale.set(this.open > 0.03 ? 0.55 + this.open * 0.5 : z, this.open > 0.03 ? 0.2 + this.open : z, this.open > 0.03 ? 1 : z);
    const tilt = mood === "sad" || mood === "scared" ? 0.42 : mood === "happy" ? 0.08 : 0, lift = mood === "scared" ? 0.022 : mood === "happy" ? 0.014 : 0, h = this.assets.joints.get("head")!;
    for (const [b, s] of [[F.browL, 1], [F.browR, -1]] as const) { b.rotation.z += (-s * tilt - b.rotation.z) * k; b.position.y += (FACE.browL[1] - h.y + lift - this.eyesShut * 0.012 - b.position.y) * k; }
  }
  private lookX = 0; private lookY = 0;
  /** Holds on to something for as long as this is called. */
  grip(at: THREE.Vector3) { this.target.copy(at); this.act.reach = 0.5; }
  private lastEmote = ""; private emoteAt = 0;
  trigger(a: "push" | "throw" | "bonk") { this.act[a] = 1; }
  /** The arm goes to a button that this person has just pressed. */
  reach(at: THREE.Vector3) { this.target.copy(at); this.act.reach = 1; }

  update(dt: number, p: Pose) {
    this.t += dt;
    this.talkFor = (p.talk ?? 0) > 0 ? 0.45 : Math.max(0, this.talkFor - dt); this.sign.visible = this.talkFor > 0;
    if (this.sign.visible) { this.sign.position.y = this.bubble.visible ? 2.62 : 2.34; this.sign.scale.setScalar(0.3 + 0.14 * Math.min(1, (p.talk ?? 0) * 1.6)); }
    const B = this.bones, t = this.t, f = p.flags;
    const swim = (f & FLAG.swimming) > 0, air = !(f & FLAG.grounded) && !swim, crouch = (f & FLAG.crouching) > 0, carry = (f & FLAG.carrying) > 0;
    const asleep = (f & FLAG.asleep) > 0, float = (f & FLAG.float) > 0, tumbling = (f & FLAG.ragdoll) > 0;
    const fizz = (f & FLAG.fizz) > 0, carried = (f & FLAG.carried) > 0, singing = (f & FLAG.singing) > 0;
    for (const k of ["push", "throw", "bonk", "reach"] as const) this.act[k] = Math.max(0, this.act[k] - dt * 3);
    this.updateFace(dt, p, asleep, tumbling, fizz, singing);
    if (tumbling && p.level) { // limp: the points move, the bones follow
      const R = this.root.position; if (!this.doll.on) { this.fallT = 0; this.doll.start(this.root, p.vx ?? 0, p.vy, p.vz ?? 0, Math.random() < 0.5 ? -1 : 1); }
      this.fallT += dt; this.doll.step(dt, R.x, R.y, R.z, p.level, p.water ?? -99); this.doll.apply(B, this.root); this.tumble = 0; this.riseT = 0.55; this.inHand.visible = false; return;
    }
    if (this.doll.on) { this.doll.on = false; this.inHand.visible = this.handKind !== ""; }
    this.riseT = Math.max(0, this.riseT - dt);
    if (tumbling && this.tumble < 0.1 && this.fallT > 1) { this.fallT = 0; this.fallSide = Math.random() < 0.5 ? -1 : 1; }
    this.fallT += dt;
    // a soft spring on the way down, a calm push on the way up
    if (tumbling) { const h = Math.min(dt, 0.05); this.tumbleV += ((1 - this.tumble) * 95 - this.tumbleV * 9) * h; this.tumble += this.tumbleV * h; }
    else { this.tumbleV = 0; this.tumble += -this.tumble * Math.min(1, dt * 4.5); if (this.tumble < 0.004) this.tumble = 0; }
    const limp = Math.exp(-this.fallT * 1.5), rising = this.riseT > 0 ? Math.sin((this.riseT / 0.55) * Math.PI) : tumbling ? 0 : Math.sin(Math.min(1, Math.max(0, this.tumble)) * Math.PI);
    this.phase += dt * (2.2 + p.speed * 2.1);
    const s = Math.min(1, p.speed / 4), run = Math.min(1, Math.max(0, p.speed - 4) / 2), ph = this.phase;
    // waddle: the whole body rocks from foot to foot
    let hipsY = Math.abs(Math.sin(ph)) * 0.05 * s, roll = Math.sin(ph) * 0.13 * s, lean = 0.1 * s + 0.22 * run;
    let legL = Math.sin(ph) * (0.75 * s), legR = -legL, armLx = Math.sin(ph) * 0.7 * s, armRx = -Math.sin(ph) * 0.7 * s, armLz = 0.16 + 0.12 * run, armRz = -armLz;
    let headX = -p.pitch * 0.5, headZ = Math.sin(ph + 0.6) * 0.06 * s, headY = 0, chestY = Math.sin(ph) * 0.1 * s, whole = 0;
    const idle = 1 - s;
    hipsY += Math.sin(t * 1.9) * 0.012 * idle; armLz += Math.sin(t * 1.9) * 0.03 * idle; armRz -= Math.sin(t * 1.9) * 0.03 * idle;
    headY += Math.sin(t * 0.6) * 0.25 * idle;
    if (crouch) { hipsY -= 0.24; legL = 1.15 + legL * 0.5; legR = 1.15 + legR * 0.5; lean += 0.45; headX -= 0.3; }
    if (air) { legL = 0.7; legR = -0.35; armLz = 1.7 + Math.sin(t * 22) * 0.25; armRz = -1.7 - Math.sin(t * 22) * 0.25; armLx = armRx = 0; }
    if (swim) { // breast stroke with fluttering feet
      const st = Math.sin(t * 5);
      lean = 0.5 + 0.55 * s; legL = Math.sin(t * 9) * 0.5 - lean * 0.3; legR = -Math.sin(t * 9) * 0.5 - lean * 0.3; armLx = -2.2 + st * 0.6; armRx = -2.2 + st * 0.6; armLz = 0.5 + st * 0.5; armRz = -armLz; headX -= lean * 0.8; roll *= 0.4;
    }
    if (carry) { armLx = armRx = -1.35; armLz = -0.12; armRz = 0.12; }
    if (p.hoist) { armLx = armRx = -2.95 + Math.sin(t * 5) * 0.05; armLz = 0.12; armRz = -0.12; roll += Math.sin(t * 3) * 0.05; }
    if (float) { armLz = 1.4 + Math.sin(t * 4) * 0.4; armRz = -armLz; legL = Math.sin(t * 5) * 0.6; legR = -legL; roll = Math.sin(t * 2) * 0.35; }
    if (asleep) { lean = 0.35; headX = 0.55; headY = 0; armLx = armRx = 0.1; hipsY = Math.sin(t * 1.2) * 0.02; }
    if (this.legless && !swim) { hipsY = Math.sin(ph * 2) * 0.012 * s; roll *= 0.4; lean *= 0.6; if (!carry) { armLx = Math.sin(ph) * 1.1 * s + 0.2; armRx = -Math.sin(ph) * 1.1 * s + 0.2; } }
    if (fizz) { roll += Math.sin(t * 2.6) * 0.2; headZ += Math.sin(t * 3.4) * 0.25; whole += Math.sin(t * 1.3) * 0.2; }
    if (carried) { lean = 0; legL = 0.5 + Math.sin(t * 6) * 0.25; legR = 0.5 - Math.sin(t * 6) * 0.25; armLz = 0.9 + Math.sin(t * 5) * 0.3; armRz = -armLz; armLx = armRx = 0; }
    if (singing) { const q = t * 5.2; roll = Math.sin(q) * 0.16; armRx = -2.1; armRz = 0.25; armLz = 1.6 + Math.sin(q) * 0.5; armLx = 0; headX = -0.25; hipsY += Math.abs(Math.sin(q)) * 0.06; }
    if (this.act.push > 0) { const k = Math.sin(this.act.push * Math.PI); armLx = armRx = -1.55 * k; lean += 0.3 * k; }
    if (this.act.reach > 0) { const k = Math.sin(this.act.reach * Math.PI) ** 0.6, dy = this.target.y - this.root.position.y - 1.15, dx = this.target.x - this.root.position.x, dz = this.target.z - this.root.position.z, d = Math.hypot(dx, dz), side = Math.atan2(dx, dz) - this.root.rotation.y, a = Math.atan2(Math.sin(side), Math.cos(side)); armRx += (-(Math.PI / 2) - Math.atan2(dy, d) - armRx) * k; armRz += (Math.max(-0.9, Math.min(0.9, a)) - armRz) * k; lean += 0.12 * k; }
    if (this.act.throw > 0) { const k = this.act.throw; armRx = -2.9 * k + 0.3; }
    if (this.act.bonk > 0) { headX += Math.sin(t * 40) * 0.2 * this.act.bonk; }
    switch (p.emote as EmoteId | "sleep" | "") {
      case "wave": armRz = -2.5 + Math.sin(t * 11) * 0.35; armRx = 0; headZ = -0.15; break;
      case "cheer": armLz = 2.7 + Math.sin(t * 14) * 0.2; armRz = -armLz; hipsY += Math.abs(Math.sin(t * 8)) * 0.16; armLx = armRx = 0; break;
      case "facepalm": armRx = -2.35; armRz = 0.42; headX = 0.45; headY = Math.sin(t * 4) * 0.15; break;
      case "beg": armLx = armRx = -1.5 + Math.sin(t * 9) * 0.12; armLz = -0.3; armRz = 0.3; hipsY -= 0.26; legL = legR = 1.2; headX = -0.35; break;
      case "dance": { const q = t * 6.6; hipsY += Math.abs(Math.sin(q)) * 0.1; roll = Math.sin(q) * 0.24; armLz = 1.2 + Math.sin(q) * 0.9; armRz = -1.2 + Math.sin(q) * 0.9; legL = Math.max(0, Math.sin(q)) * 0.9; legR = Math.max(0, -Math.sin(q)) * 0.9; whole = Math.sin(q * 0.25) * 0.8; headZ = -roll; break; }
      case "point": armRx = -1.55; armRz = 0; lean += 0.12; break;
      case "cry": armLx = armRx = -2.2; armLz = -0.32; armRz = 0.32; headX = 0.4; hipsY += Math.sin(t * 16) * 0.012; roll = Math.sin(t * 2.4) * 0.08; break;
      case "salute": armRx = -2.2; armRz = -0.5; lean = -0.06; headX = -0.1; break;
      case "clap": armLx = armRx = -1.35; { const c = Math.abs(Math.sin(t * 9)); armLz = -0.34 + c * 0.5; armRz = -armLz; hipsY += c * 0.015; } headX = -0.05; break;
      case "thumbs": armRx = -1.7 + Math.sin(t * 6) * 0.08; armRz = -0.12; headX = Math.sin(t * 6) * 0.1; lean = -0.05; break;
      case "no": headY = Math.sin(t * 9) * 0.6; armLz = 0.5; armRz = -0.5; armLx = armRx = 0.25; break;
      case "shrug": { const c = 0.5 + 0.5 * Math.sin(t * 3.4); armLx = armRx = -0.75; armLz = 0.75 + c * 0.35; armRz = -armLz; hipsY += c * 0.03; headZ = 0.2; headX = -0.1; break; }
      case "laugh": { const c = Math.sin(t * 15); lean = 0.28 + c * 0.05; hipsY += Math.abs(c) * 0.03; armLx = -1.05; armLz = -0.5; armRx = -1.5; armRz = -0.1 + c * 0.06; headX = -0.3 + c * 0.06; break; }
      case "bow": { const c = Math.sin(Math.min(1, ((t - this.emoteAt) / EMOTE_TIME.one) * 1.1) * Math.PI); lean = 1.25 * c; headX = 0.25 * c; armRx = -0.9 * c; armRz = 0.5 * c; armLx = 0.8 * c; armLz = 0.35; break; }
      case "pray": armLx = armRx = -1.55; armLz = -0.42; armRz = 0.42; headX = 0.32; lean = 0.12 + Math.sin(t * 2.2) * 0.05; break;
      case "trumpet": armLx = -2.05; armRx = -1.75 + Math.sin(t * 18) * 0.05; armLz = -0.3; armRz = 0.2; lean = -0.2 + Math.sin(t * 6) * 0.06; headX = -0.25; hipsY += Math.abs(Math.sin(t * 6)) * 0.03; break;
      case "sleep": legL = legR = 0; armLx = armRx = 0.05; armLz = 0.25; armRz = -0.25; headX = 0.05 + Math.sin(t * 1.3) * 0.03; lean = 0; break;
      case "sit": hipsY -= this.legless ? 0 : 0.36; legL = legR = 1.5; armLx = armRx = 0.35; armLz = 0.34; armRz = -0.34; lean = -0.12; headX = -0.05; break;
      case "highfive": { const d = p.duet; if (d === undefined) { armRx = -2.7 + Math.sin(t * 5) * 0.06; armRz = -0.1; hipsY += Math.abs(Math.sin(t * 5)) * 0.03; } else { const c = d < 0.45 ? -d * 1.2 : d < 0.62 ? (d - 0.45) / 0.17 : Math.max(0, 1 - (d - 0.62) * 1.6); armRx = -2.7 + c * 0.75; armRz = 0.05; lean = c * 0.22; hipsY += Math.max(0, c) * 0.1; } break; }
      case "hug": { const d = p.duet, c = d === undefined ? 0 : Math.min(1, d * 2.5) * Math.min(1, Math.max(0, (EMOTE_TIME.both - d) * 3)); armLx = armRx = -1.35; armLz = 0.85 - c * 1.3 + Math.sin(t * 4) * 0.08 * (1 - c); armRz = -armLz; lean = 0.18 * c; roll = c * Math.sin(t * 3.2) * 0.1; headZ = 0.28 * c; break; }
      case "rps": { const d = p.duet; if (d === undefined) { armLx = -1.2; armLz = -0.3; armRx = -1.25 - Math.max(0, Math.sin(t * 5)) * 0.35; armRz = 0.22; } else { const c = d < 1.35 ? Math.abs(Math.sin((d / 1.35) * Math.PI * 3)) : 0; armLx = -0.9; armLz = -0.2; armRx = -1.45 - c * 0.85; armRz = 0.04; hipsY += c * 0.02; } break; }
    }
    if (p.emote !== this.lastEmote) { this.lastEmote = p.emote; this.emoteAt = t; }
    if (rising > 0) { lean += rising * 0.75; legL = legR = rising * 1.3; hipsY -= rising * 0.2; armLx = armRx = -0.9 * rising; } // over the knees back onto the feet
    const k = Math.min(1, dt * 14), q = this.tumble;
    const rot = (b: THREE.Bone, x: number, y: number, z: number) => { b.rotation.x += (x - b.rotation.x) * k; b.rotation.y += (y - b.rotation.y) * k; b.rotation.z += (z - b.rotation.z) * k; };
    B.root.rotation.set(q * -1.5, whole + q * this.fallSide * (0.35 + 0.5 * limp), q * this.fallSide * 0.22 * Math.cos(this.fallT * 6) * limp);
    const lie = carried ? 1 : p.emote === "sleep" ? 1.16 : 0; this.lying += (lie - this.lying) * Math.min(1, dt * 8);
    if (this.lying > 0.01) { B.root.rotation.x -= this.lying * 1.35; B.root.position.y = q * 0.24 + this.lying * (p.emote === "sleep" ? 0.06 : 0.35); } else B.root.position.y = q * 0.24 + Math.abs(Math.sin(this.fallT * 7)) * 0.12 * limp * q;
    { const y = (this.legless ? 0.3 : 0.55) + hipsY, up = this.riseT > 0 ? Math.min(1, dt * 12) : 1; B.hips.position.y += (y - B.hips.position.y) * up; B.hips.position.x -= B.hips.position.x * up; B.hips.position.z += (this.hipsZ - B.hips.position.z) * up; }
    rot(B.hips, lean * 0.35, 0, roll);
    rot(B.chest, lean * 0.65, chestY, -roll * 0.5);
    rot(B.head, headX, headY, headZ);
    const flop = q * limp; // the limbs swing along and come to rest
    rot(B.armL, armLx * (1 - q) + flop * Math.sin(this.fallT * 11) * 1.5, 0, armLz + q * 0.95 + flop * Math.sin(this.fallT * 8) * 0.5); rot(B.armR, armRx * (1 - q) - flop * Math.sin(this.fallT * 10) * 1.5, 0, armRz - q * 1.15 - flop * Math.cos(this.fallT * 9) * 0.5);
    rot(B.legL, -legL - q * 0.18 + flop * Math.sin(this.fallT * 9) * 0.9, 0, q * 0.2); rot(B.legR, -legR - q * 0.42 - flop * Math.sin(this.fallT * 8) * 0.9, 0, -q * 0.12);
    rot(B.footL, Math.max(0, -legL) * 0.6 + (crouch ? 0.9 : 0), 0, 0); rot(B.footR, Math.max(0, -legR) * 0.6 + (crouch ? 0.9 : 0), 0, 0);
    rot(B.handL, carry ? -0.4 : 0, 0, 0); rot(B.handR, carry ? -0.4 : 0, 0, 0);
    if (this.inHand.visible) { this.inHand.position.set(0, (this.legless ? 0.55 : 0.8) + hipsY, 0.42); this.inHand.rotation.set(0, Math.sin(t * 1.4) * 0.05, roll * 0.5); }
    // hats: snatched by gulls, back next round
    if (!this.hatOn && this.hatFly < 3) { this.hatFly += dt * 2; this.hatMesh.position.y = this.hatLift + this.hatFly * this.hatFly * 0.6; this.hatMesh.rotation.y += dt * 9; this.hatMesh.visible = this.hatFly < 3; }
    if (this.hatOn && this.hatFly) { this.hatFly = 0; this.hatMesh.position.y = this.hatLift; this.hatMesh.rotation.y = 0; this.hatMesh.visible = true; }
  }
  dispose() {
    this.keepPets([]);
    this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); this.mat.dispose(); this.label.dispose(); this.bubble.dispose(); this.sign.dispose();
    this.root.removeFromParent();
  }
}

/** Your own gloves in first person. */
export class Hands {
  root = new THREE.Group();
  mat: SolidMaterial;
  private L = new THREE.Group(); private R = new THREE.Group();
  private t = 0; private phase = 0; private grab = 0; private push = 0; private throwing = 0; private gear = -1; private sleeve!: THREE.Mesh; private wrist = 0.3; private gloves: [THREE.Mesh, string, number, number, number][] = [];
  constructor(private assets: Assets, quality: Level, look: Look) {
    this.mat = solid(quality);
    const joint = (n: string) => assets.joints.get(n)!;
    for (const [g, arm, sleeve, glove] of [[this.L, "armL", "sleeveL", "gloveL"], [this.R, "armR", "sleeveR", "gloveR"]] as const) {
      const a = joint(arm);
      for (const n of [sleeve, glove]) { const m = new THREE.Mesh(assets.pivoted(n, a.x, a.y, a.z), this.mat); m.frustumCulled = false; g.add(m); if (n === glove) this.gloves.push([m, n, a.x, a.y, a.z]); else if (g === this.R) { this.sleeve = m; this.wrist = a.y - joint("handR").y; } }
      g.rotation.order = "YXZ"; g.scale.setScalar(0.54);
      this.root.add(g);
    }
    this.L.position.set(-0.33, -0.2, -0.2); this.R.position.set(0.33, -0.2, -0.2);
    this.L.rotation.set(1.42, 0.04, 0.3); this.R.rotation.set(1.42, -0.04, -0.3);
    // a thumb on the inner side of each mitt, so that they read as hands: they point, grab and cheer
    this.thumbs = this.gloves.map(([glove], i) => { const t = new THREE.Mesh(glove.geometry, this.mat); t.frustumCulled = false; glove.add(t); this.thumb(t, glove, i); return t; });
    this.look(look);
  }
  private thumbs: THREE.Mesh[] = [];
  private thumb(t: THREE.Mesh, glove: THREE.Mesh, i: number) {
    const g = glove.geometry; g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new THREE.Vector3()), size = g.boundingBox!.getSize(new THREE.Vector3()), k = 0.46;
    t.geometry = g; t.scale.set(k, k * 1.25, k); t.position.set(c.x * (1 - k) + (i ? -1 : 1) * size.x * 0.52, c.y * (1 - k * 1.25) - size.y * 0.08, c.z * (1 - k) + size.z * 0.28);
  }
  look(l: Look) {
    this.mat.own.uTint.value.set(COLORS[l.color] ?? COLORS[0]); this.mat.own.uPattern.value = l.pattern;
    const gear = l.gear && this.assets.has(`glove_${l.gear}L`) ? l.gear : 0;
    if (gear !== this.gear) { this.gear = gear; for (const [m, n, x, y, z] of this.gloves) m.geometry = this.assets.pivoted(gear ? n.replace("glove", `glove_${gear}`) : n, x, y, z); this.thumbs.forEach((t, i) => this.thumb(t, this.gloves[i][0], i)); }
  }
  private joy = 0; /** both gloves up after a win */ private goal = new THREE.Vector3(); private reaching = 0; private holding = false;
  /** Stretches the right hand out to a point, seen from the camera. With `hold` it stays there as long as this is called. */
  reach(at: THREE.Vector3, hold: boolean) { this.goal.copy(at); if (hold) { this.reaching = Math.min(0.5, Math.max(this.reaching, 0.2)); this.holding = true; } else this.reaching = 1; }
  trigger(a: "grab" | "push" | "throw" | "cheer") { if (a === "cheer") this.joy = 1.6; else if (a === "grab") this.grab = 1; else if (a === "push") this.push = 1; else this.throwing = 1; }
  update(dt: number, p: { speed: number; swimming: boolean; carrying: boolean; emote: string; calm: boolean; busy: boolean; table: boolean; item?: boolean; sing?: boolean; hoist?: boolean; duet?: number }) {
    this.t += dt; this.phase += dt * (1.6 + p.speed * 2.0);
    this.grab = Math.max(0, this.grab - dt * 3.5); this.push = Math.max(0, this.push - dt * 3.5); this.throwing = Math.max(0, this.throwing - dt * 3);
    const s = p.calm ? 0.25 : 1, m = Math.min(1, p.speed / 4) * s, t = this.t;
    const bobX = Math.sin(this.phase) * 0.018 * m, bobY = -Math.abs(Math.cos(this.phase)) * 0.022 * m + Math.sin(t * 1.7) * 0.004;
    let lx = -0.33 + bobX, ly = -0.2 + bobY, lz = -0.2, rx = 0.33 + bobX, ry = -0.2 + bobY, rz = -0.2;
    let lp = 1.42 + Math.sin(this.phase) * 0.06 * m, rp = 1.42 - Math.sin(this.phase) * 0.06 * m, ly2 = 0.04, ry2 = -0.04, lr = 0.3, rr = -0.3;
    if (p.swimming) { const k = Math.sin(t * 4.6); lp = rp = 1.35; ly2 = 0.1 + k * 0.55; ry2 = -ly2; lz = rz = -0.16 - k * 0.05; ly = ry = -0.17; }
    if (p.item) { rp = 1.36; rx = 0.17; ry = -0.2; rz = -0.17; }
    else if (p.carrying) { lp = rp = 1.3; lx = -0.17; rx = 0.17; ly2 = -0.12; ry2 = 0.12; ly = ry = -0.15; }
    if (p.hoist) { lp = rp = 2.75 + Math.sin(t * 5) * 0.03; lx = -0.34; rx = 0.34; ly = ry = -0.1; lz = rz = -0.3; }
    if (p.table) { ly -= 0.1; ry -= 0.1; lp -= 0.25; rp -= 0.25; }
    if (p.busy) { rp = 1.4 + Math.sin(t * 9) * 0.18; ry2 = 0.1 + Math.cos(t * 9) * 0.22; ry = -0.16; }
    if (p.sing) { rp = 2.05; rx = 0.1; ry = -0.2; rz = -0.12; lp = 1.8 + Math.sin(t * 10.47) * 0.2; }
    const g = Math.sin(this.grab * Math.PI), u = Math.sin(this.push * Math.PI), th = this.throwing;
    rz -= g * 0.16; ry += g * 0.05; rp += g * 0.12; lz -= u * 0.2; rz -= u * 0.2; ly += u * 0.06; ry += u * 0.06; lp += u * 0.25; rp += u * 0.25; rp += th > 0 ? Math.sin(th * Math.PI) * 1.1 : 0; ry += Math.sin(th * Math.PI) * 0.12;
    this.joy = Math.max(0, this.joy - dt);
    switch (p.emote || (this.joy > 0 && !p.carrying && !p.item ? "cheer" : "")) {
      case "wave": rp = 2.55; rr = Math.sin(t * 11) * 0.4; ry = -0.12; rz = -0.22; break;
      case "cheer": lp = rp = 2.6 + Math.sin(t * 14) * 0.15; ly = ry = -0.13 + Math.abs(Math.sin(t * 8)) * 0.05; lz = rz = -0.22; break;
      case "facepalm": rp = 2.1; rx = 0.05; ry = -0.16; rz = -0.02; break;
      case "beg": lp = rp = 1.75 + Math.sin(t * 9) * 0.08; ly2 = 0.35; ry2 = -0.35; break;
      case "dance": lp = 1.7 + Math.sin(t * 6.6) * 0.5; rp = 1.7 - Math.sin(t * 6.6) * 0.5; break;
      case "point": rp = 1.55; ry2 = 0.02; rz = -0.26; ry = -0.12; break;
      case "cry": lp = rp = 2.1; lx = -0.09; rx = 0.09; lz = rz = 0; break;
      case "salute": rp = 2.35; rr = 0.7; rx = 0.16; ry = -0.1; break;
      case "clap": { const c = Math.abs(Math.sin(t * 9)); lp = rp = 1.75; lx = -0.1 - c * 0.09; rx = -lx; lz = rz = -0.2; ly = ry = -0.17; ly2 = -0.3; ry2 = 0.3; break; }
      case "thumbs": rp = 1.95; rx = 0.13; ry = -0.13 + Math.sin(t * 6) * 0.01; rz = -0.22; rr = 0.2; break;
      case "no": rp = 1.95; rx = 0.12; ry = -0.12; rz = -0.22; rr = Math.sin(t * 9) * 0.35; break;
      case "shrug": lp = rp = 1.6; lx = -0.26; rx = 0.26; ly = ry = -0.17 + Math.sin(t * 3.4) * 0.015; ly2 = 0.55; ry2 = -0.55; break;
      case "laugh": rp = 1.6; ry2 = 0.02; rz = -0.24; ry = -0.13 + Math.sin(t * 15) * 0.008; lp = 1.2; break;
      case "pray": lp = rp = 2.05; lx = -0.055; rx = 0.055; lz = rz = -0.14; ly = ry = -0.17; break;
      case "trumpet": lp = 1.85; rp = 1.75 + Math.sin(t * 18) * 0.03; lx = -0.08; rx = 0.06; ly = -0.3; ry = -0.29; lz = -0.1; rz = -0.24; break;
      case "highfive": { const d = p.duet, c = d === undefined ? 0 : d < 0.45 ? -d * 0.4 : d < 0.62 ? (d - 0.45) / 0.17 : Math.max(0, 1 - (d - 0.62) * 2); rp = 2.5 - c * 0.35; ry = -0.1; rz = -0.2 - c * 0.14; rx = 0.13 - c * 0.05; break; }
      case "hug": { const c = p.duet === undefined ? 0 : Math.min(1, p.duet * 2.5); lp = rp = 1.62; ly2 = 0.5 - c * 0.95; ry2 = -ly2; lz = rz = -0.2; ly = ry = -0.17; break; }
      case "rps": { const d = p.duet, c = d === undefined ? Math.max(0, Math.sin(t * 5)) * 0.4 : d < 1.35 ? Math.abs(Math.sin((d / 1.35) * Math.PI * 3)) : 0; lp = 1.4; lx = -0.1; ly2 = -0.5; rp = 1.55 + c * 0.7; rx = 0.08; rz = -0.22; ry = -0.15; break; }
    }
    let k = Math.min(1, dt * 16), stretch = 1;
    if (this.reaching > 0) { // the fingertip goes to the point on the line of sight, so that it meets the button in the picture
      if (this.holding) this.reaching = Math.min(0.5, this.reaching + dt * 3); else this.reaching = Math.max(0, this.reaching - dt * 3.6);
      const go = Math.sin(this.reaching * Math.PI) ** 0.7, l = this.goal.length() || 1, f = Math.min(1, 0.92 / l), tx = this.goal.x * f, ty = this.goal.y * f, tz = this.goal.z * f, sx = 0.24, sy = -0.3, sz = -0.06, dx = tx - sx, dy = ty - sy, dz = tz - sz, d = Math.hypot(dx, dy, dz) || 1;
      rx += (sx - rx) * go; ry += (sy - ry) * go; rz += (sz - rz) * go; stretch = Math.max(1, (d / 0.5 - 0.2) / this.wrist) * go + 1 - go; // the arm is made of rubber
      rp += (Math.atan2(Math.hypot(dx, dz), -dy) - rp) * go; ry2 += (Math.atan2(-dx, -dz) - ry2) * go; k = Math.min(1, dt * 30); this.holding = false;
    }
    this.sleeve.scale.y += (stretch - this.sleeve.scale.y) * k; this.gloves[1][0].position.y = -(this.sleeve.scale.y - 1) * this.wrist;
    this.L.position.x += (lx - this.L.position.x) * k; this.L.position.y += (ly - this.L.position.y) * k; this.L.position.z += (lz - this.L.position.z) * k;
    this.R.position.x += (rx - this.R.position.x) * k; this.R.position.y += (ry - this.R.position.y) * k; this.R.position.z += (rz - this.R.position.z) * k;
    this.L.rotation.x += (lp - this.L.rotation.x) * k; this.R.rotation.x += (rp - this.R.rotation.x) * k;
    this.L.rotation.y += (ly2 - this.L.rotation.y) * k; this.R.rotation.y += (ry2 - this.R.rotation.y) * k;
    this.L.rotation.z += (lr - this.L.rotation.z) * k; this.R.rotation.z += (rr - this.R.rotation.z) * k;
  }
  dispose() { this.mat.dispose(); this.root.removeFromParent(); }
}
