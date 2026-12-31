// Hair as film and game studios build it: a groom of thousands of strands (tools/hoehenrausch/hair), gathered into wide locks that carry a picture of their own strands.
import * as THREE from "three";
import { fogged } from "./materials";
/** set by the picture quality: below .5 without the soft second layer */ export const HAIR = { share: 1 };
/** natural colour of the hair, also for brows and beard */
export const NATURAL: Record<string, string> = { lena: "#3a2517", jonas: "#5a3d28", amara: "#1a1210", kenji: "#17120f", sofia: "#5a3420", bjoern: "#5e3b24", tunde: "#16100d", yuki: "#1f1410" };
export interface LockFile { geo: THREE.BufferGeometry; roots: Float32Array; box: THREE.Sphere }
/** header, then position, normal, tangent, uv, (light, free, along, own), triangles, roots of the hair in the space of the head */
export function readLocks(b: ArrayBuffer): LockFile {
  const [n, ni, nr, v] = new Uint32Array(b, 0, 4); if (v !== 1 || b.byteLength !== 16 + n * 28 + ni * 4 + nr * 12) throw new Error("hair file"); let o = 16; const g = new THREE.BufferGeometry(), take = (name: string, a: THREE.TypedArray, s: number, norm: boolean) => { g.setAttribute(name, new THREE.BufferAttribute(a, s, norm)); o += a.byteLength; };
  take("position", new Float32Array(b, o, n * 3), 3, false); take("normal", new Int8Array(b, o, n * 4), 4, true); take("aT", new Int8Array(b, o, n * 4), 4, true); take("uv", new Uint16Array(b, o, n * 2), 2, true); take("aD", new Uint8Array(b, o, n * 4), 4, true); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, ni), 1)); o += ni * 4; g.computeBoundingSphere(); return { geo: g, roots: new Float32Array(b, o, nr * 3), box: g.boundingSphere! };
}
/** figures with a groom of their own */
export const GROOMED = new Set(["lena", "jonas", "kenji", "sofia", "amara", "yuki", "bjoern"]);
const cache = new Map<string, Promise<{ file: LockFile; map: THREE.Texture }>>();
export function loadLocks(name: string, base = import.meta.env.BASE_URL + "hoehenrausch/") {
  let p = cache.get(name); if (p) return p; p = Promise.all([fetch(`${base}h_${name}.bin`).then((r) => { if (!r.ok) throw new Error("hair " + r.status); return r.arrayBuffer(); }), new THREE.TextureLoader().loadAsync(`${base}h_${name}.webp`)]).then(([b, map]) => { map.flipY = false; map.premultiplyAlpha = false; map.colorSpace = THREE.NoColorSpace; map.anisotropy = 8; map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping; return { file: readLocks(b), map }; }); p.catch(() => cache.delete(name)); cache.set(name, p); return p;
}
export interface Hair { group: THREE.Group; sway: { value: THREE.Vector3 }; colour: { value: THREE.Color }; soft: THREE.Mesh | null }
// two highlights along the strand (one white, one in the colour of the hair, shifted), light that shines through at the rim, depth from the groom
const LIGHT = /* glsl */ `{vec3 v=normalize(vViewPosition),n=normal,t=normalize(vT);vec3 ld=normalize((viewMatrix*vec4(uSunD,0.)).xyz),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float j=(hS-.5)*.5+(vD.w-.5)*.12;float lit=smoothstep(-.25,.6,dot(n,ld))*vD.x;
for(int i=0;i<2;i++){vec3 l=i==0?ld:up;float k=i==0?lit:.38*vD.x;vec3 h=normalize(l+v);vec3 a=normalize(t+n*(j-.08)),b=normalize(t+n*(j+.14));float s1=pow(sqrt(max(0.,1.-pow(dot(a,h),2.))),210.),s2=pow(sqrt(max(0.,1.-pow(dot(b,h),2.))),55.);totalEmissiveRadiance+=k*hS*(vec3(.075,.07,.062)*s1+(uTone*1.5+vec3(.006,.004,.003))*s2*.9);}
float rim=pow(1.-abs(dot(n,v)),3.)*max(0.,dot(-v,ld)*.6+.4);totalEmissiveRadiance+=uTone*rim*vD.x*.9;}`;
function lockMat(map: THREE.Texture, soft: boolean, sway: { value: THREE.Vector3 }, colour: { value: THREE.Color }) {
  return fogged(new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .5, ...(soft ? { transparent: true, depthWrite: false, alphaTest: .02 } : { alphaTest: .5, alphaToCoverage: true }) }), (q) => {
    q.uniforms.uSway = sway; q.uniforms.uTone = colour;
    q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aT;attribute vec4 aD;uniform vec3 uSway;uniform float uTime;varying vec3 vT;varying vec4 vD;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{float w=aD.y;transformed+=uSway*w;transformed+=vec3(sin(uTime*1.6+aD.w*5.+position.y*9.),0.,cos(uTime*1.3+aD.w*4.))*w*.004;}vT=normalMatrix*aT.xyz;vD=aD;");
    q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;varying vec4 vD;uniform vec3 uTone;float hS;").replace("#include <map_fragment>", `vec4 hx=texture2D(map,vMapUv);hS=hx.r;{vec2 px=fwidth(vMapUv)*vec2(textureSize(map,0));float mip=max(0.,.5*log2(max(dot(px,px)*.5,1e-6)));hx.a*=1.+mip*.32;}
diffuseColor.a*=min(1.,hx.a);diffuseColor.rgb=uTone*(.35+1.15*hS*hS)*mix(.25,1.,vD.x)*mix(.72,1.12,vD.z)*mix(.92,1.1,vD.w);`).replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.specularColor*=.1;material.specularF90=.06;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + LIGHT);
  }, "lock");
}
export function wearLocks(f: { file: LockFile; map: THREE.Texture }, head: THREE.Object3D): Hair {
  const group = new THREE.Group(), sway = { value: new THREE.Vector3() }, colour = { value: new THREE.Color() }; let soft: THREE.Mesh | null = null; group.name = "locks";
  for (const s of HAIR.share < .5 ? [false] : [false, true]) { const m = new THREE.Mesh(f.file.geo, lockMat(f.map, s, sway, colour)); m.frustumCulled = false; m.renderOrder = s ? 3 : 0; m.castShadow = !s; m.receiveShadow = false; group.add(m); if (s) soft = m; } head.add(group); return { group, sway, colour, soft };
}
/** tints the scalp where hair grows, fading out at the hairline */
export function tintScalp(skin: THREE.SkinnedMesh, roots: Float32Array) {
  const g = skin.geometry; if (g.getAttribute("aScalp")) return; const n = g.attributes.position.count, a = new Float32Array(n), head = skin.skeleton.bones.findIndex((b) => b.name === "Head"), m = skin.skeleton.boneInverses[head].clone().multiply(skin.bindMatrix), v = new THREE.Vector3(), c = .012, key = (x: number, y: number, z: number) => (Math.floor(x / c) + 500) * 1e6 + (Math.floor(y / c) + 500) * 1e3 + Math.floor(z / c) + 500, grid = new Map<number, number[]>(), I = g.attributes.skinIndex, W = g.attributes.skinWeight;
  for (let i = 0; i < roots.length; i += 3) { const k = key(roots[i], roots[i + 1], roots[i + 2]); (grid.get(k) ?? grid.set(k, []).get(k)!).push(i); } const per: number[] = [], sum = new Float32Array(n);
  for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) if (I.getComponent(i, k) === head) w += W.getComponent(i, k); if (w < .4) continue; v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m); let s = 0; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const r of grid.get(key(v.x + x * c, v.y + y * c, v.z + z * c)) ?? []) s += Math.max(0, 1 - ((roots[r] - v.x) ** 2 + (roots[r + 1] - v.y) ** 2 + (roots[r + 2] - v.z) ** 2) / (.011 * .011)); sum[i] = s; if (s > 0) per.push(s); }
  per.sort((x, y) => x - y); const full = per[Math.floor(per.length * .45)] || 1; for (let i = 0; i < n; i++) a[i] = .8 * THREE.MathUtils.smoothstep(sum[i] / full, .12, .95); g.setAttribute("aScalp", new THREE.BufferAttribute(a, 1));
}
