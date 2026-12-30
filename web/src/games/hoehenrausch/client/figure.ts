// A climber on screen: body, clothes in the chosen colours, and the right movement for what the physics is doing.
import * as THREE from "three";
import { clone as cloneRig } from "three/addons/utils/SkeletonUtils.js";
import { gltf } from "./stage";
import { U, base, fogged } from "./materials";
import { FIGS, type Skin } from "./skin";
type Rig = { scene: THREE.Object3D; hip: number; h: number };
let clips: Promise<THREE.AnimationClip[]> | null = null; const rigs = new Map<string, Promise<Rig>>();
const loadClips = () => (clips ??= gltf().loadAsync(base() + "anim.glb").then((g) => g.animations));
function loadRig(id: string): Promise<Rig> { let r = rigs.get(id); if (!r) rigs.set(id, (r = gltf().loadAsync(`${base()}p_${id}.glb`).then((g) => { const b = new THREE.Box3().setFromObject(g.scene), n = g.scene.getObjectByName("Hips")!; return { scene: g.scene, hip: n.position.y, h: b.max.y - b.min.y }; }).catch((e: unknown) => { rigs.delete(id); throw e; }))); return r; }
type Slot = "skin" | "hair" | "top" | "bottom" | "shoes" | "sole" | "jacket" | "trim" | "bag" | "sunglasses" | "headphones" | "goggles" | "gloves" | "scarf" | "watch" | "other";
export function slotOf(n: string): Slot {
  if (/^skin/i.test(n) || n === "Mouth") return "skin"; if (/^hair|beard|eyebrow/i.test(n)) return "hair"; if (/sunglass/i.test(n)) return "sunglasses"; if (/headphone/i.test(n)) return "headphones"; if (/goggle/i.test(n)) return "goggles"; if (/glove/i.test(n)) return "gloves"; if (/scarf/i.test(n)) return "scarf"; if (/watch/i.test(n)) return "watch"; if (/backpack/i.test(n)) return "bag";
  if (/midsole|outsole|laces/i.test(n)) return "sole"; if (/sneaker|shoe|boot/i.test(n)) return "shoes"; if (/panels|piping|topstitch|rib$|stripe|strap/i.test(n)) return "trim"; if (/racing jacket/i.test(n)) return "jacket"; if (/pants|shorts|jeans|trousers/i.test(n)) return "bottom"; if (/top|singlet|shirt|tee|jacket/i.test(n)) return "top"; return "other";
}
const PAT = ["none", "stripes", "check", "camo", "fade", "zigzag", "dots", "topo", "zebra", "leo", "waves"];
const CLOTH = /* glsl */ `varying vec3 vB;uniform vec3 cA2;uniform float uPat,uFin,uTime;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float pat(vec3 b){vec2 p=vec2(atan(b.x,b.z+.02)*.17,b.y);if(uPat<.5)return 0.;if(uPat<1.5)return smoothstep(.47,.53,abs(fract(p.y*11.)-.5)*2.);if(uPat<2.5)return .5*step(.5,fract(p.x*14.))+.5*step(.5,fract(p.y*14.));if(uPat<3.5){float n=hn(p*13.)+.5*hn(p*29.);return smoothstep(.72,.76,n)*.9;}if(uPat<4.5)return smoothstep(1.45,.95,p.y);if(uPat<5.5)return smoothstep(.45,.52,abs(fract(p.y*8.+abs(fract(p.x*9.)-.5)*.9)-.5)*2.);if(uPat<6.5)return smoothstep(.3,.24,length(fract(p*18.)-.5));if(uPat<7.5){float n=hn(p*6.)*5.;return smoothstep(.12,.05,abs(fract(n)-.5));}if(uPat<8.5){float s=sin(p.y*62.+hn(p*vec2(16.,7.))*7.+sin(p.x*17.)*1.3);return smoothstep(-.12,.12,s);}if(uPat<9.5){vec2 q=p*17.+hn(p*9.)*1.2,i=floor(q);float m=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 c=i+vec2(a,b);m=min(m,length(q-c-vec2(hh(c),hh(c+7.))*.7-.15));}return smoothstep(.17,.22,m)*smoothstep(.42,.36,m)+.35*smoothstep(.2,.15,m);}return smoothstep(-.1,.1,sin(p.y*52.+sin(p.x*30.)*1.6));}`;
function dress(src: THREE.MeshStandardMaterial, slot: Slot, s: Skin): THREE.MeshStandardMaterial {
  const m = src.clone(), col = (h: string, k = 1.12) => m.color.set(h).multiplyScalar(k), cloth = slot === "top" || slot === "bottom" || slot === "jacket"; m.envMapIntensity = 1;
  if (slot === "skin") { m.color.setScalar(1 + s.tone * .28); m.roughness = Math.max(.5, m.roughness * .9); } else if (slot === "hair") { if (s.hair) m.color.set(s.hair).multiplyScalar(1.9); if (m.transparent || m.alphaTest > 0) { m.transparent = false; m.alphaTest = .42; m.side = THREE.DoubleSide; } }
  else if (slot === "top") col(s.top); else if (slot === "bottom") col(s.bottom); else if (slot === "jacket") col(s.jacket); else if (slot === "shoes") col(s.shoes); else if (slot === "trim") col(s.top2); else if (slot === "bag") col(s.bag); else if (slot === "sole") col("#e8e6e0"); else if (slot === "scarf") col(s.top2); else if (slot === "gloves") col(/knuckle|trim|strap|binding/i.test(src.name) ? "#1c1e22" : s.bag); else if (slot === "headphones") col("#24262c");
  const fin = ["cloth", "satin", "leather", "metal", "ice", "lava", "gold", "stars", "carbon", "pearl", "aurora"].indexOf(s.finish), dressed = cloth || slot === "trim" || slot === "shoes" || slot === "bag";
  if (dressed) { if (fin === 1) { m.roughness = .38; } if (fin === 2) m.roughness = .5; if (fin === 3) { m.metalness = .85; m.roughness = .32; } if (fin === 6) { m.color.set("#ffc24a"); m.metalness = 1; m.roughness = .26; } if (fin === 4) { m.color.lerp(new THREE.Color("#a8e4ff"), .6); m.roughness = .12; } if (fin === 8) { m.color.lerp(new THREE.Color("#14161a"), .82); m.roughness = .3; m.metalness = .35; } if (fin === 9) { m.color.lerp(new THREE.Color("#f4eef6"), .62); m.roughness = .18; m.metalness = .15; } if (fin === 10) m.color.multiplyScalar(.22); if (fin === 5 || fin === 7) m.color.multiplyScalar(.18); }
  if (/^eye(?!brow|lash)/i.test(src.name)) { m.roughness = .06; m.envMapIntensity = 1.6; }
  if (slot === "skin") return fogged(m, (q) => { q.fragmentShader = q.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{float e=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.5,.13,.07)*(.04+.2*e*e*e);roughnessFactor=mix(roughnessFactor,.42,.35*(1.-e));}"); }, "skin");
  if (!dressed) return fogged(m, undefined, "fig");
  const u = { cA2: { value: new THREE.Color(s.top2).multiplyScalar(1.12) }, uPat: { value: slot === "top" || slot === "jacket" ? PAT.indexOf(s.pattern) : 0 }, uFin: { value: fin } };
  return fogged(m, (q) => { Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vB;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvB=(bindMatrix*vec4(position,1.)).xyz;${slot === "bag" ? "transformed+=normal*(.007/max(length(modelMatrix[0].xyz),.001));" : ""}`); q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\n" + CLOTH).replace("#include <map_fragment>", "#include <map_fragment>\n{float k=pat(vB);if(uFin<5.5||uFin>6.5)diffuseColor.rgb=mix(diffuseColor.rgb,cA2*(uFin>4.5?.2:1.)*.85,k);}")
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
    {vec2 q=vec2(atan(vB.x,vB.z+.02)*.17,vB.y);float far=smoothstep(9.,2.,length(vViewPosition));
     float fold=hn(vec2(q.x*9.+q.y*5.,q.y*17.))*.6+hn(vec2(q.x*21.-q.y*9.,q.y*36.))*.3;float soft=uFin<2.5||uFin>9.5?1.:.45;
     float we=smoothstep(3.6,1.,length(vViewPosition))*(sin(q.x*1500.)*sin(q.y*1500.));float H=(fold*.011*soft+we*.00022*step(uFin,1.5))*far;
     vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2);normal=normalize(abs(dt)*normal-gr);
     float dk=smoothstep(.62,.2,fold)*far*soft;diffuseColor.rgb*=1.-dk*.3;diffuseColor.rgb*=.93+.14*hn(q*7.);roughnessFactor=clamp(roughnessFactor*(.9+.25*hn(q*13.)),0.,1.);}`)
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nif(uFin>4.5&&uFin<5.5){float n=hn(vB.xy*9.+vec2(0.,-uTime*.12))+.5*hn(vB.zy*21.+uTime*.1);float g=smoothstep(.13,.0,abs(n-.75));totalEmissiveRadiance+=vec3(1.,.27,.03)*g*4.5;}if(uFin>7.5&&uFin<8.5){vec2 c=vec2(vB.x+vB.z,vB.y)*90.;float w=step(.5,fract((floor(c.x)+floor(c.y))*.25));diffuseColor.rgb*=mix(.55,1.9,w);}if(uFin>8.5&&uFin<9.5){float f=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);vec3 h=.5+.5*cos(6.28*(f*1.3+vB.y*.6+vec3(0.,.33,.67)));totalEmissiveRadiance+=h*(.05+f*f*.45);}if(uFin>9.5){float a=hn(vec2(vB.x*5.+vB.z*5.,vB.y*1.6-uTime*.22)),b=pow(a,2.2);totalEmissiveRadiance+=mix(vec3(.05,1.,.45),vec3(.55,.15,1.),hn(vB.xy*3.+uTime*.15))*b*2.4+vec3(.01,.03,.06);}if(uFin>6.5&&uFin<7.5){vec2 c=vec2(vB.x+vB.z,vB.y)*34.;float r=hh(floor(c));float w=smoothstep(.93,.95,r)*smoothstep(.4,.05,length(fract(c)-.5));totalEmissiveRadiance+=vec3(.75,.85,1.)*w*3.*(.6+.4*sin(uTime*3.+r*90.))+mix(vec3(.12,.03,.3),vec3(.02,.12,.35),hn(vB.xy*5.))*.55;}if(uFin>3.5&&uFin<4.5){float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);totalEmissiveRadiance+=vec3(.25,.6,.85)*f*.8;}"); }, slot === "bag" ? "clothbag" : "cloth");
}
export interface Motion { mode: "ground" | "air" | "mantle" | "stun"; speed: number; vy: number; climb: number; high: number; airT: number; glide: boolean; emote: string; yaw: number; fallT: number; /** hangs on the chain */ hang?: boolean }
const EMOTE: Record<string, string> = { wave: "Wave", cheer: "Cheer", dance: "Dance (groove)", clap: "Clap", point: "Point", laugh: "Laugh", sit: "Sit idle (chair)" };
export class Figure {
  root = new THREE.Group(); private body: THREE.Object3D | null = null; private mix: THREE.AnimationMixer | null = null; private act = new Map<string, THREE.AnimationAction>(); private w = new Map<string, number>(); private mats: THREE.Material[] = []; private meshes: [THREE.Mesh, Slot, THREE.MeshStandardMaterial][] = []; private skin: Skin | null = null; private token = 0; private off = 0; private lean = 0; private yaw0 = 0; private landT = 0; scale = 1; hand = new THREE.Vector3(); waist = new THREE.Vector3(); private hips: THREE.Object3D | null = null; dead = false;
  step: (foot: 0 | 1) => void = () => {}; private phase = 0;
  async wear(s: Skin): Promise<void> {
    const t = ++this.token, fig = s.fig, same = this.skin?.fig === fig && this.body; this.skin = s; if (!same) {
      const [r, c] = await Promise.all([loadRig(fig), loadClips()]); if (t !== this.token || this.dead) return; if (this.body) { this.root.remove(this.body); this.mix?.stopAllAction(); }
      const b = cloneRig(r.scene); this.scale = (FIGS.find((f) => f.id === fig)?.h ?? 1.76) / r.h; b.scale.setScalar(this.scale); this.meshes = []; b.traverse((o) => { const m = o as THREE.SkinnedMesh; if (m.isMesh) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; const q = m.material as THREE.MeshStandardMaterial; this.meshes.push([m, slotOf(q.name), q]); } });
      this.hips = b.getObjectByName("Hips") ?? null; this.body = b; this.mix = new THREE.AnimationMixer(b); this.act.clear(); this.w.clear(); const k = r.hip / .95;
      for (const cl of c) { const q = cl.clone(); for (const tr of q.tracks) if (tr.name === "Hips.position") tr.values = tr.values.map((v) => v * k); const a = this.mix.clipAction(q); a.enabled = true; a.setEffectiveWeight(0); a.play(); this.act.set(cl.name, a); this.w.set(cl.name, 0); if (/Climb up|Knockdown|Get up|land|Jump start|Point/.test(cl.name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } }
      this.root.add(b);
    }
    for (const m of this.mats) m.dispose(); this.mats = [];
    for (const [m, slot, src] of this.meshes) { const acc = slot === "bag" ? "bag" : ["sunglasses", "headphones", "goggles", "gloves", "scarf", "watch"].includes(slot) ? slot : null; m.visible = !acc || s.acc.includes(acc); const q = dress(src, slot, s); m.material = q; this.mats.push(q); }
  }
  private set(name: string, dt: number, k = 12) { for (const [n, a] of this.act) { const t = n === name ? 1 : 0, o = this.w.get(n)!, v = o + (t - o) * Math.min(1, k * dt); if (t && o < .02 && a.loop === THREE.LoopOnce) a.reset(); this.w.set(n, v); a.enabled = v > .002; a.setEffectiveWeight(v); } }
  private manual(name: string, f: number) { const a = this.act.get(name); if (a) { a.paused = false; a.timeScale = 0; a.time = a.getClip().duration * Math.max(0, Math.min(.999, f)); } }
  update(m: Motion, dt: number) {
    if (!this.mix) return; const T = (n: string, s: number) => { const a = this.act.get(n); if (a) a.timeScale = s; }; let off = 0, k = 12;
    if (this.landT > 0) this.landT -= dt;
    if (m.mode === "mantle") { const c = m.climb, low = m.high < .75; if (low) { this.set("Vault over obstacle", dt, 26); this.manual("Vault over obstacle", .3 + c * .7); } else { const a = m.high > 1.25 ? .1 : .34; this.set("Climb up ledge", dt, 22); this.manual("Climb up ledge", a + c * (1 - a)); off = (m.high - (m.high > 1.25 ? 2 : 1.35)) * Math.max(0, 1 - c * 1.7); } this.off = off; }
    else if (m.mode === "stun") { this.set("Knockdown", dt, 20); T("Knockdown", 2.2); }
    else if (m.mode === "air") {
      if (m.glide) this.set("Use parachute (glide)", dt, 8); else if (m.hang) this.set("Ledge hang", dt, 8); else if (m.vy < -15) this.set("Skydive (free fall)", dt, 4); else if (m.vy > 1 && m.speed > 3.4) { this.set("Running jump", dt, 16); this.manual("Running jump", .32 + Math.min(.3, m.airT * .55)); } else { this.set("Jump (in air)", dt, 10); T("Jump (in air)", 1); } this.landT = .16;
    } else if (this.landT > 0 && m.speed < 1.5) { this.set("Jump land", dt, 22); T("Jump land", 1.7); }
    else if (m.speed > 2.6) { this.set("Run", dt); T("Run", .32 + m.speed * .135); } else if (m.speed > .25) { this.set("Walk", dt); T("Walk", .3 + m.speed * .62); } else if (m.emote && EMOTE[m.emote]) this.set(EMOTE[m.emote], dt, 8); else { this.set("Idle", dt, 9); }
    if (m.mode !== "mantle") this.off += (0 - this.off) * Math.min(1, k * dt); this.mix.update(dt);
    if (m.mode === "ground" && m.speed > .4) { const a = this.act.get(m.speed > 2.6 ? "Run" : "Walk")!, p = a.time / a.getClip().duration, f = p < .5 ? 0 : 1; if (f !== this.phase) { this.phase = f; this.step(f as 0 | 1); } }
    let d = m.yaw - this.yaw0; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw0 = m.yaw; const turn = dt > 0 ? d / dt : 0; this.lean += (Math.max(-.22, Math.min(.22, -turn * .035 * Math.min(1, m.speed / 6))) - this.lean) * Math.min(1, 7 * dt);
    this.root.rotation.set(0, m.yaw, 0); this.body!.position.y = this.off * 1; this.body!.rotation.z = this.lean; this.body!.rotation.x = m.mode === "ground" && m.speed > 5.5 ? .06 : 0;
    if (this.hips) this.hips.getWorldPosition(this.waist);
  }
  dispose() { this.dead = true; for (const m of this.mats) m.dispose(); this.mix?.stopAllAction(); this.root.removeFromParent(); }
}
export const preloadFigure = (id: string) => Promise.all([loadRig(id), loadClips()]);
void U;
