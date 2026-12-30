import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,textureCompress,simplify,weld,meshopt,resample,quantize} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const OUT='/home/user/pc-game-launcher-ultimate/web/public/hoehenrausch/';
const names=process.argv.slice(2);
for(const n of names){const anim=n==='anim';const d=await io.read(anim?'t1/anim.glb':`raw/${n}/${n}.glb`);const root=d.getRoot();
 if(anim){for(const m of root.listMeshes())m.dispose();for(const s of root.listSkins())s.dispose();for(const nd of root.listNodes())if(/Parachute|WeaponR/.test(nd.getName()))nd.dispose();
  for(const a of root.listAnimations())for(const c of a.listChannels()){const p=c.getTargetPath(),t=c.getTargetNode();if(!t||p==='scale'||p==='weights'||(p==='translation'&&t.getName()!=='Hips'))c.dispose()}
  await d.transform(prune({keepLeaves:true}),resample(),meshopt({encoder:MeshoptEncoder,level:'high'}));}
 else{
  for(const m of root.listMeshes())for(const p of m.listPrimitives()){const mn=p.getMaterial()?.getName();
   if(mn==='Beard'){ // whole hair cards only: every n-th stays
     const ix=p.getIndices(),A=ix.getArray(),pc=p.getAttribute('POSITION').getCount();const par=new Uint32Array(pc).map((_,i)=>i);const f=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
     for(let i=0;i<A.length;i+=3){par[f(A[i])]=f(A[i+1]);par[f(A[i+1])]=f(A[i+2])}
     const o=[];const seen=new Map();for(let i=0;i<A.length;i+=3){const r=f(A[i]);if(!seen.has(r))seen.set(r,seen.size);if(seen.get(r)%4===0)o.push(A[i],A[i+1],A[i+2])}
     ix.setArray(new Uint32Array(o));}
  }
  await d.transform(dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:.5,error:.0009,lockBorder:true}),prune(),
   textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:86,slots:/baseColor/}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[512,512],quality:82,slots:/normal|rough|occl/}),
   meshopt({encoder:MeshoptEncoder,level:'medium'}));
 }
 await io.write(OUT+(anim?'anim':'p_'+n)+'.glb',d);let t=0;for(const m of root.listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;console.log(n,(fs.statSync(OUT+(anim?'anim':'p_'+n)+'.glb').size/1024|0)+'KB',t|0)}
