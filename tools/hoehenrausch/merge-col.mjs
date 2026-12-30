// node merge-col.mjs <model dir> <public/hoehenrausch>: one file with all collision shapes
import fs from "node:fs";const [,,S,O]=process.argv,o={};
for(const f of fs.readdirSync(S).filter(f=>f.endsWith(".col.json")))for(const[k,c]of Object.entries(JSON.parse(fs.readFileSync(S+"/"+f))))o[k]=c;
fs.writeFileSync(O+"/col.json",JSON.stringify(o));console.log(Object.keys(o).length,"shapes");
