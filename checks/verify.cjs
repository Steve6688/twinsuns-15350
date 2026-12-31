'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..');
function read(p){return fs.readFileSync(path.join(dir,p),'utf8');}
function all(d=dir){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{
 const f=path.join(d,e.name);return e.isDirectory()?all(f):[path.relative(dir,f).split(path.sep).join('/')];
});}
function sha(p){return crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,p))).digest('hex');}
if(process.argv.includes('--audit')){
 const list=[...read('process.md').matchAll(/^([0-9a-f]{64})  (.+)$/gm)];
 const files=all().filter(f=>f!=='process.md'&&!f.startsWith('.git/')).sort();
 assert.ok(list.length>8);assert.deepEqual(list.map(m=>m[2]).sort(),files,'Package file set');
 for(let [,digest,f] of list){assert.equal(sha(f),digest,f);console.log('OK',f);}
 console.log('FILES '+list.length+'/'+files.length);process.exit(0);
}
let tests=[];
function check(id,name,fn){tests.push({id,name,fn});}
function finish(count){
 let failures=0;
 for(const t of tests){
   try{t.fn();console.log('OK',t.id,t.name);}
   catch(e){console.error('FAIL',t.id,t.name,e.stack);failures++;}
 }
 if(failures){console.error('FAILED',failures,'of',tests.length);process.exitCode=1;return;}
 assert.equal(tests.length,count);
 console.log('PASS '+tests.length+'/'+tests.length);
 if(process.argv.includes('--matrix')){
  const rows=read('rubric.md').split(/\r?\n/).filter(r=>/^\|[A-Z]\d+\|/.test(r)).map(r=>r.split('|').slice(1,-1));
  const brief=read('brief.md').split(/\r?\n/).filter(r=>/^## [A-Z]\d+ /.test(r));
  let points=0;
  assert.equal(rows.length,brief.length);assert.equal(rows.length,8);
  assert.equal(new Set(rows.map(r=>r[0])).size,8);
  assert.deepEqual([...new Set(tests.map(t=>t.id))].sort(),rows.map(r=>r[0]).sort());
  for(let [id,weight,actions,condition] of rows){
    const req=brief.find(r=>r.startsWith('## '+id+' '));
    assert.ok(req&&+weight>0&&actions.length>3&&condition.length>3);points+=+weight;
    console.log(req.slice(3),weight+'分\n  '+actions+' → '+condition);
    console.log('  '+tests.filter(t=>t.id===id).map(t=>t.name).join(' / '));
  }
  assert.equal(points,100);console.log('MAPPED 8/8   CHECKS '+tests.length+'   MAX '+points);
 }
}
const S=require('../game/engine.js'),{examples}=require('./capture.cjs'),{inspect,journeys}=require('./atlas.cjs');
require('../game/evidence.js');
const P=S.at;
function arena(){
 const g=S.fresh();
 g.objects=[];g.foes=[];g.floor=g.floor.map((_,p)=>Number(S.px(p)>0&&S.px(p)<S.W-1&&S.py(p)>0&&S.py(p)<S.H-1));
 g.hero.p=P(9,9);g.exit=P(24,4);S.survey(g);return g;
}
function enemy(g,k,x,y,hp){
 const e={k,p:P(x,y),id:g.foes.length+1,hp,max:hp,aim:[],stun:0,aggro:0};g.foes.push(e);return e;
}
function wait(g,n){for(let j=0;j<n;j++)assert.ok(S.step(g,'.'));}
function atKey(index,style=0){return S.replay('TS1-2191-'+TwinRoutes[style].keys.slice(0,index));}
check('T1','isolated Canvas starter agrees with sample 2191',()=>{
 let doc=read('starter/index.html');assert.match(doc,/<canvas/);assert.doesNotMatch(doc,/src=|fetch\(|engine\.js/);
 const g=S.fresh(),raw=[...doc.matchAll(/'([01]{29})'/g)].map(m=>m[1]).join('');
 assert.equal(raw,g.floor.join(''));assert.deepEqual([g.enter,g.exit,g.objects[0].p,g.objects[1].p],[178,370,166,421]);
});
check('T1','local scripts and keyboard, touch, input viewer',()=>{
 const doc=read('game/index.html'),code=read('game/ui.js');
 for(let m of doc.matchAll(/(?:src|href)="([^"]+)"/g)){assert.match(m[1],/^[\w.-]+$/);assert.ok(read('game/'+m[1]).length);}
 for(let k of 'ULDRFQBC.')assert.ok(doc.includes('data-act="'+k+'"'));
 for(let k of ['pointermove','keydown','TS1','S.replay','S.encode'])assert.ok(code.includes(k));
 assert.doesNotMatch(code,/fetch\(|WebSocket\(|XMLHttpRequest|eval\(/);
});
check('T2','10,000 floors for seeds 0..1999 / connectivity & occupancy',()=>{
 const m=inspect();assert.deepEqual([m.maps,m.lo,m.hi,m.bosses],[10000,179,296,2000]);
 assert.deepEqual(m.distribution,{mite:43831,seer:22000,pike:12000,warden:2000});
});
check('T2','repeatable generation and no walking through the border',()=>{
 assert.deepEqual(S.fresh(7360),S.fresh(7360));assert.notDeepEqual(S.fresh().floor,S.fresh(2192).floor);
 let g=arena();g.hero.p=P(1,1);const before=JSON.stringify(g);for(let k of ['U','L','?','Q'])assert.equal(S.step(g,k),false);
 assert.equal(before,JSON.stringify(g));assert.ok(S.step(g,'R'));assert.equal(g.turn,1);
});
check('T2','ray occlusion, old exploration and lamp range',()=>{
 const g=arena(),p=P(15,9);assert.ok(g.sight[p]);g.hero.oil=0;S.survey(g);
 assert.ok(!g.sight[p]&&g.seen[p]);assert.ok(g.sight[P(12,9)]);
 g.floor[P(10,9)]=0;assert.ok(!S.ray(g,g.hero.p,P(11,9)));
 g.floor[P(9,10)]=0;assert.ok(!S.ray(g,g.hero.p,P(10,10)));
});
check('T3','bump attack holds position, killing blow and rewards',()=>{
 const g=arena();const e=enemy(g,'mite',10,9,6);g.hero.oil=5;
 S.step(g,'R');assert.equal(g.hero.p,P(9,9));assert.equal(e.hp,3);assert.equal(g.hero.hp,20);
 S.step(g,'R');assert.equal(g.kills,1);assert.equal(g.gold,8);assert.equal(g.hero.oil,6);
});
check('T3','seer lock dodged, pike line ends at wall',()=>{
 let g=arena(),e=enemy(g,'seer',11,9,6);wait(g,1);assert.deepEqual(e.aim,[P(9,9)]);
 S.step(g,'D');assert.equal(g.hero.hp,22);assert.deepEqual(e.aim,[]);
 g=arena();e=enemy(g,'pike',7,9,9);g.floor[P(11,9)]=0;wait(g,1);
 assert.deepEqual(e.aim,[P(8,9),P(9,9),P(10,9)]);wait(g,1);assert.equal(g.hero.hp,17);
});
check('T3','one shield absorbs two attackers, reuse on the fifth subsequent turn',()=>{
 const g=arena();enemy(g,'seer',8,9,9);enemy(g,'pike',10,9,9);wait(g,1);
 S.step(g,'B');assert.equal(g.blocks,2);assert.equal(g.hero.hp,22);assert.equal(g.hero.cool,4);
 assert.ok(!S.step(g,'B'));assert.equal(g.turn,2);g.foes=[];wait(g,4);assert.ok(S.step(g,'B'));
});
check('T4','one-use spikes and sixth-turn pulse through shield',()=>{
 const g=arena();g.objects=[{p:P(10,9),k:'spike'},{p:P(9,9),k:'rune'}];
 S.step(g,'R');assert.equal(g.hero.hp,19);S.step(g,'L');S.step(g,'R');S.step(g,'L');wait(g,1);
 assert.equal(g.hero.hp,19);S.step(g,'B');assert.equal(g.hero.hp,15);assert.equal(g.objects.length,1);
 wait(g,6);assert.equal(g.hero.hp,11);
});
check('T4','light consumes oil, darkness persists, corrosion starts at 105',()=>{
 const g=arena();g.hero.oil=1;wait(g,7);assert.equal(g.hero.oil,1);wait(g,1);assert.equal(g.hero.oil,0);
 assert.ok(!S.step(g,'F'));wait(g,96);assert.equal(g.hero.hp,22);wait(g,1);assert.equal(g.hero.hp,20);
});
check('T4','flash interrupts pending attacks, two skipped phases, potion clamps',()=>{
 const g=arena(),e=enemy(g,'seer',11,9,10);wait(g,1);S.step(g,'F');
 assert.deepEqual([e.hp,e.stun,g.hero.oil],[5,1,6]);assert.equal(e.aim.length,0);
 wait(g,1);assert.equal(e.stun,0);assert.equal(e.aim.length,0);wait(g,1);assert.equal(e.aim.length,1);
 g.foes=[];g.hero.hp=20;assert.ok(S.step(g,'Q'));assert.equal(g.hero.hp,22);assert.equal(g.hero.dose,1);
});
check('T5','camp supplies cost 32 coins once per floor',()=>{
 const g=arena();g.gold=31;assert.ok(!S.step(g,'C'));assert.equal(g.turn,0);
 g.gold=64;g.hero.oil=1;assert.ok(S.step(g,'C'));assert.deepEqual([g.gold,g.spent,g.hero.dose,g.hero.oil],[32,32,3,6]);
 assert.ok(!S.step(g,'C'));assert.equal(g.turn,1);
});
check('T5','sun alone cannot open the stair, moon enables it',()=>{
 const g=arena();g.objects=[{p:P(10,9),k:'key'},{p:P(11,9),k:'moon'}];g.exit=P(10,10);
 S.step(g,'R');S.step(g,'D');assert.equal(g.mode,'play');assert.ok(!S.unlocked(g));
 S.step(g,'U');S.step(g,'R');S.step(g,'D');S.step(g,'L');assert.ok(S.unlocked(g));
 assert.deepEqual([g.keys,g.moons,g.mode],[1,1,'blessing']);
});
check('T5','four relic outcomes; transition does not spend a turn',()=>{
 for(let k of '1234'){
  let g=atKey(63);assert.equal(g.mode,'blessing');assert.ok(!S.step(g,'F'));assert.ok(S.step(g,k));
  assert.deepEqual([g.turn,g.local,g.level,g.exchange,g.hasKey,g.hasMoon],[63,0,2,false,false,false]);
  const h=g.hero;
  assert.ok(k==='1'?h.power===4:k==='2'?h.max===27:k==='3'?h.reach===4&&h.cap===15:h.period===4);
 }
});
check('T6','warden stays locked; second form clears stun and paints a cross',()=>{
 const g=arena();g.level=5;g.hasKey=g.hasMoon=true;const e=enemy(g,'warden',11,9,23);e.max=36;
 assert.equal(S.unlocked(g),false);S.step(g,'F');assert.equal(e.hp,18);assert.ok(g.phase2);assert.equal(e.stun,0);
 assert.deepEqual([...e.aim].sort((a,b)=>a-b),[P(9,8),P(8,9),P(9,9),P(10,9),P(9,10)]);
 wait(g,1);assert.equal(g.hero.hp,14);
});
check('T6','seed 2191 boss phase transition, boss death and final ascent',()=>{
 assert.equal(atKey(341).phase2,false);let g=atKey(342);assert.ok(g.phase2);assert.equal(g.turn,338);
 assert.equal(g.foes.find(e=>e.k==='warden').hp,13);assert.equal(S.unlocked(g),false);
 assert.equal(S.unlocked(atKey(347)),true);assert.equal(atKey(350).mode,'won');
});
check('T7','victory and defeat freeze the expedition, clean restart',()=>{
 for(let r of TwinRoutes){
  let g=S.replay('TS1-'+r.seed+'-'+r.keys),before=JSON.stringify(g);
  for(let c of 'ULQBC.1')assert.equal(S.step(g,c),false);
  assert.equal(JSON.stringify(g),before);assert.equal(S.fresh(g.seed).turn,0);
 }
});
check('T7','malformed or impossible challenge codes rejected; round trip retained',()=>{
 for(let code of ['TS1-2191-1','TS1-2191-BB','TS1-1000000-R','TS1-00-Q','TS1-2191-?','TS1-1-'+'.'.repeat(2401),'TS1-0-R\n'])assert.throws(()=>S.replay(code));
 let g=atKey(73);assert.equal(g.blocks,2);assert.deepEqual(S.replay(S.encode(g)),g);
});
check('T8','exact action arrays regenerated without result injection',()=>{
 assert.deepEqual(examples(),TwinRoutes);
 for(const r of TwinRoutes){assert.deepEqual(Object.keys(r),['label','seed','keys']);assert.match(r.keys,/^[ULDRFQBC.1234]+$/);}
});
for(const [i,answer] of [[0,['won',346,16,31,199,5,7,10]],[1,['won',348,18,32,223,11,14,10]],[2,['dead',291,0,26,96,0,0,8]]]){
 check('T8','route '+(i+1)+' / '+answer[0]+' / turn '+answer[1],()=>{
   const g=atKey(TwinRoutes[i].keys.length,i);
   assert.deepEqual([g.mode,g.turn,g.hero.hp,g.kills,g.gold,g.guards,g.blocks,g.keys+g.moons],answer);
   if(i===2){assert.equal(g.cause,'铁甲虫');assert.ok(TwinRoutes[0].keys.replaceAll('B','.').startsWith(g.history));}
 });
}
check('T8','64 new campaigns / two policies / CSV comparison',()=>{
 const b=journeys();
 assert.deepEqual([b.count,b.won,b.lost],[64,15,49]);assert.equal(b.csv,read('checks/campaigns.csv'));
});
finish(23);
