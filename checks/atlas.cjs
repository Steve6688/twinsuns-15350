'use strict';
// Geometry sweep deliberately isolates layers. Successful campaign runs never skip a layer.
const S=require('../game/engine.js'),A=require('node:assert/strict'),{go}=require('./traveler.cjs');
function inspect(n=2000){
 let maps=0,lo=Infinity,hi=0,bosses=0,distribution={};
 for(let i=0;i<n;i++){
   const g=S.fresh(i);
   for(let l=1;l<=5;l++){
     if(l>1){g.mode='blessing';A.ok(S.step(g,'1'));}
     const d=S.field(g,g.enter);
     A.equal(g.level,l);A.equal(g.rooms.length,6);
     const count=g.floor.reduce((a,b)=>a+b,0);
     A.equal(d.filter(v=>v>=0).length,count,'Disconnected seed '+i+' depth '+l);
     A.ok(g.floor.every((v,p)=>!v||S.px(p)>0&&S.py(p)>0&&S.px(p)<S.W-1&&S.py(p)<S.H-1));
     let positions=[g.enter,g.exit,...g.objects.map(o=>o.p),...g.foes.map(e=>e.p)];
     A.equal(new Set(positions).size,positions.length);
     A.ok(positions.every(k=>d[k]>=0));
     for(let k of ['key','moon','vial'])A.equal(g.objects.filter(o=>o.k===k).length,1);
     const boss=g.foes.filter(e=>e.k==='warden');A.equal(boss.length,l===5?1:0);bosses+=boss.length;
     A.equal(g.hasKey||g.hasMoon,false);
     lo=Math.min(lo,count);hi=Math.max(hi,count);maps++;
     for(let e of g.foes)distribution[e.k]=(distribution[e.k]||0)+1;
   }
 }
 return {maps,lo,hi,bosses,distribution};
}
function journeys(n=32){
 let rows=['seed,policy,result,level,turn,eliminated,hp,sun,moon,guard,blocked,spent,phase2'];
 const answer={count:0,won:0,lost:0};
 for(let i=0;i<n;i++)for(let style of [0,1]){
  const y=go(2180+i,style);
  const replay=S.replay('TS1-'+y.seed+'-'+y.keys),z=S.stats(replay);
  A.ok(['won','dead'].includes(z.mode));A.ok(z.mode!=='won'||z.suns===5&&z.moons===5&&z.phase2);
  for(const [k,v] of Object.entries(z))A.equal(v,y[k]);
  answer.count++;z.mode==='won'?answer.won++:answer.lost++;
  rows.push([z.seed,style?'ward':'blade',z.mode,z.level,z.turn,z.kills,z.hp,z.suns,z.moons,z.guards,z.blocks,z.spent,Number(z.phase2)].join(','));
 }
 return {...answer,csv:rows.join('\n')+'\n'};
}
if(require.main===module){
 console.log('GEOMETRY',JSON.stringify(inspect()));
 const {csv,...stats}=journeys();
 if(process.argv.includes('--save'))require('node:fs').writeFileSync(require('node:path').join(__dirname,'campaigns.csv'),csv);
 console.log('CAMPAIGNS',JSON.stringify(stats));
}
module.exports={inspect,journeys};
