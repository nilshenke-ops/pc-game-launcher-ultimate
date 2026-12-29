// Puts the picture together: world, factory, light, weather, camera.
import * as THREE from "three";
import type { Sim } from "../sim/sim";
import { FLOOD, SPRING_FLOOD, weatherNow } from "../sim/env";
import type { World } from "../world/load";
import { Factory } from "./factory";
import { Ambience } from "./ambience";
import { Prints } from "./prints";
import { Gauges } from "./gauges";
import { Flora } from "./flora";
import { regionWeights } from "../world/terrain";
import { SHAFTS } from "../world/solids";
import { ray } from "../player/space";
import { U } from "./gl";
import { Particles } from "./particles";
import { Post } from "./post";
import { Props } from "./props";
import { Sky } from "./sky";
import { caveTexture, groundMaterial, heightTexture, TerrainView, Wear } from "./terrain";
import { Water } from "./water";
export type Quality = 0 | 1 | 2 | 3;
export const FAR = [1300, 1800, 2400, 3000];
export class View {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(80, 1, 0.08, 6000); terrain: TerrainView; sky: Sky; water: Water; flora: Flora; factory: Factory; props: Props; fx: Particles; air: Ambience; prints: Prints; gauges!: Gauges; wear: Wear; post: Post; hand = new THREE.Scene(); handCam = new THREE.PerspectiveCamera(55, 1, 0.02, 10); fr = new THREE.Frustum(); time = 0; far: number; private noise: THREE.DataTexture; private htex: THREE.DataTexture; private ctex!: THREE.DataTexture; info = { calls: 0, tris: 0 }; private pv = new THREE.Matrix4(); showHand = true; private dir = new THREE.Vector3();
  constructor(readonly canvas: HTMLCanvasElement, world: World, readonly q: Quality, private scaleOpt = 1) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: false }); const r = this.r; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = q > 0; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false; r.autoClear = false;
    const n = new THREE.DataTexture(world.noise as Uint8Array<ArrayBuffer>, 256, 256); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.minFilter = THREE.LinearMipmapLinearFilter; n.magFilter = THREE.LinearFilter; n.generateMipmaps = true; n.needsUpdate = true; this.noise = n; U.uNoise.value = n; this.htex = heightTexture(world.geo.terrain); this.ctex = caveTexture(world.geo); this.wear = new Wear(world.geo);
    this.far = FAR[q]; const an = Math.min(r.capabilities.getMaxAnisotropy(), [1, 4, 8, 16][q]); this.terrain = new TerrainView(world.geo.terrain, groundMaterial(world, an, { high: q > 1 }), this.far * 1.6); const roof = groundMaterial(world, an, { high: q > 1, rockOnly: true }); roof.side = THREE.DoubleSide; this.props = new Props(world.geo, roof); this.sky = new Sky(r, this.scene, [0, 1536, 2048, 4096][q]); this.water = new Water(); this.flora = new Flora(world.geo, q, roof); this.scene.add(this.terrain.group, this.props.pools.group, this.props.caves, this.water.group, this.flora.group); this.factory = new Factory(this.scene); this.factory.fine = [0.6, 0.8, 1, 1.25][q]; this.factory.pools.shade = this.sky.sun.shadow.camera.right * 1.42 + 14; this.factory.ore = (n) => world.geo.sites.nodes[n]?.item; this.fx = new Particles(this.scene); this.factory.fume = (k, x, y, z, n) => this.fx.emit(k, x, y, z, 0, 1.6, 0, 0.22, n); this.fx.scale = [0.4, 0.7, 1, 1][q]; this.prints = new Prints(this.scene); this.air = new Ambience(world, this.fx, q); this.scene.add(this.air.group); this.post = new Post(r, q > 1 ? 4 : q ? 2 : 0); this.post.bloom = q > 0; this.post.ao = q > 1;
    const hl = new THREE.HemisphereLight(0xffffff, 0x8a7a66, 1.6), hd = new THREE.DirectionalLight(0xffffff, 1.8); hd.position.set(1, 2, 1.5); this.hand.add(hl, hd);
  }
  resize(w: number, h: number) { this.W = w; this.H = h; const pr = Math.min(window.devicePixelRatio || 1, [1, 1.25, 1.5, 2][this.q]) * this.scaleOpt; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.post.size(Math.max(2, Math.round(w * pr)), Math.max(2, Math.round(h * pr))); this.cam.aspect = this.handCam.aspect = w / Math.max(1, h); this.cam.updateProjectionMatrix(); this.handCam.updateProjectionMatrix(); }
  jump = true; private W = 2; private H = 2; get scale() { return this.scaleOpt; }
  setScale(s: number) { this.scaleOpt = s; this.resize(this.W, this.H); }
  private look = 0; private roofed = 0;
  /** which land the eye is in and whether there is a roof above it */
  private place(sim: Sim, p: THREE.Vector3, dt: number) {
    const w = regionWeights(p.x, p.z), m = this.sky.mood, k = this.jump ? 1 : Math.min(1, dt * 0.5), low = p.y < 70 ? 1 : 0; m.bank += (w[0] - m.bank) * k; m.rib += (w[1] * low - m.rib) * k; m.salt += (w[2] - m.salt) * k; m.krone += (w[6] - m.krone) * k;
    if (this.jump || (this.look -= dt) < 0) { this.look = 0.25; let n = 0; const t = sim.geo.sites.towers.findIndex((o, i) => { const s = SHAFTS[i], d = Math.hypot(o.x - p.x, o.z - p.z), y = p.y - o.y; return y > s.y0 && y < s.y1 && d < s.ra + ((s.rb - s.ra) * (y - s.y0)) / (s.y1 - s.y0); }); if (t >= 0) n = 4; else for (const [a, b] of [[0, 0], [1.6, 0.4], [-1.2, 1.3], [-0.5, -1.7]]) if (ray(sim, p.x + a, p.y, p.z + b, 0, 1, 0, 16)) n++; this.roofed = n > 2 ? 1 : 0; }
    const s = this.sky; s.inside += (this.roofed - s.inside) * (this.jump ? 1 : Math.min(1, dt * 2.5)); const noon = Math.max(0, Math.min(1, (0.24 - Math.abs(sim.day - 0.5)) * 9)); this.post.heat = m.salt * noon * (1 - Math.min(1, U.uWet.value + U.uDark.value * 2)) * (p.y > sim.tide.level ? 1 : 0);
  }
  /** alpha: share of the way to the next simulation step */
  render(sim: Sim, dt: number, alpha: number, paused = false) {
    this.time += dt; const c = this.cam; c.updateMatrixWorld(); const under = sim.waterAt(c.position.x, c.position.z) > c.position.y + 0.02;
    U.uTime.value = this.time % 3600; U.uSea.value = sim.tide.level; U.uFlood.value = sim.tide.spring || sim.tide.cycle % 5 === 0 ? SPRING_FLOOD * 0.6 : FLOOD; U.uCam.value.copy(c.position); { const m = U.uMark, l = sim.tide.level; m.value = this.jump && m.value < -15 ? l : Math.max(l, m.value - dt * 0.035); } U.uUnder.value = under ? 1 : 0; const w = weatherNow(sim.g); this.place(sim, c.position, dt); this.sky.update(sim.day, sim.sec, { ...w, wind: sim.wind }, c.position, dt, this.jump);
    this.fr.setFromProjectionMatrix(this.pv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); this.terrain.update(c.position.x, c.position.z, this.jump ? 1e9 : 5); this.water.update(sim, c.position.x, c.position.z, dt); c.getWorldDirection(this.dir); this.flora.update(c.position.x, c.position.z, this.dir, Math.cos(Math.min(1.5, Math.atan(Math.tan((c.fov * Math.PI) / 360) * Math.hypot(1, c.aspect)) + 0.2)), sim.g.prog.plants, sim.sec, this.jump, sim.cover); this.props.update(sim, c.position, dt, this.far, this.dir);
    this.jump = false; this.gauges ??= new Gauges(this.scene); this.gauges.update(sim, c, dt); this.prints.update(paused ? 0 : dt, sim.tide.level); this.air.update(sim, c.position, paused ? 0 : dt, w.id, this.sky); this.wear.update(dt, sim); this.fx.update(dt, sim.wind, sim.tide.level, U.uWet.value); const r = this.r; r.info.reset(); this.post.render(this.scene, c, this.showHand && this.hand.children.length > 2 ? () => { r.clearDepth(); r.render(this.hand, this.handCam); } : undefined); this.info.calls = r.info.render.calls; this.info.tris = r.info.render.triangles; void alpha; void paused;
  }
  dispose() { this.terrain.dispose(); this.sky.dispose(); this.water.dispose(); this.flora.dispose(); this.factory.dispose(); this.props.dispose(); this.fx.dispose(); this.air.dispose(); this.prints.dispose(); this.gauges?.dispose(); this.post.dispose(); this.noise.dispose(); this.htex.dispose(); this.ctex.dispose(); this.wear.dispose(); this.r.dispose(); this.r.forceContextLoss(); }
}
