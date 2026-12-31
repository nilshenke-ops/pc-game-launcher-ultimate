import fs from 'fs';import {execFileSync as X} from 'child_process';
const g=(c,p='solid')=>({pattern:p,color:c,color2:c});const W='#d9d9d9';
const acc=['sunglasses','headphones','goggles','sport_gloves','neck_scarf','watch'];
const base={detail:'medium',teeth:'teeth_base',tongue:false,rig:'game',restPose:'A',expression:'neutral',outfit:'none',carry:'backpack',facialHair:'none',tattoos:[]};
const F={
lena:{preset:'The Adventurer',p:{gender:0,age:.5,muscle:.62,weight:.45,height:.55,caucasian:1,african:0,asian:0,hair:'crop_taper',hairSides:'full',hairline:'natural',hairColor:'#2b1c14',top:'tank_top',bottom:'cargo_pants',shoes:'sneakers',eyes:'green'}},
jonas:{preset:'Athletic man',p:{gender:1,age:.5,muscle:.68,weight:.5,height:.6,caucasian:1,african:0,asian:0,hair:'crop_taper',hairSides:'taper',hairline:'natural',hairColor:'#5a3f2a',top:'uniform_shirt',bottom:'cargo_pants',shoes:'sneakers',facialHair:'stubble',eyes:'blue'}},
amara:{preset:'Athletic woman',p:{gender:0,age:.5,muscle:.65,weight:.45,height:.6,caucasian:0,african:1,asian:0,skin:'young_african_female',hair:'box_braids',top:'techwear_jacket',bottom:'techwear_pants',shoes:'sneakers',eyes:'darkbrown'}},
kenji:{preset:'Athletic man',p:{gender:1,age:.5,muscle:.6,weight:.45,height:.52,caucasian:0,african:0,asian:1,skin:'young_asian_male',hair:'crop_taper',hairSides:'skin',hairline:'natural',hairColor:'#1d1613',top:'fatigue_shirt',bottom:'fatigue_pants',shoes:'combat_boots',eyes:'darkbrown'}},
sofia:{preset:'Athletic woman',p:{gender:0,age:.52,muscle:.55,weight:.5,height:.5,caucasian:.7,african:.3,asian:0,skin:'young_caucasian_female2',hair:'crop_taper',hairSides:'full',hairline:'natural',hairColor:'#4b2a1a',top:'camp_shirt',bottom:'cargo_shorts',shoes:'combat_boots',eyes:'brown'}},
bjoern:{preset:'Athletic man',p:{gender:1,age:.64,muscle:.75,weight:.6,height:.6,caucasian:1,african:0,asian:0,skin:'middleage_caucasian_male',hair:'crop_taper',hairSides:'full',hairline:'natural',hairColor:'#573620',facialHair:'full_beard',top:'tank_top',jacket:'racing_jacket_long',bottom:'cargo_pants',shoes:'combat_boots',eyes:'grey'}},
tunde:{preset:'Athletic man',p:{gender:1,age:.5,muscle:.75,weight:.48,height:.58,caucasian:0,african:1,asian:0,skin:'young_african_male',hair:'crop_taper',hairColor:'#16100d',facialHair:'stubble',top:'singlet',bottom:'cargo_shorts',shoes:'sneakers',eyes:'blackbrown'}},
yuki:{preset:'Athletic woman',p:{gender:0,age:.5,muscle:.5,weight:.42,height:.52,caucasian:0,african:0,asian:1,skin:'young_asian_female',hair:'crop_taper',hairSides:'full',hairline:'natural',hairColor:'#241510',top:'tank_top',jacket:'racing_jacket_long',bottom:'cargo_pants',shoes:'sneakers',eyes:'darkbrown'}},
};
fs.mkdirSync('raw',{recursive:true});
for(const [n,c] of Object.entries(F)){if(process.argv[2]&&!process.argv.includes(n))continue; const p={...base,...c.p,name:n,accessories:process.env.BARE?[]:acc,...(process.env.BARE?{carry:'none'}:{}),garmentStyles:{}};
 for(const k of [p.top,p.jacket,p.bottom,'sneakers',...(process.env.BARE?[]:['neck_scarf','sport_gloves','backpack','headphones'])])if(k&&k!=='none')p.garmentStyles[k]=g(W,k==='baggy_jeans'?'denim':k.startsWith('techwear')?'techwear':'solid');
 for(let t=0;t<14;t++){ fs.writeFileSync(n+'.json',JSON.stringify({kind:'ara-character',version:1,preset:c.preset,params:p}));
 try{console.log(X('npx',['ara3d','export','--params',n+'.json','--no-animations','--out',(process.env.BARE?'bare/':'raw/')+n],{encoding:'utf8',stdio:'pipe'}).split('\n').slice(-3).join(' '));break}catch(e){const m=/garmentStyles\.(\w+)\.pattern: use one of (\w+)/.exec(e.stderr),m2=/garmentStyles\.(\w+)/.exec(e.stderr);if(m)p.garmentStyles[m[1]].pattern=m[2];else if(m2)delete p.garmentStyles[m2[1]];else{console.log(n,e.stderr);break}}}
}
