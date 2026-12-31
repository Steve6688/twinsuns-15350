/* 烛井 · 双曜 / expert campaign. Five deterministic floors, four relic choices. No timer, rendering or I/O. */
(function(root,build){
 const rules=build();
 if(typeof module==='object'&&module.exports) module.exports=rules;
 else root.Wickfall=rules;
})(globalThis,()=>{
'use strict';
const W=29,H=19,N=W*H,steps={U:-W,L:-1,D:W,R:1},dirs=Object.keys(steps);
const px=p=>p%W,py=p=>Math.floor(p/W),at=(x,y)=>y*W+x;
const md=(a,b)=>Math.abs(px(a)-px(b))+Math.abs(py(a)-py(b));
const dist=(a,b)=>(px(a)-px(b))**2+(py(a)-py(b))**2;
const LEVELS=['苔石回廊','沉没圣所','紫晶回声','残阳熔炉','双曜王庭'];
const names={moon:'月轮印',rune:'脉冲阵',pike:'夜枪兵',mite:'铁甲虫',seer:'执灯巫',warden:'守井者',key:'日轮印',oil:'灯油',vial:'药瓶',spike:'地刺',gold:'古币'};
function random(seed){
 let word=seed>>>0;
 return n=>{word=(Math.imul(word,1664525)+1013904223)>>>0;
   let b=word^(word>>>16);b=Math.imul(b,0x45d9f3b);b^=b>>>16;
   return Math.floor((b>>>0)*n/4294967296);
 };
}
function shuffle(arr,r){for(let i=arr.length-1;i>0;i--){let j=r(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function field(s,start,ban=new Set()){
 const d=Array(N).fill(-1),q=[start];d[start]=0;
 for(let i=0;i<q.length;i++){
  const p=q[i];for(const k of dirs){const n=p+steps[k];
   if(s.floor[n]&&d[n]===-1&&!ban.has(n)){d[n]=d[p]+1;q.push(n)}
  }
 }
 return d;
}
function walk(s,start,goal,ban=new Set()){
 if(!s.floor[start]||!s.floor[goal]||goal===start)return '';
 const d=field(s,goal,ban);
 if(d[start]===-1)return '';
 let answer='',p=start;
 while(p!==goal){const key=dirs.find(k=>d[p+steps[k]]===d[p]-1);if(!key)return '';answer+=key;p+=steps[key]}
 return answer;
}
function ray(s,a,b){
 let x=px(a),y=py(a),x1=px(b),y1=py(b);
 const dx=Math.abs(x1-x),dy=-Math.abs(y1-y),sx=x<x1?1:-1,sy=y<y1?1:-1;
 let err=dx+dy;
 while(x!==x1||y!==y1){
  const twice=err*2,ox=x,oy=y;
  if(twice>=dy){err+=dy;x+=sx}
  if(twice<=dx){err+=dx;y+=sy}
  if(ox!==x&&oy!==y&&!s.floor[at(x,oy)]&&!s.floor[at(ox,y)])return false;
  if((x!==x1||y!==y1)&&!s.floor[at(x,y)])return false;
 }
 return true;
}
function survey(s){
 const hero=s.hero,r=hero.oil?6:3;
 s.sight=Array(N).fill(false);
 const x=px(hero.p),y=py(hero.p);
 for(let j=Math.max(0,y-r);j<=Math.min(H-1,y+r);j++){
  for(let i=Math.max(0,x-r);i<=Math.min(W-1,x+r);i++){
   const p=at(i,j);
   if(dist(hero.p,p)<=r*r&&ray(s,hero.p,p)){s.sight[p]=true;s.seen[p]=true}
  }
 }
}
function log(s,tone,txt){s.log.unshift({tone,txt,turn:s.turn});if(s.log.length>6)s.log.pop()}
function layer(s){
 const depth=s.level,r=random(s.seed^Math.imul(depth,0x17f8da1));
 const floor=Array(N).fill(0),rooms=[],edges=[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]];
 for(let n=0;n<6;n++){
  const w=5+r(3),h=5+r(3),x=1+n%3*9+r(9-w),y=1+Math.floor(n/3)*9+r(9-h);
  let cells=[];
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
   const p=at(i,j);floor[p]=1;cells.push(p);
  }
  rooms.push({x,y,w,h,c:at(x+(w>>1),y+(h>>1)),cells});
 }
 const group=[0,1,2,3,4,5],extra=[];
 function connect(a,b){
  let x=px(rooms[a].c),y=py(rooms[a].c),X=px(rooms[b].c),Y=py(rooms[b].c);
  const horiz=()=>{while(x!==X){x+=Math.sign(X-x);floor[at(x,y)]=1}};
  const vert=()=>{while(y!==Y){y+=Math.sign(Y-y);floor[at(x,y)]=1}};
  if(r(2)){horiz();vert()}else{vert();horiz()}
 }
 for(const [a,b] of shuffle(edges,r)){
  const ga=group[a],gb=group[b];
  if(ga===gb){extra.push([a,b]);continue}
  connect(a,b);for(let i=0;i<6;i++)if(group[i]===gb)group[i]=ga;
 }
 connect(...extra[r(extra.length)]);
 const home=r(2)*3,enter=rooms[home].c;
 const ds=field({floor},enter),remote=rooms.filter((_,i)=>i!==home).sort((a,b)=>ds[b.c]-ds[a.c]);
 const end=remote[0],exit=end.c,dx=field({floor},exit);
 const key=remote.slice(1).sort((a,b)=>(ds[b.c]+dx[b.c])-(ds[a.c]+dx[a.c]))[0].c;
 const dk=field({floor},key);
 const moon=remote.filter(t=>![key,exit].includes(t.c))
   .sort((a,b)=>Math.min(ds[b.c],dk[b.c],dx[b.c])-Math.min(ds[a.c],dk[a.c],dx[a.c]))[0].c;
 const used=new Set([enter,exit,key,moon]),objects=[{k:'key',p:key},{k:'moon',p:moon}],foes=[];
 let serial=0;
 function reserve(room,cond=()=>true){
  const p=shuffle(room.cells.filter(p=>!used.has(p)&&cond(p)),r)[0];
  if(p===undefined)throw Error('No room for entity');
  used.add(p);return p;
 }
 function enemy(k,p){
  const hp=k==='mite'?3+depth:k==='seer'?5+depth:k==='pike'?6+depth:36;
  foes.push({k,p,id:++serial,hp,max:hp,stun:0,aim:[],aggro:0});
 }
 if(depth===5)enemy('warden',reserve(end,p=>md(p,exit)===1));
 for(const [i,room] of rooms.entries()){
  if(i!==home){
   const type=(i+depth)%3;
   enemy(type===2&&depth>1?'pike':type===1?'mite':'seer',reserve(room));
   if((i+depth)%3===0||depth>=4&&room!==end)enemy('mite',reserve(room));
   for(let t=0;t<Math.min(3,depth);t++)objects.push({k:'spike',p:reserve(room)});
   for(let t=0;t<1+(depth>=3);t++)objects.push({k:'rune',p:reserve(room)});
  }else{
   objects.push({k:'oil',p:reserve(room,p=>md(p,enter)>=2)});
  }
  objects.push({k:'gold',p:reserve(room)});
 }
 for(let i=0;i<3;i++)objects.push({k:i===0?'vial':'oil',p:reserve(remote[i])});
 // Permanent pulse traps on selected corridor cells, disjoint from loot and starts.
 const corridor = floor.flatMap((v,p)=>v&&!used.has(p)&&!rooms.some(a=>a.cells.includes(p))?[p]:[]);
 for(const p of shuffle(corridor,r).slice(0,depth*2))objects.push({k:'rune',p});
 Object.assign(s,{floor,rooms,enter,exit,objects,foes,local:0,hasKey:false,hasMoon:false,exchange:false,seen:Array(N).fill(false),mode:'play',effects:[]});
 s.hero.p=enter;s.hero.guard=0;s.hero.cool=0;survey(s);
 log(s,'gold','第 '+depth+' 层 · '+LEVELS[depth-1]);
}
function fresh(seed=2191){
 const s={seed:(Number(seed)>>>0)%1000000,level:1,hero:{p:0,hp:22,max:22,oil:10,cap:12,dose:2,power:3,reach:3,guard:0,cool:0,period:5},
 turn:0,mode:'play',gold:0,kills:0,keys:0,moons:0,flashes:0,blocks:0,spent:0,guards:0,log:[],relics:[],history:'',phase2:false,cause:''};
 layer(s);return s;
}
const unlocked=s=>s.hasKey&&s.hasMoon&&!s.foes.some(e=>e.k==='warden');
function effect(s,p,kind,n=0){s.effects.push({p,kind,n})}
function hurt(s,n,from,canGuard=true){
 const h=s.hero;
 if(s.mode!=='play')return;
 if(canGuard&&h.guard){
  s.blocks++;effect(s,h.p,'block');log(s,'mint','盾挡 · '+from+'攻击被化解');return;
 }
 h.hp=Math.max(0,h.hp-n);effect(s,h.p,'hit',-n);log(s,'red',from+'  ·  生命 −'+n);
 if(h.hp===0){s.mode='dead';s.cause=from;log(s,'red','烛火熄灭，旅程终止。')}
}
function strike(s,e,n){
 e.hp-=n;effect(s,e.p,'cut',-n);
 if(e.k==='warden'&&e.hp>0&&e.hp<=18&&!s.phase2){
  s.phase2=true;e.stun=0;e.aim=[];e.aggro=9;
  log(s,'red','守井者转入二阶段！十字重击');effect(s,e.p,'rage');
 }
 if(e.hp<=0){
  const h=s.hero;
  s.kills++;s.gold+=e.k==='warden'?55:8;h.oil=Math.min(h.cap,h.oil+1);
  log(s,'mint','击败'+names[e.k]+' · 回收灯油');
  s.foes=s.foes.filter(x=>x!==e);
 }
}
function loot(s){
 const h=s.hero,ob=s.objects.find(o=>o.p===h.p);
 if(!ob)return;
 if(ob.k==='rune')return;
 if(ob.k==='key'){s.hasKey=true;s.keys++;log(s,'gold','日轮印归位')}
 if(ob.k==='moon'){s.hasMoon=true;s.moons++;log(s,'mint','月轮印归位')}
 if(ob.k==='spike')hurt(s,3,'踩中地刺');
 if(ob.k==='vial'){h.dose++;log(s,'mint','拾取药瓶 +1')}
 if(ob.k==='gold'){s.gold+=16;log(s,'gold','拾取古币 +16')}
 if(ob.k==='oil'){h.oil=Math.min(h.cap,h.oil+5);log(s,'gold','补充灯油 +5（上限 '+h.cap+'）')}
 s.objects=s.objects.filter(x=>x!==ob);
 effect(s,h.p,'loot');
}
function mark(s,e){
 const p=s.hero.p;
 if(e.k==='seer')return [p];
 if(e.k==='pike'){
   const dir=px(e.p)===px(p)?W*Math.sign(p-e.p):Math.sign(p-e.p),a=[];
   if(!dir)return [];
   for(let j=1;j<=5&&s.floor[e.p+j*dir];j++)a.push(e.p+j*dir);
   return a;
 }
 if(s.phase2)return [p,p+W,p-W,p-1,p+1].filter(v=>s.floor[v]&&ray(s,e.p,v));
 const a=[],stride=Math.abs(px(e.p)-px(p))>Math.abs(py(e.p)-py(p))?1:W;
 for(let i=-1;i<=1;i++){
  const v=p+i*stride;if(s.floor[v]&&ray(s,e.p,v))a.push(v);
 }
 return a;
}
function monsters(s){
 const h=s.hero,blocked=new Set(s.foes.map(e=>e.p));
 for(const e of s.foes){
  if(s.mode!=='play')break;
  if(e.stun>0){e.stun--;continue}
  if(e.aim.length){
   if(e.aim.includes(h.p))hurt(s,e.k==='warden'?(s.phase2?8:6):e.k==='pike'?5:4,names[e.k]);
   else log(s,'mint','避开了'+names[e.k]+'的蓄力');
   for(const p of e.aim)effect(s,p,'burst');
   e.aim=[];continue;
  }
  const d=md(h.p,e.p),los=ray(s,h.p,e.p);
  if(d<=6&&los)e.aggro=5;else if(e.aggro>0)e.aggro--;
  if(!e.aggro)continue;
  const lineUp=e.k!=='pike'||px(e.p)===px(h.p)||py(e.p)===py(h.p);
  if(e.k!=='mite'&&lineUp&&los&&d<=(e.k==='warden'?(s.phase2?5:3):5)){
   e.aim=mark(s,e);log(s,'red',names[e.k]+'蓄力 · 避开红格');continue;
  }
  if(d===1){hurt(s,2+(s.level>=3?1:0),names[e.k]);continue}
  blocked.delete(e.p);
  const k=walk(s,e.p,h.p,blocked)[0];
  if(k&&e.p+steps[k]!==h.p)e.p+=steps[k];
  blocked.add(e.p);
 }
}
function step(s,k){
 const h=s.hero;
 if(s.mode==='blessing'){
  if(!['1','2','3','4'].includes(k))return false;
  s.history+=k;
  if(k==='4'){h.period=Math.max(2,h.period-1);h.dose++;}
  if(k==='1')h.power++;
  if(k==='2'){h.max+=5;h.hp=Math.min(h.max,h.hp+10)}
  if(k==='3'){h.reach++;h.cap+=3;h.oil=h.cap}
  s.relics.push(k);s.level++;h.hp=Math.min(h.max,h.hp+3);h.oil=Math.min(h.cap,h.oil+5);layer(s);return true;
 }
 if(s.mode!=='play')return false;
 if(!(dirs.includes(k)||['F','Q','B','C','.'].includes(k)))return false;
 if(k==='B'&&h.cool>0||k==='C'&&(s.exchange||s.gold<32))return false;
 if(k==='F'&&h.oil<4||k==='Q'&&(h.hp>=h.max||!h.dose))return false;
 if(dirs.includes(k)&&!s.floor[h.p+steps[k]])return false;
 s.turn++;s.local++;s.effects=[];s.history+=k;
 if(h.cool>0)h.cool--;
 if(k==='B'){
  h.guard=1;h.cool=h.period-1;s.guards++;effect(s,h.p,'block');log(s,'mint','架盾 · 格挡本轮敌袭');
 }else if(k==='C'){
  s.exchange=true;s.spent+=32;s.gold-=32;h.dose++;h.oil=Math.min(h.cap,h.oil+5);
  effect(s,h.p,'loot');log(s,'gold','补给 · 古币 −32，药 +1，油 +5');
 }else if(k==='F'){
  h.oil-=4;s.flashes++;effect(s,h.p,'flash',h.reach);
  for(const e of [...s.foes])if(dist(e.p,h.p)<=h.reach**2&&ray(s,h.p,e.p)){
   e.stun=2;e.aim=[];strike(s,e,5);
  }
  log(s,'gold','焰环 · 范围灼烧，打断蓄力');
 }else if(k==='Q'){
  h.dose--;const n=Math.min(8,h.max-h.hp);h.hp+=n;effect(s,h.p,'heal',n);
  log(s,'mint','饮用药剂 · 生命 +'+n);
 }else if(k!=='.'){
  const p=h.p+steps[k],e=s.foes.find(e=>e.p===p);
  if(e)strike(s,e,h.power);
  else {h.p=p;loot(s)}
 }
 if(s.mode==='play'&&s.local%6===0&&s.objects.some(o=>o.p===h.p&&o.k==='rune')){
  hurt(s,4,'脉冲阵',false);effect(s,h.p,'burst');
 }
 if(h.p===s.exit&&s.mode==='play'){
  if(unlocked(s)){
   s.mode=s.level===5?'won':'blessing';h.guard=0;
   log(s,'gold',s.mode==='won'?'日月归位 · 双曜王庭重见晨光。':'阶梯开启 · 选择一枚遗物');
   survey(s);return true;
  }
  log(s,'red',s.hasKey&&s.hasMoon?'必须击败守井者':'需集齐日月双印');
 }
 if(s.mode==='play')monsters(s);
 h.guard=0;
 if(s.local%8===0&&h.oil)h.oil--;
 if(s.local>100&&s.local%5===0)hurt(s,2,'深井腐蚀',false);
 survey(s);return true;
}
function encode(s){return 'TS1-'+s.seed+'-'+s.history;}
function replay(code){
 const match=/^TS1-(0|[1-9][0-9]{0,5})-([ULDRFQBC.1234]{0,2400})$/.exec(String(code));
 if(!match||match[0].length!==String(code).length)throw Error('格式不符。需要 TS1-种子-按键，最多 2400 步。');
 const g=fresh(+match[1]);
 for(let i=0;i<match[2].length;i++)if(!step(g,match[2][i]))throw Error('第 '+(i+1)+' 步在该局面不可用。');
 return g;
}
function stats(s){
 return {seed:s.seed,mode:s.mode,level:s.level,turn:s.turn,kills:s.kills,suns:s.keys,moons:s.moons,
   hp:s.hero.hp,oil:s.hero.oil,gold:s.gold,spent:s.spent,flashes:s.flashes,guards:s.guards,blocks:s.blocks,
   relics:s.relics.join(''),cause:s.cause,phase2:s.phase2};
}
return {W,H,N,dirs,steps,px,py,at,md,dist,names,field,walk,ray,survey,fresh,step,unlocked,encode,replay,stats,LEVELS};
});
