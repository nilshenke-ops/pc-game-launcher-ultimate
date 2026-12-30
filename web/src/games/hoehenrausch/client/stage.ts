// The picture: world pieces in a few big draw calls, light and weather by height, final image effects.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { AoPass } from "../../nullpegel/client/ao";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { World, type Level, type Pose } from "../sim/world";
import type { Shapes } from "../sim/shapes";
import { U, base, fogged, setAniso, surface, texturesReady, disposeMaterials, type Quality } from "./materials";
import { applySky, makeLive, mixSky, skyDome } from "./skies";
import { Clouds, Specks, flames, sea, tufts } from "./nature";
export interface Part { g: THREE.BufferGeometry; m: string; /** scanned things bring their own pictures */ std?: THREE.MeshStandardMaterial }
export type Models = Map<string, Part[]>;
const FILES = ["common", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "scan"];
export const gltf = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export async function loadModels(progress: (f: number) => void): Promise<Models> {
  const M: Models = new Map(); let n = 0;
  await Promise.all(FILES.map(async (f) => { const s = (await gltf().loadAsync(`${base()}m_${f}.glb`)).scene; s.updateMatrixWorld(true); s.traverse((o) => { const e = o as THREE.Mesh; if (!e.isMesh) return; let q: THREE.Object3D = e; while (q.parent && q.parent !== s) q = q.parent; const k = (q.name || e.name), l = M.get(k) ?? []; const q0 = e.material as THREE.MeshStandardMaterial, g = plain(e.geometry, e.matrixWorld); if (q0.map && e.geometry.attributes.uv) { g.setAttribute("uv", e.geometry.attributes.uv); l.push({ g, m: q0.name, std: q0 }); } else l.push({ g, m: q0.name }); M.set(k, l); }); progress(++n / FILES.length); }));
  return M;
}
/** packed numbers back to plain metres, shade as one number per corner */
function plain(g: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry {
  const o = new THREE.BufferGeometry(), v = new THREE.Vector3(), P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, n = P.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), a = new Float32Array(n), R = new THREE.Matrix3().getNormalMatrix(m);
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m).toArray(p, i * 3); v.fromBufferAttribute(N, i).applyMatrix3(R).normalize().toArray(q, i * 3); a[i] = C ? C.getX(i) : 1; }
  o.setAttribute("position", new THREE.BufferAttribute(p, 3)); o.setAttribute("normal", new THREE.BufferAttribute(q, 3)); o.setAttribute("aAo", new THREE.BufferAttribute(a, 1)); o.setIndex(g.index); return o;
}
export interface GfxSet { quality: Quality; scale: number; bloom: boolean; ao: boolean; shadows: boolean; view: number; grain: boolean }
interface Chunk { y: number; near: THREE.InstancedMesh[]; far: THREE.InstancedMesh[]; c: THREE.Vector3; r: number }
/** what stands on the rest islands of a world, besides the fire */
const DRESS: [string, number, number][][] = [
  [["crate", .55, 2], ["barrel", .75, 2], ["stone0", .5, 3], ["buoy", .7, 1]], [["mush", .45, 4], ["stump", .5, 1], ["stone1", .5, 2], ["log", .4, 1]], [["pot", .6, 3], ["columnS", .5, 1], ["block2", .35, 2], ["fallen", .4, 1]], [["barrel", .7, 3], ["crate", .6, 2], ["pipe", .35, 1], ["gear", .3, 1]],
  [["icecluster", .5, 4], ["stone2", .5, 2], ["sled", .5, 1]], [["basalt1", .35, 3], ["lavarock", .35, 2]], [["macaronG", .4, 2], ["sugar", .4, 3], ["candy", .25, 2], ["donutP", .35, 1]], [["crystal1", .4, 4], ["meteor0", .25, 2]],
];
/** scans: name, smallest and largest size, number per square metre */
const SCATTER: [string, number, number, number][][] = [
  [["sCoast", .35, .6, .012], ["sFlower", .5, .8, .05], ["sDandel", .8, 1.3, .07], ["sFernB", .5, .8, .03]], [["sFernA", .7, 1.2, .13], ["sFernB", .7, 1.2, .12], ["sMossA", .4, .7, .02], ["sStump", .5, .8, .009], ["sRoots", .8, 1.2, .015], ["sDandel", .8, 1.2, .03]], [["sBoulder", .3, .6, .02], ["sSuccul", .7, 1.3, .07], ["sQuiver", .6, .9, .008], ["sFlower", .5, .7, .02]], [["sWeed", .7, 1.3, .08], ["sTrunk", .4, .6, .006]],
  [["sMossB", .3, .5, .012]], [["sTrunk", .5, .8, .014], ["sQuiver", .5, .8, .01]], [], [["sMoon", .5, 1.4, .06]],
];
export class Stage {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(62, 1, .08, 1600); live = makeLive(); private sky = skyDome(); private skyScene = new THREE.Scene(); private envSky = skyDome();
  sun = new THREE.DirectionalLight(0xffffff, 3); hemi = new THREE.HemisphereLight(0xffffff, 0x445566, .6); fill = new THREE.DirectionalLight(0xffffff, .5); fire = new THREE.PointLight(0xff8a3c, 0, 16, 1.8);
  private comp!: EffectComposer; private bloom!: UnrealBloomPass; private ao: AoPass | null = null; private fin!: ShaderPass; private chunks: Chunk[] = []; private dyn: { i: number; o: THREE.Group }[] = []; private pmrem: THREE.PMREMGenerator; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = -99;
  clouds!: Clouds; specks!: Specks; sea!: THREE.Mesh; fires: THREE.Vector3[] = []; private pose: Pose = { x: 0, y: 0, z: 0, r: 0, off: false }; t = 0; fx = { speed: 0, hurt: 0, fade: 0, slow: 0 };
  constructor(public canvas: HTMLCanvasElement, public models: Models, public shapes: Shapes, public level: Level, public set: GfxSet) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false }); setAniso(set.quality === "low" ? 1 : Math.min(set.quality === "ultra" ? 16 : 6, this.r.capabilities.getMaxAnisotropy()));
    this.r.toneMapping = THREE.NoToneMapping; this.r.shadowMap.enabled = set.shadows; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.info.autoReset = false; this.pmrem = new THREE.PMREMGenerator(this.r); this.skyScene.add(this.envSky); this.envSky.material.uniforms.env.value = 1;
    this.scene.add(this.sky, this.sun, this.sun.target, this.hemi, this.fire, this.fill, this.fill.target); const s = this.sun, q = set.quality; s.castShadow = set.shadows; s.shadow.mapSize.setScalar({ low: 1024, mid: 1536, high: 2048, ultra: 4096 }[q]); const e = { low: 20, mid: 26, high: 32, ultra: 42 }[q]; Object.assign(s.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 190 }); s.shadow.bias = -.0004; s.shadow.normalBias = .045;
    this.build(); this.compose();
  }
  private scans = new Map<string, THREE.MeshStandardMaterial>();
  private scan(s: THREE.MeshStandardMaterial) { let m = this.scans.get(s.name); if (!m) { m = s.clone(); if (m.transparent || m.alphaTest > 0) { m.transparent = false; m.alphaTest = .45; m.side = THREE.DoubleSide; } m.color.multiplyScalar(1.25); fogged(m, undefined, "scan"); this.scans.set(s.name, m); } return m; }
  mat(n: string, b: number) { return surface(n, b, this.set.quality); }
  /** a single model as an own object (moving pieces, coins, trader …) */
  object(name: string, b = 0, shadow = true): THREE.Group { const o = new THREE.Group(); for (const p of this.models.get(name) ?? []) { const m = new THREE.Mesh(p.g, this.mat(p.m, b)); m.castShadow = shadow; m.receiveShadow = true; o.add(m); } return o; }
  private build() {
    const L = this.level, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), bins = new Map<string, { name: string; b: number; big: boolean; m: THREE.Matrix4[]; y: number }>();
    const place = (name: string, b: number, x: number, y: number, z: number, r: number, s: number) => { const big = this.shapes[name] ? this.shapes[name].r * s > 13 : false, h = Math.floor(y / 28), k = `${name}:${b}:${big ? "b" + Math.floor(y / 200) : h}`; let e = bins.get(k); if (!e) bins.set(k, (e = { name, b, big, m: [], y: h })); e.m.push(M.compose(V.set(x, y, z), Q.setFromAxisAngle(Y, r), S.setScalar(s)).clone()); };
    L.pieces.forEach((p, i) => { if (p.k && p.k !== "bounce" && p.k !== "vent") { const o = this.object(p.a, p.b); o.scale.setScalar(p.s); this.scene.add(o); this.dyn.push({ i, o }); } else place(p.a, p.b, p.x, p.y, p.z, p.r, p.s); });
    // dressing: fires, small things and plants on the islands, plants on natural stones
    const w = World.of(L, this.shapes), G: { p: THREE.Vector3; s: number; r: number }[][] = [[], [], [], [], [], [], [], []]; let sd = 11; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), many = { low: .25, mid: .6, high: 1, ultra: 1.5 }[this.set.quality];
    L.pieces.forEach((p, i) => { if (p.k) return; const isle = /^(isle|meteor1)/.test(p.a) && p.hub !== undefined, nat = /^(rock|stone|slab|isle|stump|crag|meteor)/.test(p.a); if (!nat && !isle) return; const rad = this.shapes[p.a].r * p.s;
      if (isle) { const y = w.down(p.x, p.z, p.y + 1, p.y - 1); this.fires[p.hub!] = new THREE.Vector3(p.x, y, p.z); place("fire", p.b, p.x, y, p.z, R() * 6, 1.15);
        let a = R() * 6; for (const [n, s, c] of DRESS[p.b]) for (let k = 0; k < c; k++) { a += 6.28 / 9 + R() * .3; const l = a + p.r, d = this.shapes[p.a].reach(l) * p.s * (.72 + R() * .14), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, h = w.down(x, z, p.y + 1, p.y - 1.4); if (h < -1e8 || L.edges.some((e) => { const o = e.a === i ? e.b : e.b === i ? e.a : -1; if (o < 0) return false; const q = L.pieces[o], u = Math.atan2(q.z - p.z, q.x - p.x) - a; return Math.abs(Math.atan2(Math.sin(u), Math.cos(u))) < .42; })) continue; const top = this.shapes[n]?.min[1] ?? 0; place(n, p.b, x, h - top * s * (n === "candy" ? .35 : .82) , z, R() * 6, s); } }
      // scanned plants and stones: on every island, now and then on single rocks
      for (const [n, a0, a1, per] of SCATTER[p.b]) { const N = isle ? Math.round(rad * rad * per * 5 * many) : R() < per * 1.6 * many ? 1 : 0; for (let k = 0; k < N; k++) { const a = R() * 6.28, d = (isle ? .3 + .66 * Math.sqrt(R()) : .55 + R() * .3) * rad, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, o = { ny: 1, i: -1 }, y = w.down(x, z, p.y + 1, p.y - 1.3, o); if (y < -1e8 || o.i !== i || o.ny < .82) continue; place(n, p.b, x, y - .05, z, R() * 6.28, (a0 + R() * (a1 - a0)) * (isle ? 1 : .7)); } }
      const c = Math.min(420, rad * rad * (isle ? 7 : 3.4) * many); for (let k = 0; k < c; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * rad * .97, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (isle && d < 1.5) continue; const o = { ny: 1, i: -1 }, y = this.shapes[p.a].down((x - p.x) / p.s * Math.cos(p.r) - (z - p.z) / p.s * Math.sin(p.r), (x - p.x) / p.s * Math.sin(p.r) + (z - p.z) / p.s * Math.cos(p.r), 1, -1.3, o) * p.s + p.y; if (y < -1e8 || o.ny < .8) continue; const patch = Math.sin(x * .9 + 3) + Math.sin(z * 1.1) + Math.sin((x + z) * .5); if (patch < -.3 + R()) continue; G[p.b].push({ p: new THREE.Vector3(x, y - .02, z), s: .32 + R() * .5, r: R() * 6 }); } });
    const TC: ([string, string, boolean] | null)[] = [["3c4f1e", "a3b05a", false], ["1f3a10", "7fae3c", false], ["8a6a34", "e0c07a", false], ["4a4420", "a89a50", false], ["8fc8e8", "e8faff", true], ["3a1408", "ff6a1c", true], ["d85a9a", "ffd0e8", false], ["5a3ad8", "a8e0ff", true]];
    G.forEach((l, b) => { const t = TC[b]; if (!t || !l.length) return; const by = new Map<number, typeof l>(); for (const e of l) if (!t[2] || R() < .12) { const k = Math.floor(e.p.y / 22); (by.get(k) ?? by.set(k, []).get(k)!).push(e); } for (const g of by.values()) { const o = tufts(g, ...t); this.scene.add(o); this.chunks.push({ y: 0, near: [o], far: [], c: o.boundingSphere!.center, r: Math.min(o.boundingSphere!.radius, 60) }); } });
    // sea stacks on the horizon
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + R(), d = 130 + R() * 560, s = .8 + R() * 1.9; place(i % 3 ? "crag0" : "crag1", 0, Math.cos(a) * d, (i % 3 ? 26 : 17) * s * (.5 + R() * .7), Math.sin(a) * d, R() * 6, s); }
    for (const e of bins.values()) { const c: Chunk = { y: e.y, near: [], far: [], c: new THREE.Vector3(), r: 0 }; for (const far of [false, true]) { if (e.big && far) continue; for (const p of this.models.get(e.name + (far ? "_far" : "")) ?? []) { const o = new THREE.InstancedMesh(p.g, p.std ? this.scan(p.std) : this.mat(p.m, e.b), e.m.length); e.m.forEach((m, i) => o.setMatrixAt(i, m)); o.computeBoundingSphere(); o.castShadow = !far; o.receiveShadow = !far; o.matrixAutoUpdate = false; o.name = e.name; this.scene.add(o); (far ? c.far : c.near).push(o); c.c.copy(o.boundingSphere!.center); c.r = o.boundingSphere!.radius; } } if (e.big) c.r = 1e9; this.chunks.push(c); }
    this.scene.add(flames(this.fires.filter(Boolean))); this.sea = sea(this.set.quality); this.scene.add(this.sea); this.clouds = new Clouds(this.set.quality, L.top, L.bands); this.scene.add(this.clouds.mesh); this.specks = new Specks({ low: 250, mid: 700, high: 1400, ultra: 2200 }[this.set.quality]); this.scene.add(this.specks.points);
  }
  private compose() {
    const q = this.set.quality, rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q === "low" ? 0 : 4 }); if (this.set.ao) rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.comp = new EffectComposer(this.r, rt); this.comp.addPass(new RenderPass(this.scene, this.cam));
    if (this.set.ao) { this.ao = new AoPass(this.cam); this.comp.addPass(this.ao); }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .32, .75, 1.05); this.bloom.enabled = this.set.bloom; this.comp.addPass(this.bloom);
    this.fin = new ShaderPass(new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uTime: U.uTime, expo: { value: 1 }, sat: { value: 1 }, speed: { value: 0 }, hurt: { value: 0 }, fade: { value: 0 }, slow: { value: 0 }, grain: { value: 1 }, sunP: { value: new THREE.Vector3(0, 0, -1) }, sunC: { value: new THREE.Color() }, asp: { value: 1 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: /* glsl */ `varying vec2 u;uniform sampler2D tDiffuse;uniform float uTime,expo,sat,speed,hurt,fade,slow,grain,asp;uniform vec3 sunP,sunC;
      vec3 agx(vec3 c){const mat3 A=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859);const mat3 B=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);
        const mat3 T=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956);const mat3 F=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);c=T*c;c=A*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;c=pow(max(c,0.),vec3(1.24));float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*1.42;c=B*c;c=pow(max(c,0.),vec3(2.2));return clamp(F*c,0.,1.);}
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      void main(){vec2 c=u-.5;float r=dot(c,c);vec3 k;if(speed>.02){k=vec3(0.);float w=0.;float j=h(u*917.+uTime);for(int i=0;i<8;i++){float f=(float(i)+j)/8.;k+=texture2D(tDiffuse,.5+c*(1.-f*speed*.13*smoothstep(.02,.3,r))).rgb;w+=1.;}k/=w;}else{float a=r*.0022;k=vec3(texture2D(tDiffuse,u-c*a).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u+c*a).b);}
        if(sunP.z>0.){vec2 d=(sunP.xy-u)*.55/12.;vec2 p=u;float s=0.;float j=h(u*531.+uTime);p+=d*j;for(int i=0;i<12;i++){vec3 t=texture2D(tDiffuse,p).rgb;s+=smoothstep(6.,16.,max(t.r,t.g))*(1.-float(i)/13.);p+=d;}k+=sunC*s*.045*sunP.z;}
        k*=expo;k=agx(k*1.35);float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,sat*(1.-slow*.45));k=mix(k,k*k*(3.-2.*k),.12);k*=1.-r*.62;k=mix(k,vec3(.55,.03,.02)*l*1.6,hurt*smoothstep(.08,.5,r));k*=vec3(1.)-slow*vec3(.12,.04,.0);
        k=pow(k,vec3(1./2.2));k+=(h(u*vec2(1013.,767.)+fract(uTime)*7.)-.5)*.011*grain;gl_FragColor=vec4(k*(1.-fade),1.);}` })); this.comp.addPass(this.fin);
  }
  scale = 1;
  size(w: number, h: number) { const k = Math.min(devicePixelRatio, 2) * this.set.scale * this.scale; this.r.setPixelRatio(1); this.comp.setPixelRatio(1); const W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); this.r.setSize(W, H, false); this.comp.setSize(W, H); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.fin.uniforms.asp.value = w / h; this.specks.u.px.value = H; }
  ready() { return texturesReady(); }
  /** t = shared clock, focus = the climber */
  frame(world: World, focus: THREE.Vector3, dt: number) {
    this.t += dt; const L = this.live, cam = this.cam; mixSky(L, focus.y, this.level.bands); U.uTime.value = this.t % 3600; cam.updateMatrixWorld(); U.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    U.uFogC.value.copy(L.fog); U.uFogS.value.copy(L.fogS); U.uFogD.value = L.n.fogD * (60 / this.set.view + .4); U.uFogB.value = L.n.fogB; U.uFogY.value = L.b === 0 ? 2 : this.level.bands[L.f > .5 ? L.b : L.a]; U.uSunD.value.copy(L.dir); applySky(this.sky, L, this.t);
    const e = L.a + L.f; if (Math.abs(e - this.envKey) > .09) { this.envKey = e; applySky(this.envSky, L, 0); const o = this.pmrem.fromScene(this.skyScene, .02, .1, 100); this.scene.environment = o.texture; this.envRT?.dispose(); this.envRT = o; }
    this.scene.environmentIntensity = L.n.hemi * .95; this.sun.color.copy(L.sun); this.sun.intensity = L.n.sunI; this.hemi.color.copy(L.mid).lerp(L.top, .3); this.hemi.groundColor.copy(L.low); this.hemi.intensity = L.n.hemi * 1.35;
    const s = this.sun, texel = (s.shadow.camera.right * 2) / s.shadow.mapSize.x; s.target.position.set(Math.round(focus.x / texel / 8) * texel * 8, Math.round(focus.y / texel / 8) * texel * 8, Math.round(focus.z / texel / 8) * texel * 8); s.position.copy(s.target.position).addScaledVector(L.dir, 90);
    this.fill.target.position.copy(focus); this.fill.position.copy(focus).add(new THREE.Vector3(-L.dir.x, .35, -L.dir.z).multiplyScalar(40)); this.fill.color.copy(L.mid).lerp(L.hor, .5); this.fill.intensity = .35 + L.n.hemi * .9;
    let bf = 1e9, bi: THREE.Vector3 | null = null; for (const f of this.fires) if (f) { const d = f.distanceToSquared(focus); if (d < bf) { bf = d; bi = f; } } if (bi) { this.fire.position.set(bi.x, bi.y + .8, bi.z); this.fire.intensity = 17 * (.85 + .15 * Math.sin(this.t * 11) * Math.sin(this.t * 7.3)); }
    const C = U.uCam.value, nr = { low: 34, mid: 55, high: 80, ultra: 130 }[this.set.quality]; for (const c of this.chunks) { const d = C.distanceTo(c.c) - c.r, n = d < nr * .6 || !c.far.length && c.r < 1e8 && d < nr, near = c.r > 1e8 || n, show = d < this.set.view * 7; for (const o of c.near) o.visible = near && show; for (const o of c.far) o.visible = !near && show; }
    for (const { i, o } of this.dyn) { const p = world.pose(i, world.time, this.pose); if (Math.abs(p.y - C.y) > 260) { o.visible = false; continue; } o.visible = true; const k = world.pieces[i], a = world.touched.get(i), j = k.k === "crumble" && a !== undefined && !p.off ? .03 : 0; o.position.set(p.x + Math.sin(this.t * 71) * j, p.y + (k.k === "crumble" && a !== undefined && world.time - a > 4.9 ? 0 : 0), p.z + Math.cos(this.t * 83) * j); o.rotation.y = p.r; if (k.k === "whale") o.rotation.z = Math.sin(this.t * .5) * .012; }
    this.sea.position.set(C.x, 0, C.z); this.sea.visible = C.y < 520; this.clouds.tint(L.cloudC, L.mid, L.sun); const k = this.specks.u; k.col.value.copy(L.partC); k.amt.value = L.n.part; k.sz.value = L.n.partS; k.glow.value = L.b === 5 || L.a === 5 && L.f < .5 ? 5 : 1.1; this.specks.step(dt, L.pv);
    const f = this.fin.uniforms; f.expo.value = L.n.expo; f.sat.value = L.n.sat; f.speed.value = this.fx.speed; f.hurt.value = this.fx.hurt; f.fade.value = this.fx.fade; f.slow.value = this.fx.slow; f.grain.value = this.set.grain ? 1 : 0;
    const v = new THREE.Vector3().copy(L.dir).multiplyScalar(1000).add(C).project(cam), fw = cam.getWorldDirection(new THREE.Vector3()).dot(L.dir); (f.sunP.value as THREE.Vector3).set(v.x * .5 + .5, v.y * .5 + .5, this.set.quality !== "low" && fw > .2 ? Math.min(1, (fw - .2) * 2) * Math.max(0, 1 - Math.max(Math.abs(v.x), Math.abs(v.y)) * .55) : 0); (f.sunC.value as THREE.Color).copy(L.sun);
    this.r.info.reset(); this.comp.render(dt);
  }
  dispose() { this.comp.dispose(); this.ao?.dispose(); this.bloom.dispose(); this.envRT?.dispose(); this.pmrem.dispose(); disposeMaterials(); for (const l of this.models.values()) for (const p of l) p.g.dispose(); this.r.dispose(); this.r.forceContextLoss(); }
}
