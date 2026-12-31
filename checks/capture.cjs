'use strict';
const S=require('../game/engine.js'),pilot=require('./traveler.cjs'),fs=require('node:fs'),path=require('node:path');
function examples(){
 const sharp=pilot.go(2191,0),guard=pilot.go(2191,1);
 const absent=S.fresh(2191);
 for(let c of sharp.keys){
   if(absent.mode==='dead')break;
   if(!S.step(absent,c==='B'?'.':c))throw Error('unexpected action');
 }
 return [{label:'锻刃 · 双曜归位',seed:2191,keys:sharp.keys},{label:'守势 · 双曜归位',seed:2191,keys:guard.keys},
   {label:'舍弃格挡 · 败局',seed:2191,keys:absent.history}];
}
if(require.main===module){
 const table=examples();
 for(const r of table)console.log(r.label,JSON.stringify(S.stats(S.replay('TS1-'+r.seed+'-'+r.keys))));
 if(process.argv.includes('--save'))fs.writeFileSync(path.join(__dirname,'../game/evidence.js'),'globalThis.TwinRoutes='+JSON.stringify(table)+';\n');
}
module.exports={examples};
