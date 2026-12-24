import{t as n}from"./ui-B-VwbNCv.js";import{FREE_AI_NAME as p,FreeAiError as l,FREE_AI_NOTICE as u,freeAiConsent as A}from"./free-ai-CXE4sjgq.js";import{y as h,z as g,B as w}from"./free-ai-local-CuJdpnu5.js";import"./react-DVtqD_F8.js";import"./sports-jRsmzNKO.js";import"./weather-BmwFAcEc.js";const s=(e,t={})=>({text:e,actions:[],sources:[],suggestions:[],mode:"device",...t});function E(e,t){return s(`${t?t+`

`:""}${n(u)}`,{actions:[{kind:"freeAiChoice",label:n("Ja, freie KI nutzen"),params:{question:e,ok:!0}},{kind:"freeAiChoice",label:n("Nein"),params:{question:e,ok:!1}}]})}async function y(e,t,o,d,m){const i=A(),a=h().length>0,c=w(),f=c.openrouter==="locked"||c.groq==="locked";if(!a&&i==="no")return f?s(`${o.text}

${n("Dein Schlüssel auf diesem Gerät ist gesperrt – unten in der KI-Verwaltung entsperren, dann antwortet OpenRouter bzw. Groq.")}`,{mode:o.mode}):o;if(!a&&i==="ask")return E(e,o.text);try{const r=await g(e,t,{onWait:d,onPartial:m});return s(r.text,{mode:"free",model:r.model||null,costUsd:0,sources:[r.provider==="pollinations"?p:r.label],research:void 0})}catch(r){return s(`${r instanceof l?r.message:n("Die freie KI hat nicht geantwortet.")}

${o.text}`,{failed:!1})}}export{y as freeAiAnswer,E as freeAiOffer};
