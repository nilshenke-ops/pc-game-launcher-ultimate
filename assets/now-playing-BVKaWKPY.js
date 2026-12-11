import{c as r,f as l}from"./ui-DxOHNW7w.js";import{r as p}from"./react-7r3or-Kq.js";/**
 * @license lucide-react v1.66.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h={name:"bell",size:24,node:[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]};h.node;const T=r(h);/**
 * @license lucide-react v1.66.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v={name:"eighth-notes",size:24,node:[["path",{d:"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19",key:"uy6ho8"}],["circle",{cx:"18",cy:"16",r:"3",key:"1hluhg"}],["circle",{cx:"6",cy:"19",r:"3",key:"1kj8tv"}]],aliases:["music"]};v.node;const z=r(v);/**
 * @license lucide-react v1.66.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x={name:"gamepad-2",size:24,node:[["line",{x1:"6",x2:"10",y1:"11",y2:"11",key:"1gktln"}],["line",{x1:"8",x2:"8",y1:"9",y2:"13",key:"qnk9ow"}],["line",{x1:"15",x2:"15.01",y1:"12",y2:"12",key:"krot7o"}],["line",{x1:"18",x2:"18.01",y1:"10",y2:"10",key:"1lcuu1"}],["path",{d:"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z",key:"mfqc10"}]]};x.node;const N=r(x);/**
 * @license lucide-react v1.66.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M={name:"timer",size:24,node:[["line",{x1:"10",x2:"14",y1:"2",y2:"2",key:"14vaq8"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11",key:"17fdiu"}],["circle",{cx:"12",cy:"14",r:"8",key:"1e1u0o"}]]};M.node;const B=r(M),S=/wallpaper ?engine|lively wallpaper|rainmeter|wallpaper ?alive|nexus wallpaper/i,k=t=>!!t&&S.test(t);function G(t){const e=t??[];return e.find(n=>!k(n.name))??e[0]??null}const q=t=>(t??[]).filter(e=>!k(e.name));function $(t,e=Date.now()){if(!t||!t.durationMs||t.durationMs<=0)return null;const n=Math.min(t.durationMs,Math.max(0,(t.positionMs??0)+(t.playing&&t.at?e-t.at:0)));return{ms:n,total:t.durationMs,ratio:n/t.durationMs}}function K(t){const e=Math.floor(Math.max(0,t)/1e3),n=Math.floor(e/3600),y=Math.floor(e%3600/60),d=e%60;return n>0?`${n}:${String(y).padStart(2,"0")}:${String(d).padStart(2,"0")}`:`${y}:${String(d).padStart(2,"0")}`}function L(t){return!t||!t.title?"":t.artist?`${t.artist} – ${t.title}`:t.title}function j(t){return!t||!t.title?"":[t.artist,t.app].filter(Boolean).join(" · ")}let i=null,o=0,a;const f=new Set,c=()=>f.forEach(t=>t()),m=(t,e)=>JSON.stringify(t)===JSON.stringify(e);let s="",u=null;async function w(){var t;if(document.visibilityState!=="hidden"){if(l.status.phase!=="online"||l.status.auth!=="ok"){i&&(i=null,c());return}try{const e=await l.call("media.now",s?{have:s}:{});if(e&&e.supported!==!1&&e.active){e.coverKey!==s?(s=e.coverKey??"",u=e.cover??null):e.cover&&(u=e.cover);const n={...e,cover:u,at:Date.now()};(!m({...i,at:0,positionMs:0},{...n,at:0,positionMs:0})||Math.abs((i?((t=$(i))==null?void 0:t.ms)??0:0)-(e.positionMs??0))>2500)&&(i=n,c())}else{const n=e&&e.supported!==!1?e:null;m(i,n)||(i=n,c())}}catch{}}}function b(){return i!=null&&i.playing?3e3:i!=null&&i.active?6e3:1e4}function g(){a=window.setTimeout(()=>{w().finally(()=>{a!==void 0&&g()})},b())}function _(){a===void 0&&(w(),g())}function E(){a!==void 0&&(clearTimeout(a),a=void 0)}function C(){return p.useEffect(()=>(o++,_(),()=>{o--,o<=0&&(o=0,E())}),[]),p.useSyncExternalStore(t=>(f.add(t),()=>{f.delete(t)}),()=>i)}export{T as B,z as E,N as G,B as T,j as a,$ as b,G as m,L as n,q as p,K as s,C as u};
