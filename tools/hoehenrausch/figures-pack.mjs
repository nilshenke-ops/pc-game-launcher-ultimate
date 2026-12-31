import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';
import {mergeDocuments,unpartition,prune,dedup,textureCompress,simplifyPrimitive,weld,meshopt,resample,quantize} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const OUT='/home/user/pc-game-launcher-ultimate/web/public/hoehenrausch/';
const names=process.argv.slice(2);
for(const n of names){const anim=n==='anim';const d=await io.read(anim?'t1/anim.glb':`bare/${n}/${n}.glb`);const root=d.getRoot();
 if(anim){for(const m of root.listMeshes())m.dispose();for(const s of root.listSkins())s.dispose();for(const nd of root.listNodes())if(/Parachute|WeaponR/.test(nd.getName()))nd.dispose();
  for(const a of root.listAnimations())for(const c of a.listChannels()){const p=c.getTargetPath(),t=c.getTargetNode();if(!t||p==='scale'||p==='weights'||(p==='translation'&&t.getName()!=='Hips'))c.dispose()}
  await d.transform(prune({keepLeaves:true}),resample(),meshopt({encoder:MeshoptEncoder,level:'high'}));}
 else{ // body and clothes from the version without extras (nothing cut away), extras from the full one
  const X=/sunglass|headphone|goggle|glove|scarf|watch|backpack/i,skin=root.listSkins()[0],scene=root.listScenes()[0];const e=await io.read(`raw/${n}/${n}.glb`);mergeDocuments(d,e);const skins=root.listSkins(),B=skins[1];
  const joints=Object.fromEntries(skin.listJoints().map((j,i)=>[j.getName(),i])),bj=B.listJoints();if(bj.length!==skin.listJoints().length||bj.some((j,i)=>joints[j.getName()]!==i))throw new Error('skeletons differ '+n);
  for(const nd of root.listNodes()){if(nd.getSkin()!==B)continue;const m=nd.getMesh();for(const p of m.listPrimitives())if(!X.test(p.getMaterial()?.getName()??''))m.removePrimitive(p);nd.setSkin(skin);if(m.listPrimitives().length)scene.addChild(nd);else nd.dispose()}
  for(const sc of root.listScenes().slice(1))sc.dispose();for(const j of bj)j.dispose();B.dispose();await d.transform(unpartition());
  for(const m of root.listMeshes())for(const p of m.listPrimitives()){const mn=p.getMaterial()?.getName();
   if(mn==='Beard'){ // whole hair cards only: every n-th stays
     const ix=p.getIndices(),A=ix.getArray(),pc=p.getAttribute('POSITION').getCount();const par=new Uint32Array(pc).map((_,i)=>i);const f=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
     for(let i=0;i<A.length;i+=3){par[f(A[i])]=f(A[i+1]);par[f(A[i+1])]=f(A[i+2])}
     const o=[];const seen=new Map();for(let i=0;i<A.length;i+=3){const r=f(A[i]);if(!seen.has(r))seen.set(r,seen.size);if(seen.get(r)%10===0)o.push(A[i],A[i+1],A[i+2])}
     ix.setArray(new Uint32Array(o));}
  }
  // the face keeps every triangle, clothes are simplified; mouth shapes for speech are not needed
  const HEAD=/^(Skin|Skin details|Eyes|Eyebrows|Eyelashes|Hair|Short hair|Beard|Mouth)$/;for(const m of root.listMeshes()){const x=m.getExtras(),t=x.targetNames??[],keep=t.map(n=>!n.startsWith('viseme'));for(const p of m.listPrimitives())p.listTargets().forEach((g,i)=>{if(!keep[i])p.removeTarget(g)});m.setExtras({...x,targetNames:t.filter((_,i)=>keep[i])});m.setWeights(m.getWeights().filter((_,i)=>keep[i]).map(()=>0))}
  await d.transform(dedup({propertyTypes:['Accessor','Texture']}),weld());for(const m of root.listMeshes())for(const p of m.listPrimitives())if(!HEAD.test(p.getMaterial()?.getName()??''))simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:p.getMaterial()?.getName()==='Teeth'?.8:.5,error:p.getMaterial()?.getName()==='Teeth'?.0002:.0009,lockBorder:true});
  const big=new Set();for(const m of root.listMaterials())if(/^(Skin|Hair)$/.test(m.getName()))big.add(m.getBaseColorTexture());for(const t of big)if(t){const hair=t.getName().includes('hair')||(await sharp(Buffer.from(t.getImage())).metadata()).channels===4;t.setImage(new Uint8Array(await sharp(Buffer.from(t.getImage())).resize(2048,2048,{fit:'inside',withoutEnlargement:true}).webp({quality:hair?80:88,alphaQuality:92}).toBuffer())).setMimeType('image/webp')}d.createExtension(EXTTextureWebP).setRequired(true);
  await d.transform(prune(),
   textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:88,slots:/baseColor/,formats:/png|jpeg/}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[512,512],quality:82,slots:/normal|rough|occl/}),
   meshopt({encoder:MeshoptEncoder,level:'medium'}));
 }
 await io.write(OUT+(anim?'anim':'p_'+n)+'.glb',d);let t=0;for(const m of root.listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;console.log(n,(fs.statSync(OUT+(anim?'anim':'p_'+n)+'.glb').size/1024|0)+'KB',t|0)}
