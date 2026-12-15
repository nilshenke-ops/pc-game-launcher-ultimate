import{t as n}from"./ui-CvsbpIGH.js";import{FREE_AI_NAME as l,FreeAiError as p,FREE_AI_NOTICE as u,freeAiConsent as A}from"./free-ai-CXT87ATj.js";import{readyProviders as h,askLocalChain as g,localAiSnapshot as w}from"./free-ai-local-BZZZQTPy.js";import"./react-ZdiUvtA2.js";import"./weather-9IhmWPMT.js";const i=(e,t={})=>({text:e,actions:[],sources:[],suggestions:[],mode:"device",...t});function E(e,t){return i(`${t?t+`

`:""}${n(u)}`,{actions:[{kind:"freeAiChoice",label:n("Ja, freie KI nutzen"),params:{question:e,ok:!0}},{kind:"freeAiChoice",label:n("Nein"),params:{question:e,ok:!1}}]})}async function v(e,t,o,d,f){const s=A(),a=h().length>0,c=w(),m=c.openrouter==="locked"||c.groq==="locked";if(!a&&s==="no")return m?i(`${o.text}

${n("Dein Schlüssel auf diesem Gerät ist gesperrt – unten in der KI-Verwaltung entsperren, dann antwortet OpenRouter bzw. Groq.")}`,{mode:o.mode}):o;if(!a&&s==="ask")return E(e,o.text);try{const r=await g(e,t,{onWait:d,onPartial:f});return i(r.text,{mode:"free",model:r.model||null,costUsd:0,sources:[r.provider==="pollinations"?l:r.label],research:void 0})}catch(r){return i(`${r instanceof p?r.message:n("Die freie KI hat nicht geantwortet.")}

${o.text}`,{failed:!1})}}export{v as freeAiAnswer,E as freeAiOffer};
