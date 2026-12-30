// Weather and light of the nine worlds. Between two worlds everything is blended by height.
import * as THREE from "three";
export interface Sky { top: string; mid: string; hor: string; low: string; sun: string; sunI: number; el: number; az: number; hemi: number; fog: string; fogS: string; fogD: number; fogB: number; cloud: number; cloudC: string; stars: number; neb: number; expo: number; sat: number; part: number; partC: string; partV: [number, number, number]; partS: number }
export const SKIES: Sky[] = [
  { top: "2f6fa8", mid: "86b4cf", hor: "e4dfd0", low: "8ea6ad", sun: "ffdfb4", sunI: 3.4, el: 24, az: 40, hemi: .75, fog: "b9c9cf", fogS: "ffe6c0", fogD: .0019, fogB: .55, cloud: .55, cloudC: "fff6ea", stars: 0, neb: 0, expo: 1, sat: 1.04, part: .35, partC: "ffffff", partV: [.6, .1, .3], partS: .5 },
  { top: "2a6c94", mid: "7fb7b8", hor: "e6e7b8", low: "5f7f66", sun: "ffe3a0", sunI: 3.7, el: 34, az: 62, hemi: .7, fog: "a5bfa6", fogS: "fff0b4", fogD: .0036, fogB: .4, cloud: .4, cloudC: "fffbe8", stars: 0, neb: 0, expo: 1, sat: 1.1, part: .8, partC: "e8f59a", partV: [.25, -.18, .2], partS: 1.1 },
  { top: "3f7fb4", mid: "a9c4c4", hor: "ffdc94", low: "b89a58", sun: "ffd48c", sunI: 4, el: 22, az: 78, hemi: .75, fog: "d9c496", fogS: "ffe6a8", fogD: .0026, fogB: .4, cloud: .34, cloudC: "fff0d4", stars: 0, neb: 0, expo: 1, sat: 1.02, part: .5, partC: "ffe6a0", partV: [.9, .12, .4], partS: .6 },
  { top: "2a6cae", mid: "9fc0cc", hor: "ffe0a6", low: "c49a62", sun: "ffc684", sunI: 4.1, el: 20, az: 96, hemi: .7, fog: "d9c39c", fogS: "ffe2a8", fogD: .0023, fogB: .5, cloud: .22, cloudC: "ffe6c6", stars: 0, neb: 0, expo: .98, sat: .95, part: .9, partC: "ffd9a0", partV: [3.4, .1, 1.2], partS: .5 },
  { top: "3a4766", mid: "a8748a", hor: "ff9e62", low: "6b4a4c", sun: "ff9d5c", sunI: 3.9, el: 9, az: 130, hemi: .8, fog: "a8807c", fogS: "ffae70", fogD: .0042, fogB: .3, cloud: .6, cloudC: "ffc4a6", stars: .15, neb: 0, expo: 1.05, sat: .92, part: .5, partC: "ffb070", partV: [.5, .5, .2], partS: .7 },
  { top: "1c4f94", mid: "7fb4e2", hor: "e2f1fb", low: "9cc0da", sun: "fff3e2", sunI: 3.7, el: 28, az: 170, hemi: .9, fog: "c2dcee", fogS: "ffffff", fogD: .0038, fogB: .4, cloud: .5, cloudC: "ffffff", stars: 0, neb: .5, expo: .92, sat: 1.02, part: 1, partC: "ffffff", partV: [1.6, -1.7, .8], partS: 1.2 },
  { top: "1c1416", mid: "3d333c", hor: "e0601c", low: "2a1410", sun: "ffb488", sunI: 3.8, el: 14, az: 210, hemi: 1.7, fog: "44343a", fogS: "ff8238", fogD: .0036, fogB: .4, cloud: .75, cloudC: "8a5a50", stars: 0, neb: 0, expo: 1.3, sat: 1, part: 1, partC: "ff8a30", partV: [.5, 1.5, .3], partS: .9 },
  { top: "56b0e8", mid: "a8dcf0", hor: "ffd9ea", low: "f5b8d2", sun: "fff0d8", sunI: 3.5, el: 38, az: 250, hemi: 1, fog: "f6d4e4", fogS: "fff4e0", fogD: .0017, fogB: .25, cloud: .7, cloudC: "fff0f6", stars: 0, neb: 0, expo: .86, sat: 1.06, part: .6, partC: "ff9ac8", partV: [.2, -.7, .2], partS: 1 },
  { top: "05040f", mid: "0d0a26", hor: "2c1c56", low: "0a0618", sun: "f4f0ff", sunI: 3.4, el: 30, az: 290, hemi: .55, fog: "181034", fogS: "5a48a8", fogD: .0016, fogB: 0, cloud: .06, cloudC: "8a78d8", stars: 1, neb: 1, expo: 1.1, sat: 1.08, part: .7, partC: "a8c8ff", partV: [.05, .06, .03], partS: .7 },
];
const C = (h: string) => new THREE.Color("#" + h);
export interface Live { top: THREE.Color; mid: THREE.Color; hor: THREE.Color; low: THREE.Color; sun: THREE.Color; fog: THREE.Color; fogS: THREE.Color; cloudC: THREE.Color; partC: THREE.Color; dir: THREE.Vector3; n: Record<string, number>; pv: THREE.Vector3; a: number; b: number; f: number }
const cols = ["top", "mid", "hor", "low", "sun", "fog", "fogS", "cloudC", "partC"] as const, nums = ["sunI", "hemi", "fogD", "fogB", "cloud", "stars", "neb", "expo", "sat", "part", "partS"] as const;
const P = SKIES.map((s) => Object.fromEntries(cols.map((c) => [c, C(s[c])])) as Record<(typeof cols)[number], THREE.Color>);
export const makeLive = (): Live => ({ ...(Object.fromEntries(cols.map((c) => [c, new THREE.Color()])) as Record<(typeof cols)[number], THREE.Color>), dir: new THREE.Vector3(), n: {}, pv: new THREE.Vector3(), a: 0, b: 0, f: 0 });
/** which two worlds at this height, and how far between them (the change takes about 26 m) */
export function blendAt(y: number, bands: number[]): [number, number, number] { for (let b = bands.length - 1; b > 0; b--) if (y > bands[b] - 14) { const f = Math.min(1, (y - bands[b] + 14) / 26); return [b - 1, b, f * f * (3 - 2 * f)]; } return [0, 0, 0]; }
export function mixSky(o: Live, y: number, bands: number[]): Live {
  const [a, b, f] = blendAt(y, bands), A = SKIES[a], B = SKIES[b]; o.a = a; o.b = b; o.f = f;
  for (const c of cols) o[c].copy(P[a][c]).lerp(P[b][c], f); for (const k of nums) o.n[k] = A[k] + (B[k] - A[k]) * f;
  const el = THREE.MathUtils.degToRad(A.el + (B.el - A.el) * f), az = THREE.MathUtils.degToRad(A.az + (B.az - A.az) * f); o.dir.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); o.pv.set(...A.partV).lerp(new THREE.Vector3(...B.partV), f); return o;
}
export function skyDome(): THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> {
  const u: Record<string, THREE.IUniform> = {}; for (const k of ["top", "mid", "hor", "low", "sun", "cloudC"]) u[k] = { value: new THREE.Color() }; Object.assign(u, { dir: { value: new THREE.Vector3(0, 1, 0) }, uTime: { value: 0 }, cl: { value: .5 }, st: { value: 0 }, nb: { value: 0 }, env: { value: 0 } });
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: u, toneMapped: false,
    vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}",
    fragmentShader: /* glsl */ `varying vec3 d;uniform vec3 top,mid,hor,low,sun,cloudC,dir;uniform float uTime,cl,st,nb,env;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
    float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 c=y>0.?mix(mix(hor,mid,smoothstep(0.,.22,y)),top,smoothstep(.12,.75,y)):mix(hor,low,smoothstep(0.,-.28,y));
     float s=max(dot(v,dir),0.);c+=sun*(pow(s,6.)*.16+pow(s,60.)*.35)*(y>-.05?1.:.4);
     if(st>0.){vec3 q=v*170.;vec3 i=floor(q);float r=h3(i);float tw=.6+.4*sin(uTime*(1.+r*3.)+r*60.);float b=smoothstep(.994,1.,r)*smoothstep(.55,.1,length(fract(q)-.5));vec3 q2=v*70.;float r2=h3(floor(q2)+9.);b+=2.2*smoothstep(.9985,1.,r2)*smoothstep(.4,.0,length(fract(q2)-.5));c+=st*b*tw*mix(vec3(.7,.8,1.),vec3(1.,.85,.7),h3(i+3.))*2.2;}
     if(nb>0.&&st>.2){float an=atan(v.z,v.x);vec2 u=vec2(an*1.6,v.y*2.6);float a=fb(u*1.3+3.),b=fb(u*2.1-a*1.4+9.);if(an>2.44){vec2 w=vec2((an-6.28318)*1.6,u.y);float a2=fb(w*1.3+3.),b2=fb(w*2.1-a2*1.4+9.),k=smoothstep(2.44,3.14159,an);a=mix(a,a2,k);b=mix(b,b2,k);}float band=smoothstep(.75,.0,abs(v.y-.25-.35*sin(atan(v.z,v.x)+.6)));c+=nb*st*band*(vec3(.36,.12,.6)*pow(a,2.)*1.6+vec3(.1,.35,.75)*pow(b,3.)*2.2+vec3(.9,.45,.5)*pow(a*b,3.)*6.);}
     if(nb>0.&&st<.6&&y>.0){float x=atan(v.z,v.x);float w=fb(vec2(x*2.+uTime*.02,uTime*.03));if(x>2.44)w=mix(w,fb(vec2((x-6.28318)*2.+uTime*.02,uTime*.03)),smoothstep(2.44,3.14159,x));float cur=smoothstep(.09,.0,abs(y-.26-w*.35+.12))*smoothstep(.0,.1,y);float ray=.5+.5*n(vec2(x*40.,uTime*.4));c+=nb*(1.-st)*cur*ray*vec3(.15,.85,.55)*.5;}
     if(cl>.01&&y>.015){vec2 p=v.xz/(y+.12)*1.15+uTime*vec2(.006,.003);float q=fb(p*1.1+fb(p*.7)*.6);float k=smoothstep(.72-cl*.42,1.12-cl*.32,q+.1);float q2=fb((p+dir.xz*.12)*1.1+fb(p*.7)*.6);float lit=clamp(.62+(q-q2)*2.6,0.,1.25);c=mix(c,cloudC*mix(mid*.72,vec3(1.),lit)*1.02+sun*pow(s,10.)*.35,k*smoothstep(.015,.16,y)*.92);}
     float disc=smoothstep(.99945,.9997,dot(v,dir));c+=sun*disc*mix(26.,3.,env);gl_FragColor=vec4(max(c,0.),1.);}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}
export function applySky(o: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>, l: Live, t: number) { const u = o.material.uniforms; for (const k of ["top", "mid", "hor", "low", "sun", "cloudC"] as const) (u[k].value as THREE.Color).copy(l[k]); (u.dir.value as THREE.Vector3).copy(l.dir); u.uTime.value = t; u.cl.value = l.n.cloud; u.st.value = l.n.stars; u.nb.value = l.n.neb; }
