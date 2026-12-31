/* Wickfall / Twin Suns. Pixel art from our original prototype with new sigils and creatures. */
(()=>{
'use strict';
const S=Wickfall,by=id=>document.getElementById(id),map=by('map'),ctx=map.getContext('2d',{alpha:false});
let c=ctx;
const q=(x,y,w,h,co)=>{c.fillStyle=co;c.fillRect(Math.round(x),Math.round(y),w,h)};
const X=p=>S.px(p)*32,Y=p=>S.py(p)*32;
function glow(x,y,r,co){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,co);g.addColorStop(1,co.slice(0,7)+'00');q(x-r,y-r,r*2,r*2,g);
}
const pal={x:'#080f17',a:'#ffefb3',h:'#ffc54f',t:'#ed782f',e:'#db4327',r:'#942921',b:'#591d22',g:'#5c4031',y:'#c08d4f',s:'#324455',l:'#94adbe',w:'#edfcff',p:'#a072d4',v:'#652e8a',m:'#342245',k:'#1ca29b',n:'#91f6c2',u:'#04635e',i:'#56879b',c:'#32313d'};
const shapes={
moon:[
'.....wl....','...wll.....','..wli......','.wlis......','.wlis......','.wlis.....l','..wlii..ill','...wllliil.','....lwlil..','.....xix...','.....iii...'],
pike:['....a.....a....','....thhhhhy...w','...xeyyyyrx..wl','...xrxbbbrx..il','..xtxxwwxxbx.i.','..xrhggggrbx.y.','..xshhyyhhbx.y.','.xlettyytrssxy.','xlsxxirrixsllh.','xssxsiyyissxxg.','..xxsyggysxx.g.','...xbi..ibx..g.','...xxg..gxx..g.','..xxxx..xxxx.g.'],
guard:['...yyyyyy...','.ylwwlllly..','xliiinnsiiy.','xlisinssiiy.','xlinnnnniiy.','.yisinssiix.','.yssinissi..','..yxisssix..','...ysissy...','....yygy....'],
camp:['......h.....','.....ht....h','..h..tte..h.','..theeet.tt.','..etteeett..','...eeheee...','....thee....','.yyyygggggg.','ggg...yygggg','...ggyy.....'],
rune:['....p.....','...ppp....','..pmpmp...','.pmmpmmp..','ppppwpppp.','.pmmpmmp..','..pmpmp...','...ppp....','....p.....'],
hero:[
'........h.........',
'......xahhxx......',
'.....xteerrex.....',
'....xteeeerrbx....',
'...xteerrrrrbbx...',
'...xehgggxgxrbx.a.',
'...xrhxxxxxxbbx.h.',
'...xrbxaxxaxbbxxtx',
'....xbxxxxxbexxhhx',
'...xethhhhttrxyayx',
'..xterrxhyxrexxyx.',
'.xetrbysylybby.g..',
'xtrrbxsstssxbxxg..',
'xbbrxxsyyyysx..g..',
'xxbbxssxxssgx..g..',
'..xxxggxxgggx.....',
'....xxx..xxx......'],
mite:[
'...x.......x...','...xex...xex...','...xlyxxxylx...','.x.xglwwwlgx.x.','.xlggiyhyiiglx.','..xsgihhhigsx..','xxsssigggisssxx','..xxsxixixsxx..','.xlsxxexexxslx.','.xx..xrrrx..xx.','....xxxxxxx....'],
seer:[
'.......n......','.....nkk......','......u.......','.....xpvx.....','....xpppvx....','...xplppvvx...','..xpvvvvmvmx..','..xvxxxxxmmx..','..xmxnxxnxmx..','...xkxxxkxx...','..xpvnhnnvmx..','.xpvmvkkvmvmx.','xvmxmvvvvmxmmx','..xmpvmmvmx...','...xvv..mm....','...x.....x....'],
warden:[
'..a.....h.....a..','..ha...aha...ah..','..xhhxxhhhxxhhx..','..xtyyyyyyyyytx..','..xglsllwllslgx..','..xsllslllsllsx..','...xsxxxxxxxsx...','.h.xsxtegetxsx.h.','xyhxxsxrxrxsxxhyx','xysllysxxxsyllsyx','xgssxlyyhyyylxssx','xysxxssyayssxxsyx','xlhgxsvyhyvsxghlx','xllxxsssysssxxllx','.xx.xymmxmmyx.xx.','...xslsx.xlsix...','...xxxxx.xxxxx...'],
key:[
'.....a.....','....aha....','...ahtha...','..ahxxxha..','.ahxxaxxha.','..ahxxxha..','...ahtha...','....aha....','.....h.....','....aha....','....ttt....'],
gold:['..hhhh..','.hayyhh.','hhyhthyh','hayhtyyh','hayhyyth','.htyyth.','..tett..'],
oil:['...hh...','...gg...','..xwwx..','..xslx..','.xlttlx.','xlahtttx','xlahhetx','xlttterx','.xhhggx.','..xxxx..'],
vial:['..yyy..','..xgx..','..xlx..','.xwlix.','xwnnnux','xlnkkux','xkkuukx','.xxxxx.'],
spike:['..........','..l....l..','..l..w.l..','.ls..l.ls.','.is.ls.ss.','llsslsisls','rssssssssr'],
flash:['......a.....','......ah....','.....ahht...','....ahhtt...','..h.httteh..','..hahtteth..','.ahhtahhete.','.ahttahhhtr.','..thhaaahte.','..ethhahte..','...rethte...','.....rr.....'],
exit:['..yyyyyyyyyy..','.ylggggggggly.','ylgxxxxxxxxgly','ygx........xgy','ygx........xgy','ygx..nnnnnnnuy','ygx..klssssssy','ygx.nnnnnnnuuy','ygx.llsssssisy','ygnnnnnnnnuuiy','ylyyyyyyyyyyly','ssggggggggggss']
};
function sprite(id,x,y,scale=2,lit=false){
 const pic=shapes[id],ox=x-Math.floor(pic[0].length*scale/2),oy=y-Math.floor(pic.length*scale/2);
 pic.forEach((row,b)=>{for(let a=0;a<row.length;a++)if(pal[row[a]])q(ox+a*scale,oy+b*scale,scale,scale,lit?'#fffde4':pal[row[a]])});
}
function icon(id,k,scale){
 const a=by(id);c=a.getContext('2d');c.imageSmoothingEnabled=false;
 glow(a.width/2,a.height/2,a.width/2,k==='vial'?'#1bca8c44':'#ed842736');
 sprite(k,a.width/2,a.height/2,scale);c=ctx;
}
icon('portrait','hero',4);icon('sigil','flash',3);icon('relic','key',3);icon('flash','flash',2);icon('heal','vial',3);icon('shield','guard',2);icon('camp','camp',2);
const slab=document.createElement('canvas');slab.width=map.width;slab.height=map.height;
const tones=[
 ['#0d1a22','#344948','#243b3d','#3c5551','#597068','#172c30','#84a075','#588054'],
 ['#101928','#354762','#263951','#415673','#637f99','#172b3c','#65c3b7','#387679'],
 ['#191432','#403459','#332447','#503962','#967cba','#211834','#c096d5','#7b50ad'],
 ['#251927','#5a3b3c','#432c3c','#674441','#ae8060','#302337','#f8a957','#ce5145'],
 ['#131931','#314155','#222b47','#445678','#657ba5','#162036','#f2c682','#9b7148']
];
let sig='',braziers=[];
function carve(g){
 sig=g.seed+'/'+g.level;
 const [voidc,tile,deep,light,top,dark,moss,grass]=tones[g.level-1];
 braziers=[];c=slab.getContext('2d');c.imageSmoothingEnabled=false;
 let word=g.seed^0x77818f0^g.level,rand=n=>{word=(Math.imul(word,1664525)+1013904223)>>>0;return Math.floor(word*n/4294967296)};
 q(0,0,slab.width,slab.height,'#090f18');
 for(let p=0;p<S.N;p++){
  const x=X(p),y=Y(p),f=g.floor;
  if(f[p]){
   q(x,y,32,32,dark);q(x+1,y+1,30,30,rand(3)?tile:deep);
   q(x+2,y+1,28,2,light);q(x+1,y+3,2,25,light);q(x+4,y+28,26,3,deep);
   if(!rand(4)){
    const n=rand(17);q(x+n+6,y+2,2,8,dark);q(x+n+8,y+8,4,2,dark);q(x+n+12,y+10,2,6,dark);
   }
   for(let i=0;i<8;i++)q(x+3+rand(24),y+3+rand(24),2+rand(3),2,rand(3)?deep:light);
   if(!f[p-S.W])q(x,y,32,9,'#07101a55');
   if(!f[p-1])q(x,y,7,32,'#040e1477');
   if(!f[p+1])q(x+28,y,4,32,'#050b1444');
   if(!rand(5)){
    for(let j=0;j<7;j++){const u=x+rand(20)+4;q(u,y+25-rand(6),2,6,rand(3)?grass:moss)}
   }
   if(!f[p-S.W]&&rand(3)===0){q(x+3,y+4,26,3,dark);q(x+5,y+4,20,1,top)}
  }else{
   const below=f[p+S.W],edged=below||f[p-1]||f[p+1]||f[p-S.W];
   q(x,y,32,32,voidc);
   if(edged){
    q(x,y,32,32,'#0a141a');q(x+1,y+1,30,below?10:29,light);q(x+2,y+2,28,3,top);
    q(x+1,y+6,29,2,tile);q(x+3,y+8,26,2,deep);
    if(below){
     for(let j=0;j<2;j++)for(let k=0;k<2;k++){
      const bx=x+1+k*16,by=y+12+j*10;
      q(bx,by,14,9,rand(2)?deep:dark);q(bx,by,14,2,tile);
      if(!rand(3))q(bx+1,by+3,3,5,voidc)
     }
     if(!rand(3)){
      for(let i=0;i<6;i++){const a=x+rand(28);q(a,y+5,3,3+rand(20),grass);q(a,y+6,3,rand(7),moss)}
     }
    }else{
     q(x+2,y+13,27,15,deep);q(x+2,y+14,27,3,tile);q(x+12,y+14,2,15,dark);
     if(!rand(3))q(x+4,y+9,18,2,top);
    }
   }else{
    for(let i=0;i<8;i++)q(x+rand(28),y+rand(27),2+rand(6),3+rand(5),rand(3)?'#09131c':'#18252b');
    if(!rand(9)){q(x+13,y+11,5,12,deep);q(x+10,y+14,11,4,deep)}
   }
  }
 }
 for(const [n,r] of g.rooms.entries()){
  const cx=X(r.c)+16,cy=Y(r.c)+16;
  if(n%2===1){
   c.globalAlpha=.29;const co=['#b69447','#71bfdf','#ce91ff','#ff8b54','#ffe087'][g.level-1];
   for(let i=-10;i<=10;i++){let h=10-Math.abs(i);q(cx+3*i,cy-3*h,3,3,co);q(cx+3*i,cy+3*h,3,3,co)}
   q(cx-8,cy,17,2,co);q(cx,cy-8,2,17,co);c.globalAlpha=1;
  }
  const wall=[];
  for(let j=r.x;j<r.x+r.w;j++){const t=S.at(j,r.y-1);if(!g.floor[t])wall.push(t)}
  for(const p of [...new Set([wall[0],wall.at(-1)])])if(p!==undefined){
   const x=X(p)+16,y=Y(p)+17;braziers.push([x,y,n]);
   q(x-5,y+2,11,11,'#101013');q(x-4,y+1,8,7,'#62412d');q(x-6,y,12,3,'#bc8a52');
  }
 }
 c=ctx;
}
let sparks=[];
function fx(g){
 for(const e of g.effects){
  const x=X(e.p)+16,y=Y(e.p)+16;
  const co=e.kind==='block'?'#8bfcff':e.kind==='rage'?'#ec78ff':e.kind==='heal'?'#70ffbc':e.kind==='hit'?'#ff6357':e.kind==='burst'?'#ff7386':'#ffdc7a';
  for(let i=0;i<12;i++){const a=6.283*i/12,v=e.kind==='flash'?e.n*8:2+i%4;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:10,co})}
 }
}
function outline(x,y,n,col){
 q(x,y,n,2,col);q(x,y+n-2,n,2,col);q(x,y,2,n,col);q(x+n-2,y,2,n,col);
}
function render(g,t,hover,preview){
 if(sig!==g.seed+'/'+g.level)carve(g);
 c=ctx;c.drawImage(slab,0,0);
 const h=g.hero,xh=X(h.p)+16,yh=Y(h.p)+16,awake=S.unlocked(g);
 for(let p=0;p<S.N;p++)if(!g.sight[p])q(X(p),Y(p),32,32,g.seen[p]?'#06101c53':'#030a17a3');
 for(const [x,y,n] of braziers){
  const phase=t*.006+x+n;
  const bright=g.sight[S.at(x>>5,(y>>5)+1)]||g.seen[S.at(x>>5,(y>>5)+1)];
  c.globalAlpha=bright?1:.7;const blue=g.level===2||g.level===5;
  glow(x,y,bright?73:56,blue?'#41e0ff69':'#ff822e78');
  const hh=10+Math.round(3*Math.sin(phase));
  q(x-4,y-hh,8,hh,blue?'#247ea7':'#e15223');q(x-2,y-hh-4,4,8,blue?'#43cfff':'#ff9c29');
  q(x-3,y-8,6,8,blue?'#97eaf9':'#ffb537');q(x-1,y-6,3,6,'#fff8b3');
  q(x+Math.round(3*Math.sin(phase)),y-13-Math.floor((t/70+n+x)%14),2,2,'#ffeaa9');
  c.globalAlpha=1;
 }
 glow(xh,yh,h.oil?165:76,h.oil?'#ffc34c49':'#83bccc36');
 for(const o of g.objects){
  const key=o.k==='key'||o.k==='moon';
  if(!key&&!g.seen[o.p])continue;
  const x=X(o.p)+16,y=Y(o.p)+16;
  c.globalAlpha=g.sight[o.p]||key?1:.56;
  if(key)glow(x,y,54+Math.round(3*Math.sin(t*.004)),o.k==='moon'?'#63ddff95':'#ffae216e');
  if(o.k==='rune'){
   const ready=g.local%6===5;
   glow(x,y,ready?25:17,ready?'#fa4afa99':'#a77df945');
   outline(x-13,y-13,27,ready?'#ffa9ff':'#90529c88');
   if(ready){q(x+10,y-15,3,7,'#ffdbff');q(x+10,y-6,3,2,'#ffdbff')}
  }
  if(o.k!=='spike')q(x-8,y+8,16,4,'#0006');
  sprite(o.k,x,y+(o.k==='spike'?5:key?Math.sin(t*.004)*3:0),2);c.globalAlpha=1;
 }
 const xe=X(g.exit)+16,ye=Y(g.exit)+16;
 glow(xe,ye,50,awake?'#3fffb770':'#48ceee5e');sprite('exit',xe,ye+3);
 if(!awake){
  q(xe-6,ye-5,12,11,'#0c131a');q(xe-4,ye-9,8,9,'#ffb858');
  q(xe-2,ye-7,4,7,'#141819');q(xe-5,ye-3,10,8,'#edb249');q(xe-1,ye,2,3,'#46301c');
 }
 const aim=new Set(g.foes.flatMap(e=>e.aim));
 for(const p of aim){
  const x=X(p),y=Y(p);q(x,y,32,32,'#d7263e8f');
  for(let j=0;j<6;j++)q(x+4+j*4,y+24-j*4,5,4,'#ff9e7277');
  outline(x+1,y+1,30,Math.sin(t*.008)>0?'#ffb797':'#fc5656');
 }
 for(const e of g.foes){
  if(!g.sight[e.p]&&!e.aim.length)continue;
  const x=X(e.p)+16,y=Y(e.p)+16,shake=Math.round(Math.sin(t*.003+e.id*4)*2);
  q(x-12,y+9,24,5,'#050c12bb');
  if(e.k!=='mite')glow(x,y,29,'#e74c9a58');
  if(e.k==='warden'&&g.phase2){
   glow(x,y,68,'#ff40959f');outline(x-22,y-22,44,'#fa8dbe99');
   for(let i=0;i<6;i++){
    const a=t/500+i*Math.PI/3;q(x+29*Math.cos(a),y+27*Math.sin(a),4,4,'#ffe0b6');
   }
  }
  sprite(e.k,x,y-4+shake,e.k==='warden'?3:2);
  if(e.hp!==e.max||e.aggro){
   const by=y-(e.k==='warden'?37:25);q(x-13,by,26,5,'#10121e');q(x-12,by+1,Math.max(1,Math.round(24*e.hp/e.max)),3,e.stun?'#65d9f5':'#ff7168');
  }
  if(e.stun||e.aim.length){c.font='bold 15px monospace';c.fillStyle=e.stun?'#a1ebff':'#ff957c';c.fillText(e.stun?'✧':'!',x+11,y-12)}
 }
 for(const p of preview)if(p!==h.p)q(X(p)+14,Y(p)+14,5,5,'#ffe4a395');
 if(hover>=0&&g.floor[hover])outline(X(hover)+2,Y(hover)+2,28,'#ffe8afbb');
 q(xh-12,yh+10,25,6,'#05091296');
 outline(xh-16,yh-16,32,aim.has(h.p)?'#ff7466':'#ffdd774f');
 glow(xh+13,yh-4,40,'#ffc75d66');
 sprite('hero',xh,yh-4+Math.round(Math.sin(t*.004)),2);
 if(aim.has(h.p)){q(xh-9,yh-33,19,12,'#ae2539');q(xh-1,yh-32,3,6,'#fff');q(xh-1,yh-25,3,2,'#fff')}
 for(let i=0;i<48;i++){
  const x=(i*179+Math.round(Math.sin(i+t*.0005)*9))%928,y=608-((i*79+t*.006*(1+i%3))%608);
  c.globalAlpha=.34+.27*Math.sin(t*.002+i);q(x,y,2,2,'#ffda69');
 }
 for(const a of sparks){
  c.globalAlpha=a.t/10;q(a.x,a.y,4,4,a.co);a.x+=a.vx;a.y+=a.vy;a.vx*=.88;a.vy*=.88;a.t--;
 }
 sparks=sparks.filter(a=>a.t>0);c.globalAlpha=1;
 const v=c.createRadialGradient(464,304,175,464,304,581);
 v.addColorStop(0,'#03070d00');v.addColorStop(.76,'#04111a1d');v.addColorStop(1,'#01060c99');q(0,0,928,608,v);
}
window.Atlas={render,fx,clear(){sparks=[]}};
})();
