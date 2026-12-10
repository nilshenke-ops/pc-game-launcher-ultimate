import{t as n}from"./ui-DRa1LN5u.js";import{FREE_AI_NAME as m,FreeAiError as l,FREE_AI_NOTICE as p,freeAiConsent as u}from"./free-ai-DWOYzong.js";import{readyProviders as A,askLocalChain as h,localAiSnapshot as g}from"./free-ai-local-CQK1SzER.js";import"./react-7r3or-Kq.js";import"./weather-C5zEtonE.js";const i=(e,t={})=>({text:e,actions:[],sources:[],suggestions:[],mode:"device",...t});function w(e,t){return i(`${t?t+`

`:""}${n(p)}`,{actions:[{kind:"freeAiChoice",label:n("Ja, freie KI nutzen"),params:{question:e,ok:!0}},{kind:"freeAiChoice",label:n("Nein"),params:{question:e,ok:!1}}]})}async function C(e,t,o,d){const s=u(),a=A().length>0,c=g(),f=c.openrouter==="locked"||c.groq==="locked";if(!a&&s==="no")return f?i(`${o.text}

${n("Dein Schlüssel auf diesem Gerät ist gesperrt – unten in der KI-Verwaltung entsperren, dann antwortet OpenRouter bzw. Groq.")}`,{mode:o.mode}):o;if(!a&&s==="ask")return w(e,o.text);try{const r=await h(e,t,{onWait:d});return i(r.text,{mode:"free",model:r.model||null,costUsd:0,sources:[r.provider==="pollinations"?m:r.label],research:void 0})}catch(r){return i(`${r instanceof l?r.message:n("Die freie KI hat nicht geantwortet.")}

${o.text}`,{failed:!1})}}export{C as freeAiAnswer,w as freeAiOffer};
