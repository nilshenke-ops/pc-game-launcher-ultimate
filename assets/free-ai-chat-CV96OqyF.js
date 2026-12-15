import{t as n}from"./ui-BFMwTlHd.js";import{FREE_AI_NAME as p,FreeAiError as l,FREE_AI_NOTICE as u,freeAiConsent as A}from"./free-ai-BmXVrYQL.js";import{readyProviders as h,askLocalChain as g,localAiSnapshot as w}from"./free-ai-local-KGGxxmFY.js";import"./react-ZdiUvtA2.js";import"./sports-jRsmzNKO.js";import"./weather-BO_IBA0b.js";const i=(e,t={})=>({text:e,actions:[],sources:[],suggestions:[],mode:"device",...t});function E(e,t){return i(`${t?t+`

`:""}${n(u)}`,{actions:[{kind:"freeAiChoice",label:n("Ja, freie KI nutzen"),params:{question:e,ok:!0}},{kind:"freeAiChoice",label:n("Nein"),params:{question:e,ok:!1}}]})}async function _(e,t,o,d,m){const s=A(),a=h().length>0,c=w(),f=c.openrouter==="locked"||c.groq==="locked";if(!a&&s==="no")return f?i(`${o.text}

${n("Dein Schlüssel auf diesem Gerät ist gesperrt – unten in der KI-Verwaltung entsperren, dann antwortet OpenRouter bzw. Groq.")}`,{mode:o.mode}):o;if(!a&&s==="ask")return E(e,o.text);try{const r=await g(e,t,{onWait:d,onPartial:m});return i(r.text,{mode:"free",model:r.model||null,costUsd:0,sources:[r.provider==="pollinations"?p:r.label],research:void 0})}catch(r){return i(`${r instanceof l?r.message:n("Die freie KI hat nicht geantwortet.")}

${o.text}`,{failed:!1})}}export{_ as freeAiAnswer,E as freeAiOffer};
