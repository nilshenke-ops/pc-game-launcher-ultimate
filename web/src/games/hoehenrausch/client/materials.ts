// Surfaces without texture coordinates: scanned pictures are projected from three sides, tops get their own layer (moss, snow, sand),
// ambient shade comes from the models. One shared fog that knows height and sun.
import * as THREE from "three";
export type Quality = "low" | "mid" | "high" | "ultra";
export const U = {
  uTime: { value: 0 }, uFogC: { value: new THREE.Color(0xb8c8d2) }, uFogS: { value: new THREE.Color(0xffe0b0) }, uSunD: { value: new THREE.Vector3(0.4, 0.5, 0.6).normalize() },
  uFogD: { value: 0.006 }, uFogY: { value: 0 }, uFogH: { value: 30 }, uFogB: { value: 0.0 }, uCam: { value: new THREE.Vector3() },
};
const FOG_PARS = /* glsl */ `uniform vec3 uFogC,uFogS,uSunD,uCam;uniform float uFogD,uFogY,uFogH,uFogB;varying vec3 vFogW;
vec3 hrFog(vec3 c){vec3 d=vFogW-uCam;float l=length(d);d/=max(l,1e-4);float hy=(vFogW.y+uCam.y)*.5-uFogY;float dens=uFogD*(.35+uFogB*exp(-max(hy,0.)/uFogH));float a=1.-exp(-l*dens);a*=a>.0?1.:0.;float s=pow(max(dot(d,uSunD),0.),6.);return mix(c,mix(uFogC,uFogS,s*.65),clamp(a,0.,.97));}`;
/** gives any built-in material the shared fog */
export function fogged<T extends THREE.Material>(m: T, extra?: (s: THREE.WebGLProgramParametersWithUniforms) => void, key = ""): T {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFogW;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvFogW=(modelMatrix*q).xyz;}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + FOG_PARS).replace("#include <opaque_fragment>", "outgoingLight=hrFog(outgoingLight);\n#include <opaque_fragment>");
    extra?.(s);
  };
  m.customProgramCacheKey = () => "hr" + key; (m as unknown as { fog: boolean }).fog = false; return m;
}
const TL = new THREE.TextureLoader(), cache = new Map<string, THREE.Texture>(); let ANISO = 4;
export const setAniso = (n: number) => { ANISO = n; };
export const base = () => `${import.meta.env?.BASE_URL ?? "./"}hoehenrausch/`;
const pending: Promise<unknown>[] = []; export const texturesReady = () => Promise.all(pending);
function tex(n: string, c: boolean): THREE.Texture {
  const k = n + (c ? "_c" : "_n"); let t = cache.get(k); if (t) return t; let ok: (v?: unknown) => void; pending.push(new Promise((r) => (ok = r)));
  t = TL.load(`${base()}t/${k}.webp`, () => ok(), undefined, () => ok()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = c ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = ANISO; cache.set(k, t); return t;
}
export interface Surf { tex: string; scale?: number; tint?: string; metal?: number; rough?: number; top?: string; topTint?: string; topAmt?: number; topScale?: number; glow?: string | number; bump?: number; kind?: "ice" | "crystal" | "jelly" | "whale" | "solar" | "glass" | "lavacrack" | "belt" | "sirup" | "facade" | "worn" | "candy" }
/** metres per picture */
const SCALE: Record<string, number> = { coastrock: 3.4, dryrock: 3, darkrock: 3.2, facerock: 3.4, rock: 3, mossrock: 2.6, grassrock: 4, sandrock: 2.4, bark: 2.4, planks: 1.9, wood: 1.6, forest: 2, snow: 3, metal: 2, steel: 1.2, sand: 2.4, concrete: 3, grass: 2, gravel: 2, brick: 2, ice: 4, basalt: 4.5, lava: 3, cake: 1.4, pancake: 1.6, cream: 2, choco: 2.2, crystal: 2.4, moon: 9, rust: 2, corrugated: 2.4, paint: 3, moss: 1.8, ash: 3, fabric: .8, waffle: 1.6 };
/** what a biome puts in place of the bare names used by the models */
export const GROUND: Surf[] = [
  { tex: "coastrock", tint: "f0ece4", top: "grass", topTint: "c9d6a0", topAmt: .72 }, { tex: "mossrock", tint: "dfe6d2", top: "moss", topTint: "d6e6a8", topAmt: .85 }, { tex: "dryrock", tint: "f2d8b0", top: "grass", topTint: "f0c468", topAmt: .8 }, { tex: "dryrock", tint: "f0e2cc", top: "sand", topTint: "ffe9c4", topAmt: .7 }, { tex: "concrete", tint: "b9b2a8", top: "gravel", topTint: "b0a090", topAmt: .6 },
  { tex: "darkrock", tint: "c4d4e2", top: "snow", topTint: "ffffff", topAmt: 1.15 }, { tex: "basalt", tint: "fff0ea", top: "ash", topTint: "fff2ee", topAmt: .7, kind: "lavacrack" }, { tex: "choco", tint: "ffffff", top: "cream", topTint: "cf9aae", topAmt: .95 }, { tex: "moon", tint: "9a86c8", top: "moon", topTint: "d8c8ff", topAmt: .6 },
];
const SPECIAL: Record<string, Surf> = {
  ICE: { tex: "ice", kind: "ice", rough: .5, top: "snow", topTint: "ffffff", topAmt: .5 }, CRYSTAL: { tex: "crystal", kind: "crystal", rough: .7, bump: .5 }, WHALE: { tex: "moon", tint: "28406a", kind: "whale", scale: 7, bump: .5, rough: .55 }, JELLY: { tex: "cream", tint: "ff3d5a", kind: "jelly", rough: .3 },
  /** house front: windows, frames, sills and rain marks drawn per pixel, so they stay at any distance */ FACADE: { tex: "concrete", tint: "b4a698", kind: "facade" },
  CANDY: { tex: "cream", tint: "ffffff", kind: "candy", rough: .35, bump: .25 },
  BELT: { tex: "gravel", tint: "3a3c40", kind: "belt", scale: 1.2 }, SIRUP: { tex: "cream", tint: "7a3408", kind: "sirup", rough: .12, bump: .3 },
  SOLAR: { tex: "steel", tint: "1b2c6a", kind: "solar", metal: .6, rough: .6 }, LIGHTGLASS: { tex: "paint", tint: "ffe9b0", kind: "glass" }, ASHLAVA: { tex: "basalt", tint: "c8bcb8", top: "ash", topAmt: .5, kind: "lavacrack" },
};
/** dark scans that need more light on their own */
const GAIN: Record<string, number> = { moss: 1.9, bark: 1.45, planks: 1.35, wood: 1.5, rust: 1.35, metal: 1.4, basalt: 2.1, choco: 1.4, ash: 1.6, cream: .8 };
/** small colour changes of whole models: ochre walls with turquoise glazed bands instead of plain red stone */
const RETINT: Record<string, string> = { "sandrock|dcbf95": "sandrock|58b8aa", "sandrock|ecd3ac": "sandrock|dcdcae", "sandrock|f0dcc0": "sandrock|dfe3cc", "sandrock|e6cda8": "sandrock|d8d8ae", "forest|d8a070": "dryrock|d2b08c", "paint|f4f0ea": "paint|bdb9b2", "paint|f4f4f0": "paint|bab8b4", "cream|ffffff": "cream|dcd6d0" };
const mats = new Map<string, THREE.MeshStandardMaterial>();
export function surface(name: string, biome: number, q: Quality): THREE.MeshStandardMaterial {
  const ground = name === "BASE" || name === "LAND", k = (ground ? name + biome : name) + q; let m = mats.get(k); if (m) return m;
  let f: Surf; if (ground) f = name === "LAND" ? { ...GROUND[biome], scale: (SCALE[GROUND[biome].tex] ?? 2) * 4.2, topScale: (SCALE[GROUND[biome].top!] ?? 2) * 3.4, topAmt: Math.max(.86, GROUND[biome].topAmt ?? 0), bump: 1.4 } : GROUND[biome]; else if (SPECIAL[name]) f = SPECIAL[name]; else { const p = (RETINT[name] ?? name).split("|"); f = { tex: p[0], tint: p[1], metal: Number(p[2] ?? 0), glow: p[3] === undefined ? undefined : p[3].length === 6 ? p[3] : Number(p[3]) }; if (p[0] === "steel" || p[0] === "metal") f.rough = .75; if (p[0] === "paint") f.rough = 1.6; if (/^(paint|corrugated)\|(b5402c|2f6f9a|d9a52a|8fa39a|d6d2c6)/.test(name)) { f.kind = "worn"; if (p[1] === "d6d2c6") f.rough = .75; } }
  if (f.tex === "sandrock" && !ground) f.tint = "#" + new THREE.Color("#" + (f.tint ?? "ffffff")).lerp(new THREE.Color("#a9b4c0"), .38).getHexString(); if (f.tint?.startsWith("#")) f.tint = f.tint.slice(1); if (f.tex === "cream" || f.tex === "snow") f.tint = new THREE.Color("#" + (f.tint ?? "ffffff")).multiplyScalar(.62).getHexString();
  if (name === "LAND" && f.top === "cream") f = { ...f, topTint: "c98fa4" };
  m = build(f, q); m.name = k; mats.set(k, m); return m;
}
function build(f: Surf, q: Quality): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color("#" + (f.tint ?? "ffffff")), metalness: f.metal ?? 0, roughness: 1 }), gain = GAIN[f.tex], kind = f.kind ?? "", low = q === "low"; if (gain && !f.top) m.color.multiplyScalar(gain);
  if (kind === "jelly") { m.transparent = true; m.opacity = .86; } if (kind === "glass") { m.transparent = true; m.opacity = .35; m.side = THREE.DoubleSide; }
  const top = !!f.top && !low || f.top === "snow" || f.top === "cream", u: Record<string, THREE.IUniform> = { tA: { value: tex(f.tex, true) }, nA: { value: tex(f.tex, false) }, sA: { value: 1 / (f.scale ?? SCALE[f.tex] ?? 2) }, uR: { value: f.rough ?? 1 }, uB: { value: f.bump ?? 1 } };
  if (top) Object.assign(u, { tB: { value: tex(f.top!, true) }, nB: { value: tex(f.top!, false) }, sB: { value: 1 / (f.topScale ?? SCALE[f.top!] ?? 2) }, cB: { value: new THREE.Color("#" + (f.topTint ?? "ffffff")) }, aB: { value: f.topAmt ?? .7 } });
  const numGlow = typeof f.glow === "number" && !Number.isNaN(f.glow) ? f.glow : 0, hexGlow = typeof f.glow === "string"; if (hexGlow) u.cG = { value: new THREE.Color("#" + f.glow) };
  if (kind === "lavacrack") u.tL = { value: tex("lava", true) };
  return fogged(m, (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute float aAo;varying float vAo;varying vec3 vP,vN0,vTx,vTy,vTz;varying float vUp;`).replace("#include <begin_vertex>", `#include <begin_vertex>
      vAo=aAo;vP=position;vN0=normal;mat3 mr=mat3(1.);\n#ifdef USE_INSTANCING\nmr=mat3(instanceMatrix);float sc=length(mr[0]);mr/=sc;vP=position*sc+fract(instanceMatrix[3].xyz*.137)*17.;\n#endif\nvTx=normalMatrix*mr[0];vTy=normalMatrix*mr[1];vTz=normalMatrix*mr[2];vUp=(mat3(modelMatrix)*(mr*normal)).y;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vAo,vUp;varying vec3 vP,vN0,vTx,vTy,vTz;uniform float uTime;uniform sampler2D tA,nA;uniform float sA,uR,uB;${top ? "uniform sampler2D tB,nB;uniform float sB,aB;uniform vec3 cB;" : ""}${hexGlow ? "uniform vec3 cG;" : ""}${kind === "lavacrack" ? "uniform sampler2D tL;" : ""}
      vec3 gE=vec3(0.);vec3 gN;float gR;vec3 gA;float gTop=0.;
      vec4 tri(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z;}
      vec4 triN(sampler2D t,vec3 p,vec3 w,vec3 n,float k){vec3 a=texture2D(t,p.zy).xyz,b=texture2D(t,p.xz).xyz,c=texture2D(t,p.xy).xyz;float r=a.z*w.x+b.z*w.y+c.z*w.z;vec2 ta=(a.xy*2.-1.)*k,tb=(b.xy*2.-1.)*k,tc=(c.xy*2.-1.)*k;return vec4(normalize(vec3(n.x+tb.x*w.y+tc.x*w.z,n.y+ta.y*w.x+tc.y*w.z,n.z+ta.x*w.x-tb.y*w.y)),r);}
      float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
      float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace("#include <map_fragment>", `{vec3 n=normalize(vN0),w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec3 p=vP*sA;
        gA=tri(tA,p,w).rgb;${low ? "" : "gA*=mix(vec3(1.),tri(tA,p*.23+.37,w).rgb*1.9+.12,.42);"} ${low ? "gN=n;gR=.8;" : "vec4 q=triN(nA,p,w,n,uB);gN=q.xyz;gR=q.w;"}
        gR*=uR; vec3 tint=diffuseColor.rgb;
        ${top ? `float edge=vn(vP*1.7)*.5+vn(vP*5.3)*.25+dot(gA,vec3(.33))*.35;float up=${"vUp"};gTop=smoothstep(.0,.22,up-(1.02-aB*.62)+edge*.42-.2);if(gTop>.003){vec3 pb=vP*sB;vec3 cb=texture2D(tB,pb.xz).rgb*mix(1.,texture2D(tB,pb.xz*.21).g*1.7+.15,.45)*cB;gA=mix(gA*tint,cb,gTop);${low ? "" : "vec3 nb=texture2D(nB,pb.xz).xyz;gN=normalize(mix(gN,vec3(n.x+(nb.x*2.-1.)*.9,n.y,n.z-(nb.y*2.-1.)*.9),gTop));gR=mix(gR,nb.z,gTop);"}}else gA*=tint;` : "gA*=tint;"}
        ${kind === "whale" ? "gA=mix(gA,vec3(.55,.68,.82)*(.6+.4*gA.r*4.),smoothstep(-.1,-.75,n.y));" : ""}
        ${kind === "solar" ? "vec2 g=abs(fract(vP.xz*2.6)-.5);float ln=smoothstep(.44,.48,max(g.x,g.y));vec2 g2=abs(fract(vP.xz*10.4)-.5);gA=mix(vec3(.02,.045,.16),vec3(.55,.6,.68),ln*.8+smoothstep(.46,.5,g2.x)*.18);gR=.25+.3*ln;" : ""}
        ${kind === "facade" ? `if(abs(n.y)<.5){vec2 q=vec2(abs(n.x)>.5?vP.z:vP.x,vP.y);vec2 c=q/vec2(2.05,3.1),id=floor(c),f=fract(c);float r=h31(vec3(id,abs(n.x)>.5?3.:7.)),r2=h31(vec3(id.yx,11.));vec2 d=abs(f-vec2(.5,.52));float win=step(d.x,.31)*step(d.y,.3),fr=win*(1.-step(d.x,.275)*step(d.y,.272)*(1.-step(d.x,.016)));float sill=step(d.x,.36)*step(abs(f.y-.195),.022);float st=vn(vec3(q.x*2.6,q.y*.25,1.))*vn(vec3(q.x*9.,q.y*.5,4.));gA*=.72+.55*vn(vec3(q*.35,2.));gA*=1.-.55*smoothstep(.18,.5,st)-.3*step(d.x,.3)*smoothstep(.2,.0,f.y)*(.4+r);gA*=1.-.35*smoothstep(.03,.0,abs(f.y-.0));if(win>.5){float blind=step(.62,r2)*step(f.y,.8)*step(.8-r*.5,f.y);vec3 g=mix(vec3(.018,.024,.03),vec3(.22,.2,.17),blind);gA=g;gR=mix(.12,.7,blind);if(r>.8){gE=mix(vec3(1.,.55,.2),vec3(1.,.78,.48),r2)*(.35+.9*smoothstep(.2,.75,f.y))*(1.-fr);}else if(r<.12){gA=vec3(.006);gR=1.;}if(fr>.5){gA=vec3(.2,.19,.175);gR=.6;}}if(sill>.5){gA*=1.35;}}` : ""}
        ${kind === "worn" ? "float ru=vn(vP*1.9)*.55+vn(vP*6.3)*.3+vn(vP*19.)*.2;float lo=smoothstep(.75,.2,vAo);float k=smoothstep(.66,.74,ru+lo*.16);vec3 rc=mix(vec3(.11,.035,.012),vec3(.32,.13,.05),vn(vP*31.));gA=mix(gA,rc,k);gR=mix(gR,.95,k);gA=mix(gA,gA*vec3(.55,.5,.44),smoothstep(.45,.8,vn(vec3(vP.x*5.,vP.y*.7,vP.z*5.)))*.6);gA*=1.-.35*smoothstep(.015,.0,abs(ru-.655));" : ""}
        ${kind === "ice" ? "float d1=vn(vP*vec3(.32,.11,.32)),d2=vn(vP*vec3(1.4,.35,1.4)+5.);gA=mix(vec3(.3,.56,.7)*tint,gA,.38);gA*=.62+.62*d1;gA=mix(gA,vec3(.78,.88,.94),smoothstep(.62,.86,d2)*.55);gA=mix(gA,vec3(.05,.2,.33),smoothstep(.55,.2,d1)*.45);gN=normalize(mix(n,gN,.45));gR=mix(gR,.75,smoothstep(.6,.85,d2));" : ""}
        ${kind === "candy" ? "float tw=sin(atan(vN0.z,vN0.x)*2.+vP.y*4.6);float cw=fwidth(tw)+.02;float cs=smoothstep(-cw,cw,tw+.15);gA=mix(vec3(.72,.69,.66),vec3(.62,.02,.035),cs);gN=normalize(mix(n,gN,.4));" : ""}
        ${kind === "belt" ? "float ch=abs(fract(vP.x*1.25-uTime*1.6+abs(vP.z)*.55)-.5);gA=mix(gA,vec3(.95,.62,.04),smoothstep(.16,.12,ch)*step(.5,vN0.y));gR=.8;" : ""}
        diffuseColor.rgb=gA;}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(gR,.06,1.);")
      .replace("#include <normal_fragment_maps>", "normal=normalize(vTx*gN.x+vTy*gN.y+vTz*gN.z);")
      .replace("#include <emissivemap_fragment>", `{vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,vd),0.,1.),3.);
        ${numGlow ? `float g=pow(clamp((gA.r-gA.b)*1.25-.12,0.,1.),2.);totalEmissiveRadiance+=vec3(1.,.3,.05)*g*${(numGlow * 5).toFixed(1)}*(.8+.2*sin(uTime*1.7+vP.x*2.));` : ""}${hexGlow ? "totalEmissiveRadiance+=cG*2.2;" : ""}
        ${kind === "lavacrack" ? "vec3 n=normalize(vN0),w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec3 lv=tri(tL,vP*.21,w).rgb;float g=pow(clamp((lv.r-lv.b)*1.25-.1,0.,1.),2.)*smoothstep(.42,.72,vn(vP*.33))*(1.-gTop);totalEmissiveRadiance+=vec3(1.,.27,.04)*g*6.*(.75+.25*sin(uTime*1.3+vP.y));" : ""}
        ${kind === "ice" ? "totalEmissiveRadiance+=(vec3(.05,.22,.34)*(.35+.65*vAo)+vec3(.25,.5,.62)*fr*.8)*(1.-gTop)*.55;roughnessFactor=mix(roughnessFactor*.55,roughnessFactor,gTop);" : ""}
        ${kind === "crystal" ? "totalEmissiveRadiance+=gA*(.35+1.5*fr)*(.8+.2*sin(uTime+vP.x*1.3+vP.y))+vec3(.2,.5,1.)*fr*.5;roughnessFactor*=.6;" : ""}
        ${kind === "jelly" ? "totalEmissiveRadiance+=vec3(.55,.04,.07)*(.35+fr*1.6);diffuseColor.a=mix(.78,1.,fr);" : ""}
        ${kind === "whale" ? "float st=vn(vP*2.1);float sp=smoothstep(.83,.9,h31(floor(vP*3.1)))*smoothstep(.28,.08,length(fract(vP*3.1)-.5));totalEmissiveRadiance+=vec3(.35,.75,1.)*sp*2.6*(.6+.4*sin(uTime*1.5+vP.x))*smoothstep(-.35,.3,vN0.y)+vec3(.05,.16,.3)*fr;" : ""}
        ${kind === "facade" ? "totalEmissiveRadiance+=gE*1.6;" : ""}
        ${kind === "sirup" ? "totalEmissiveRadiance+=vec3(.5,.16,.01)*(.12+fr*.9);" : ""}
        ${kind === "glass" ? "totalEmissiveRadiance+=vec3(1.,.8,.45)*.8;" : ""}}`)
      .replace("#include <aomap_fragment>", "{float a=mix(vAo,1.,gTop*.35);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*a;reflectedLight.directDiffuse*=.55+.45*a;}");
  }, JSON.stringify([f.top && top, kind, numGlow, hexGlow, low]));
}
export function disposeMaterials() { for (const m of mats.values()) m.dispose(); mats.clear(); for (const t of cache.values()) t.dispose(); cache.clear(); pending.length = 0; }
