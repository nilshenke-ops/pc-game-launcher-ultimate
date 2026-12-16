import{c as t,j as e,t as a,B as u}from"./ui-Bi4rXJNQ.js";import{F as o}from"./face-slightly-smiling-BDNB1vSo.js";import{f as v}from"./brand-logo-wri_J5EW.js";/**
 * @license lucide-react v1.66.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m={name:"face-angry",size:24,node:[["path",{d:"M15 12v-1.584",key:"1md67h"}],["path",{d:"M17 10a5 5 0 00-3 1",key:"1dqs4m"}],["path",{d:"M7 10a5 5 0 013 1",key:"1okmnq"}],["path",{d:"M9 12v-1.584",key:"cfo04w"}],["path",{d:"M9 17a5 5 0 016.001 0",key:"ipdrmp"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]],aliases:["angry"]};m.node;const M=t(m);/**
 * @license lucide-react v1.66.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h={name:"face-neutral",size:24,node:[["path",{d:"M15 10V9",key:"4dkmfx"}],["path",{d:"M8 16h8",key:"10ke2u"}],["path",{d:"M9 10V9",key:"1lazqi"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]],aliases:["meh"]};h.node;const N=t(h);/**
 * @license lucide-react v1.66.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y={name:"face-slightly-frowning",size:24,node:[["path",{d:"M15 10V9",key:"4dkmfx"}],["path",{d:"M9 10V9",key:"1lazqi"}],["path",{d:"M9 16a5 5 0 016 0",key:"34mdxb"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]],aliases:["frown"]};y.node;const z=t(y),F=[o,N,z,M],d=["#34d399","#fbbf24","#fb923c","#f43f5e"];function _({title:p,text:k,labels:c,index:i,onIndex:n,onPlay:f,extra:g,art:r}){const x=F[i]??o,j=d[i]??d[0];return e.jsxs("div",{className:"di-wrap",children:[r&&e.jsx("div",{className:"di-art","aria-hidden":!0,children:r}),e.jsx("h2",{children:a(p)}),e.jsx("p",{className:"di-text",children:a(k)}),e.jsxs("div",{className:"di-card",style:{"--tone":j},children:[e.jsxs("div",{className:"di-level",children:[e.jsx("b",{children:a(c[i])}),e.jsx(x,{size:30})]}),e.jsx("input",{type:"range",min:0,max:c.length-1,step:1,value:i,onChange:s=>n(Number(s.target.value)),"aria-label":a("Schwierigkeit"),className:"di-slider"}),e.jsx("div",{className:"di-ticks",children:c.map((s,l)=>e.jsx("button",{type:"button",className:l===i?"on":"",onClick:()=>n(l),children:a(s)},s))}),e.jsx("small",{children:a("Passe die Schwierigkeit mit dem Regler an")})]}),g,e.jsx(u,{variant:"primary",size:"lg",icon:e.jsx(v,{size:18}),onClick:f,children:a("Spielen")})]})}export{_ as D};
