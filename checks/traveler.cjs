'use strict';
// A white-box test pilot. It can see the whole floor but changes it only via the public step function.
const S=require('../game/engine.js');
function choose(g,style=0){
 if(g.mode==='blessing'){
   if(g.hero.hp<8&&!g.hero.dose)return '2';
   return (style?'4131':'1131')[g.level-1];
 }
 const h=g.hero,boss=g.foes.find(f=>f.k==='warden');
 const danger=new Set(g.foes.flatMap(e=>e.aim)),unsafe=new Set(g.objects.filter(o=>o.k==='spike'||o.k==='rune'&&g.local%6===5).map(o=>o.p));
 const here=S.field(g,h.p);
 const seals=g.objects.filter(o=>o.k==='key'||o.k==='moon').sort((a,b)=>here[a.p]-here[b.p]);
 let target=seals.length?seals[0].p:boss?boss.p:g.exit;
 const to=S.field(g,target);
 const fuel=g.objects.filter(o=>o.k==='oil'&&h.oil<=7&&here[o.p]+to[o.p]<=here[target]+5||
   o.k==='vial'&&here[o.p]+to[o.p]<=here[target]+3).sort((a,b)=>here[a.p]-here[b.p])[0];
 if(fuel)target=fuel.p;
 const adjacent=g.foes.filter(f=>S.md(f.p,h.p)===1),inRange=g.foes.filter(f=>S.dist(h.p,f.p)<=h.reach**2&&S.ray(g,h.p,f.p));
 const blast=h.oil>=4&&inRange.length;
 const lethal=S.dirs.find(k=>adjacent.some(e=>e.p===h.p+S.steps[k]&&e.hp<=h.power&&e.aim.includes(h.p)));
 if(lethal)return lethal;
 if(unsafe.has(h.p)&&g.local%6===5){
  const open=S.dirs.filter(k=>{const p=h.p+S.steps[k];return g.floor[p]&&!unsafe.has(p)&&!danger.has(p)&&!g.foes.some(e=>e.p===p)});
  if(open.length)return open.sort((a,b)=>to[h.p+S.steps[a]]-to[h.p+S.steps[b]])[0];
 }
 if(danger.has(h.p)){
  if(style&&!h.cool&&g.foes.some(e=>e.aim.includes(h.p)&&e.k!=='seer'))return 'B';
  if(blast&&inRange.some(e=>e.aim.includes(h.p)))return 'F';
  const onward=S.walk(g,h.p,target,unsafe)||S.walk(g,h.p,target);
  if(onward&&!danger.has(h.p+S.steps[onward[0]])&&!g.foes.some(e=>e.p===h.p+S.steps[onward[0]]))return onward[0];
  const escape=S.dirs.filter(k=>{const x=h.p+S.steps[k];return g.floor[x]&&!danger.has(x)&&!g.foes.some(e=>e.p===x)});
  const cost=S.field(g,target);
  escape.sort((a,b)=>{
   const loss=k=>cost[h.p+S.steps[k]]+2*unsafe.has(h.p+S.steps[k]);
   return loss(a)-loss(b);
  });
  if(escape[0]&&cost[h.p+S.steps[escape[0]]]<cost[h.p])return escape[0];
  if(!h.cool)return 'B';
 }
 if(blast&&(inRange.length>=2||adjacent.some(e=>e.hp>h.power&&!e.stun)||inRange.some(e=>e.k==='warden'&&!e.stun)))return 'F';
 if(h.dose&&h.hp<=h.max-8)return 'Q';
 if(!g.exchange&&g.gold>=32&&h.oil<=6&&!danger.has(h.p))return 'C';
 if(adjacent.length)return S.dirs.find(k=>adjacent.some(e=>e.p===h.p+S.steps[k]));
 const path=S.walk(g,h.p,target,new Set([...unsafe,...danger]))||S.walk(g,h.p,target,unsafe)||S.walk(g,h.p,target);
 return path[0]||'.';
}
function go(seed=2191,style=0){
 const g=S.fresh(seed);let keys='',changes=[],phases=[0],markers=[];
 const start=()=>changes.push(g.level);
 start();
 while(['play','blessing'].includes(g.mode)&&keys.length<600){
  const k=choose(g,style),level=g.level,n=g.keys+g.moons,coins=g.gold,phase=g.phase2;
  if(!S.step(g,k))throw Error('invalid pilot move '+k);
  keys+=k;
  if(level!==g.level){start();phases.push(keys.length)}
  if(n!==g.keys+g.moons||g.mode==='blessing'||g.mode==='won'||g.mode==='dead'||g.level===5&&coins+55<=g.gold||phase!==g.phase2)markers.push([keys.length,g.level,g.mode,g.keys,g.hero.hp,g.kills]);
 }
 return {...S.stats(g),keys,changes,phases,markers};
}
module.exports={go,choose};
