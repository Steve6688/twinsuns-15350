(()=>{
'use strict';
const S=Wickfall,art=Atlas,$=id=>document.getElementById(id),map=$('map'),pop=$('pop');
const levels=S.LEVELS,labels={moon:'月轮印',rune:'脉冲阵 · 每六回合触发',key:'日轮印',spike:'地刺 · 生命 −3',gold:'古币 +16',vial:'药剂 +1',oil:'灯油 +5'};
const reason='点击地砖行走，遇敌停步',examples=TwinRoutes.slice();let route=examples[0];
let g=S.fresh(),hover=-1,trail=[],queued='',nextAt=0,archived=null,playing=false,seq=0,modal='',toast='',until=0;
const text=(id,v)=>{$(id).textContent=v},pad=n=>String(n).padStart(2,'0');
function meter(id,n,max){
 const el=$(id);el.replaceChildren();
 for(let k=0;k<max;k++){const p=document.createElement('i');if(k<n)p.className='on';el.append(p)}
}
function problem(){
 const h=g.hero,threat=g.foes.some(e=>e.aim.includes(h.p));
 if(threat)return h.cool?'红格将受击，移开或用焰环':'红格将受击，移开、格挡或用焰环';
 if(g.local%6===5&&g.objects.some(o=>o.k==='rune'&&o.p===h.p))return '先离开紫色阵格！格挡无法免除脉冲';
 if(g.local%6===5)return '下个回合紫色脉冲阵将触发';
 if(g.local>=100)return '腐蚀正逼近，每 5 回合失去 2 生命';
 if(h.hp<=6&&h.dose)return '生命告急，可按 Q 饮用药剂';
 if(g.local>=90)return '本层第 '+g.local+' 回合 · 超过 100 回合会有腐蚀';
 return '';
}
function ui(){
 const h=g.hero;
 text('layer',pad(g.level));text('area',levels[g.level-1]);text('turn',String(g.turn).padStart(3,'0'));
 $('seed').querySelector('span').textContent=g.seed;
 document.querySelectorAll('.progress i').forEach((v,i)=>v.classList.toggle('lit',i<g.level));
 text('gold',g.gold);text('life',h.hp+' / '+h.max);text('fuel',h.oil+' / '+h.cap);text('power','攻击 '+h.power+'  ·  焰环 '+h.reach+' 格');
 meter('hp',h.hp,h.max);meter('oil',h.oil,h.cap);
 text('dose',h.dose);text('defeated',pad(g.kills));text('seals',(g.keys+g.moons)+' / 10');
 text('blocks',g.blocks);text('pulse','脉冲 '+(6-g.local%6));
 $('pulse').classList.toggle('warning',g.local%6===5);
 $('sun').classList.toggle('lit',g.hasKey);$('moon').classList.toggle('lit',g.hasMoon);
 text('daily','本层 '+g.local+' 回合 · 古币 '+g.gold);
 text('deflect',h.cool?'冷却 '+h.cool+' 回合':h.period+' 回合一次');
 text('supply',g.exchange?'本层已用':'耗 32 古币');
 const warden=g.foes.find(e=>e.k==='warden');
 text('stats',g.mode==='dead'?'败因 · '+g.cause+'　/　'+g.turn+' 回合':
  warden?'守井者 '+(g.phase2?'二':'一')+'阶段　·　生命 '+warden.hp+' / 36':
  '种子 '+g.seed+'　/　遗物 '+(g.relics.join(' · ')||'尚未获得')+'　/　补给支出 '+g.spent+' 古币');
 text('goal',g.mode==='won'?'重返地面':g.mode==='dead'?'旅程终止':g.mode==='blessing'?'挑选遗物':!g.hasKey&&!g.hasMoon?'寻找日月双印':!g.hasKey?'还缺日轮印':!g.hasMoon?'还缺月轮印':S.unlocked(g)?'进入青色阶梯':g.phase2?'避开十字重击':'击败守井者');
 for(const b of document.querySelectorAll('[data-act]')){
  const k=b.dataset.act;
  b.disabled=!!archived||g.mode!=='play'||k==='Q'&&(!h.dose||h.hp>=h.max)||k==='F'&&h.oil<4||k==='B'&&h.cool>0||k==='C'&&(g.exchange||g.gold<32);
 }
 $('log').replaceChildren();
 const notes=[...g.log];
 if(!g.turn)notes.push({txt:'日印金色，月印浅蓝。',tone:'mint',turn:0},{txt:'撞向敌人攻击，留意脉冲阵。',tone:'',turn:0},{txt:'红格可用 B 格挡或 F 打断。',tone:'',turn:0});
 for(const row of notes.slice(0,5)){
  const p=document.createElement('li'),stamp=document.createElement('span');stamp.textContent=String(row.turn).padStart(3,'0');p.className=row.tone;
  p.append(stamp,document.createTextNode(row.txt));$('log').append(p);
 }
 $('theatre').hidden=!archived;
 $('new').disabled=$('seed').disabled=!!archived;
 $('replays').disabled=!!archived;
 if(archived){
  $('scrub').max=route.keys.length;$('scrub').value=seq;
  text('stepNo',seq+' / '+route.keys.length);text('play',playing?'暂停':'播放');
 }
 hint();
}
function hint(){
 let msg=problem(),co=msg?'#ff9582':'';
 if(archived){
  msg=g.mode==='won'?'通关 · '+g.turn+' 回合 · '+g.kills+' 击败 · '+g.gold+' 古币':
    g.mode==='dead'?'倒下 · '+g.turn+' 回合 · '+g.cause:
    g.mode==='blessing'?'已到祭坛，下一步选择遗物':(seq?'最近按键 '+route.keys[seq-1]+'  ·  ':'')+'回放第 '+seq+' 步';
  co='';
 }
 else if(!msg){
  if(performance.now()<until)msg=toast;
  else if(hover===g.hero.p)msg='提灯人 · 点击自己等待一回合';
  else if(hover===g.exit)msg=S.unlocked(g)?'阶梯已开放':'阶梯尚未解锁';
  else if(hover>=0){
   const obj=g.objects.find(o=>o.p===hover&&(o.k==='key'||o.k==='moon'||g.seen[o.p])),e=g.foes.find(o=>o.p===hover&&g.sight[o.p]);
   msg=e?S.names[e.k]+' · 生命 '+e.hp+' / '+e.max:obj?labels[obj.k]:g.floor[hover]?'沿途 '+trail.length+' 格 · 遇敌停步':'石墙';
  }
 }
 text('hover',msg||reason);$('hover').style.color=co;
}
function notice(str){toast=str;until=performance.now()+1750;hint()}
function close(){if(pop.open)pop.close();modal=''}
function dialog(kind,cap,title,paras,choices){
 close();queued='';playing=false;modal=kind;
 text('eyebrow',cap);text('title',title);
 $('copy').replaceChildren();$('options').replaceChildren();
 for(const para of paras){const p=document.createElement('p');p.textContent=para;$('copy').append(p)}
 for(const [label,action] of choices){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;$('options').append(b)
 }
 pop.showModal();
}
function restart(seed){
 close();g=S.fresh(seed);hover=-1;trail=[];until=0;queued='';art.clear();ui()
}
function randomSeed(){return (g.seed+1+Math.floor(Math.random()*999999))%1000000}
function terminal(){
 if(archived)return;
 if(g.mode==='blessing'){
  dialog('blessing','ALTAR  /  '+pad(g.level),'选择一件遗物',['拾取一件遗物后下潜。进入下一层恢复 3 点生命和 5 点灯油。'],[
    ['1　锻火刃　　攻击力永久 +1',()=>choice('1')],['2　苔石心　　生命上限 +5，恢复 10',()=>choice('2')],['3　长明芯　　焰环范围 +1，油量上限 +3 并补满',()=>choice('3')],['4　银镜盾　　格挡间隔 −1（最短 2），药瓶 +1',()=>choice('4')] ]);
 }else if(g.mode!=='play'){
  const won=g.mode==='won';
  dialog('settle',won?'THE ASCENT':'LIGHTS OUT',won?'烛火重见天日':'井下又归沉寂',[
   '种子 '+g.seed+'　·　第 '+g.level+' 层　·　'+g.turn+' 回合',
   '双印 '+(g.keys+g.moons)+' / 10　　击败 '+g.kills+'　　古币 '+g.gold,
   won?'五对日月印同时亮起，石门透进晨光。':'败因 · '+g.cause+'。重新挑战将从第一层开始。'
  ],[['重走同一种子',()=>restart(g.seed)],['生成新地牢',()=>restart(randomSeed())],['查看本局按键',()=>replay({label:'本次旅程',seed:g.seed,keys:g.history})],['导出本局挑战码',share]]);
 }
}
function choice(k){close();act(k)}
function guide(){
 if(archived){playing=false;ui()}
 dialog('guide','FIELD GUIDE','潜入双曜王庭',[
 '方向键或 WASD 移动一格，撞向敌人发动近战。等候按空格。界面停留不耗时，点击目标可自动步行，遇到可见敌人会停步。',
 '五层地牢，每层各取金色日轮印和蓝色月轮印，再进青色阶梯。第五层需另击败守井者。印记和阶梯常显，未知区的物资隐藏。',
 '甲虫近身攻击，巫师锁定单格，枪兵沿直线刺击。红格在下一回合受击。守井者剩 18 生命后解除眩晕并蓄力十字重击。B 格挡本轮所有敌袭，初始间隔 5 回合。',
 '地刺首次踩到扣 3 点。每层第 6 的倍数回合，紫色阵格扣 4 点，不受格挡保护。Q 饮药恢复 8 点。C 每层一次，用 32 古币换药瓶和 5 油。',
 'F 消耗 4 点油，焰环对视线内的范围目标造成 5 点伤害，打断蓄力并跳过两次敌方行动。每 8 回合耗油 1，击败敌人补 1。无油时视野缩到 3 格。单层超过 100 回合后每 5 回合受到 2 点腐蚀。',
 '倒下将失去本局进度。用同一种子可以重试相同地牢。'
 ],[['返回',()=>{close();terminal()}],...(archived?[]:[['比较三条种子 2191 的实测路线',()=>replay(examples[0])]])]);
}
function changeSeed(){
 dialog('seed','WORLD SEED','输入地牢种子',['输入 0 到 999999 之间的整数。确认后从第一层重新出发，当前局将结束。'],[
  ['确认并出发',()=>{const v=$('seedInput');if(!/^\d{1,6}$/.test(v.value)){v.setCustomValidity('请输入 0 至 999999 的整数');v.reportValidity();return}restart(+v.value)}],['取消',close]]);
 const a=document.createElement('input');a.id='seedInput';a.type='text';a.setAttribute('aria-label','地牢种子');a.inputMode='numeric';a.maxLength=6;a.value=g.seed;
 a.oninput=()=>a.setCustomValidity('');a.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('options').firstChild.click()}};$('copy').append(a);a.select();
}
function act(k,auto=false){
 if(archived||pop.open)return;
 if(!auto)queued='';
 if(!S.step(g,k)){notice(k==='F'?'灯油不足':k==='Q'?'无需治疗或缺少药剂':k==='B'?'格挡冷却中':k==='C'?'本层已补给或古币不足':'石壁挡住了去路');return}
 until=0;hover=-1;trail=[];art.fx(g);ui();
 if(auto&&(g.local%6===5||g.foes.some(e=>g.sight[e.p]||e.aim.length)||g.effects.some(e=>['cut','loot','hit'].includes(e.kind))))queued='';
 terminal();
}
function aim(ev){
 if(archived||g.mode!=='play'||pop.open)return;
 const box=map.getBoundingClientRect(),x=Math.floor((ev.clientX-box.left)*S.W/box.width),y=Math.floor((ev.clientY-box.top)*S.H/box.height);
 hover=x<0||x>=S.W||y<0||y>=S.H?-1:S.at(x,y);
 let p=g.hero.p;trail=[];
 for(const key of S.walk(g,p,hover)){p+=S.steps[key];trail.push(p)}
 hint();
}
map.addEventListener('pointermove',aim);
map.addEventListener('pointerleave',()=>{hover=-1;trail=[];hint()});
map.addEventListener('click',ev=>{
 if(archived||g.mode!=='play'||pop.open)return;
 aim(ev);queued='';
 if(hover===g.hero.p){act('.');return}
 queued=S.walk(g,g.hero.p,hover);if(!queued)return;
 if(trail.length>1&&g.foes.some(e=>g.sight[e.p]||e.aim.length))queued=queued[0];
 nextAt=0;
});
function share(){
 const full=S.encode(g);
 dialog('share','TWIN SUNS   /   REPLAY','按键挑战码',[
   '复制下方文本即可保留本局按键，也可粘贴其他挑战码复算。仅支持 TS1 格式。回放不会替换当前旅程。'
 ],[
  ['预览这段按键',()=>{
   try{
    const other=S.replay(input.value.trim());
    if(!other.history.length)throw Error('先走一步再回放。');
    close();
    replay({label:'导入 · '+other.seed,seed:other.seed,keys:other.history});
   }catch(err){errText.textContent=err.message}
  }],['返回',()=>{close();terminal()}]
 ]);
 const input=document.createElement('textarea'),errText=document.createElement('p');
 input.id='challenge';input.maxLength=2420;input.rows=4;input.value=full;
 input.setAttribute('aria-label','挑战码');input.spellcheck=false;errText.className='red';errText.id='parseError';
 $('copy').append(input,errText);input.select();
}
function replay(pick=examples[0]){
 close();if(!archived)archived=g;
 route=pick;const list=examples.slice();if(!list.includes(route))list.push(route);
 $('route').replaceChildren(...list.map((r,i)=>new Option(r.label,i)));
 $('route').value=String(list.indexOf(route));
 $('route').onchange=()=>{route=list[+$('route').value];jump(0)};
 playing=false;queued='';trail=[];hover=-1;jump(0);
 $('theatre').scrollIntoView({block:'nearest'});
}
function jump(n){
 playing=false;seq=0;g=S.fresh(route.seed);art.clear();
 while(seq<n&&seq<route.keys.length)S.step(g,route.keys[seq++]);
 ui();
}
function next(){
 if(seq<route.keys.length){S.step(g,route.keys[seq++]);art.fx(g)}
 if(seq===route.keys.length)playing=false;
 ui();
}
$('play').onclick=()=>{if(seq>=route.keys.length)jump(0);playing=!playing;nextAt=0;ui()};
$('scrub').oninput=e=>jump(+e.target.value);
$('replays').onclick=()=>replay();
$('share').onclick=share;
$('prev').onclick=()=>jump(Math.max(0,seq-1));
$('next').onclick=()=>{playing=false;next()};
$('finish').onclick=()=>jump(route.keys.length);
$('return').onclick=()=>{playing=false;g=archived;archived=null;art.clear();ui();terminal()};
$('guide').onclick=guide;$('seed').onclick=changeSeed;
$('new').onclick=()=>dialog('reset','START OVER','开启新旅程？',['当前进度会丢失。可以重走这口井，或前往一张新地图。'],[['随机新地牢',()=>restart(randomSeed())],['重试当前种子',()=>restart(g.seed)],['继续当前局',close]]);
pop.addEventListener('cancel',e=>{e.preventDefault();if(!['blessing','settle'].includes(modal)){close();terminal()}});
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act));
const controls={ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D',ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',Space:'.',KeyF:'F',KeyQ:'Q',KeyB:'B',KeyC:'C'};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 if(pop.open){if(modal==='blessing'&&/^Digit[1234]$/.test(e.code))choice(e.code.at(-1));return}
 if(e.code==='Slash'){e.preventDefault();guide();return}
 if(archived){
  if(e.target.tagName==='SELECT'||e.target.type==='range')return;
  if(e.code==='ArrowRight')$('next').click();
  if(e.code==='ArrowLeft')$('prev').click();
  if(e.code==='Escape')$('return').click();
  return;
 }
 if(controls[e.code]){e.preventDefault();act(controls[e.code])}
});
function stop(){queued='';if(playing){playing=false;ui()}}
addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
let last=0;
function tick(t){
 if(t>=nextAt){
  if(playing){next();nextAt=t+165}
  else if(queued&&!pop.open){const k=queued[0];queued=queued.slice(1);act(k,true);nextAt=t+126}
 }
 if(until&&t>until){until=0;hint()}
 if(t-last>=1000/35){last=t;art.render(g,t,hover,trail)}
 requestAnimationFrame(tick);
}
window.TwinRun={inspect:()=>({...S.stats(g),code:S.encode(g),local:g.local,seq,archived:!!archived,hp:g.hero.hp,position:g.hero.p,cool:g.hero.cool})};
ui();requestAnimationFrame(tick);
})();
