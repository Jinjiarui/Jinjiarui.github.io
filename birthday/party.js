'use strict';
const $=id=>document.getElementById(id);
const colors=['#ff8783','#f9c458','#a0c9ae','#f3a0ac','#93c6de'];
const flags='<svg viewBox="0 0 400 170"><path d="M-10 104 Q205 108 376 -20" fill="none" stroke="#ca9670" stroke-width="3"/>'+
  colors.map((c,i)=>{const t=.062+.176*i;return '<path d="M-27 0h54L0 57Z" fill="'+c+'" transform="translate('+(-10+430*t-44*t*t)+' '+(104+8*t-132*t*t)+') rotate('+(-35*t)+')"/>'}).join('')+'</svg>';
$('flags').innerHTML=flags+flags+[[8,37],[19,24],[24,56],[79,28],[91,48],[86,59],[27,15],[72,14]].map(([x,y],i)=>'<span class="spark" style="left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.43+'s;color:'+colors[i%5]+'">'+(i%3?'✦':'♥')+'</span>').join('');
const flavors=[
 ['草莓','#fff3ef','#ffa7b3','#ec6e81','#f8bd80','#df8462'],
 ['巧克力','#bc7753','#75402f','#572924','#996044','#623627'],
 ['抹茶','#eaf4cf','#adcc73','#80a558','#c0cf74','#8ca343']
];
const dollop='<path d="M-16 4C-16-8-2-7-2-21C2-13 17-8 16 5C15 18-16 18-16 4" fill="#fffdf1" stroke="#f3d8c1" stroke-width="1.8"/><path d="M-2-15Q7-7-3 0T0 13Q-16 10-8 0Z" fill="#ffe6ce"/>';
const fruitNames=['草莓','蓝莓','樱桃'];
const decorations=['星星','奶油','小花'];
const icons=[
 '<path d="M0 22C-6 22-22 1-17-10C-12-21 11-21 17-10C22 0 6 22 0 22" fill="#f25355" stroke="#c64440" stroke-width="2"/><path d="M0-14Q-9-26-16-18L-8-14L-12-8L0-12L10-8L8-15L16-17Q9-23 2-18L1-23H-3Z" fill="#75a752"/><path d="M-10-4v1M0-5v1M10-4v1M-5 5v1M5 5v1M0 13v1" stroke="#ffe5a7" stroke-linecap="round" stroke-width="3"/>',
 '<circle r="17" fill="#6972ac" stroke="#494d87" stroke-width="2"/><path d="M-8-7l6 2 5-5 1 7 6 3-7 2-3 6-3-6-7-2 5-2Z" fill="#414377"/><ellipse cx="-9" cy="-10" rx="5" ry="3" fill="#c5cdff" transform="rotate(-20)"/>',
 '<circle cy="6" r="15" fill="#cf204d" stroke="#a5223b" stroke-width="1.5"/><ellipse cx="-6" cy="1" rx="4" ry="3" fill="#ffacaa"/><path d="M0-5Q2-19 12-21" fill="none" stroke="#73552a" stroke-width="3" stroke-linecap="round"/><path d="M6-19Q-3-11-13-21Q-1-27 6-19" fill="#7aa651"/>',
 '<path d="M0-21L7-8 21-5 11 5 13 19 0 13-13 19-11 5-21-5-7-8Z" fill="#ffd556" stroke="#eb9c3c" stroke-width="3" stroke-linejoin="round"/><path d="M-9-3l6-1 3-6" stroke="#fff4bb" stroke-width="3" fill="none" stroke-linecap="round"/>',
 dollop,
 Array.from({length:5},(_,i)=>'<ellipse cy="-11" rx="9" ry="11" transform="rotate('+i*72+')" fill="#ff98a3"/>').join('')+'<circle r="8" fill="#ffc948"/>'
];
const decoration=(i,x,y,s=1,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+icons[i]+'</g>';
let flavor=0,topping=0,mode='options',lit=[],stickers=[],historyStack=[],render3D,giftTarget,sampleCake;
// Each helper remembers its own choice. Direct taps use the last selected tool.
let tigerFruit=0,bunnyDecoration=fruitNames.length;
const incoming=new Set();
// Both renderers use the same piping positions, separate from the 36 extra toppings.
const piping=[];
for(let j=0;j<32;j++){
 const angle=j*Math.PI/16;
 piping.push({id:'base'+j,angle,top:false});
 if(j%2)piping.push({id:'top'+j,angle,top:true});
}
let dollops=piping;
function removeDollop(id){
 if(mode!=='options'||!dollops.some(d=>d.id===id))return;
 remember();
 dollops=dollops.filter(d=>d.id!==id);
 draw();
}
function defaultFruit(){
 return [[109,137,-26],[155,109,-14],[217,99,9],[281,109,21],[331,137,29],[271,168,22],[151,167,-25]].map(([x,y,a])=>({i:topping,x,y,a}));
}
stickers=defaultFruit();
function choose(group,items,cb,offset=0){
 items.forEach((name,index)=>{
   const i=offset+index;
   const btn=document.createElement('button');
   const icon=group==='flavors'?'<ellipse cy="14" rx="22" ry="5" fill="#ebd3b3"/><rect x="-17" y="-10" width="34" height="23" rx="5" fill="'+flavors[i][4]+'"/><rect x="-17" y="1" width="34" height="5" fill="#fff0de"/><path d="M-19-3Q-19-16 0-16T19-3Q14 5 9-2T0-2T-9-2T-19-3" fill="'+flavors[i][2]+'"/><circle cy="-15" r="6" fill="'+flavors[i][3]+'"/>':icons[i];
   btn.innerHTML='<svg viewBox="-26 -26 52 52" aria-hidden="true">'+icon+'</svg>'+name;
   btn.setAttribute('aria-pressed',i===0);
   btn.onclick=()=>{cb(i);draw()};
   $(group).append(btn);
 });
}
choose('flavors',flavors.map(f=>f[0]),i=>flavor=i);
function remember(){historyStack.push({stickers:stickers.slice(),dollops,topping,tigerFruit,bunnyDecoration});if(historyStack.length>50)historyStack.shift()}
choose('fruitRow',fruitNames,i=>{topping=i;tigerFruit=i});
choose('toppings',decorations,i=>{
 bunnyDecoration=bunnyDecoration===i?null:i;
 topping=bunnyDecoration??tigerFruit;
},fruitNames.length);
$('clear').onclick=()=>{
 for(const gift of incoming)gift.deliver();
 remember();stickers=[];dollops=[];draw();
};
$('undo').onclick=()=>{if(historyStack.length){({stickers,dollops,topping,tigerFruit,bunnyDecoration}=historyStack.pop());draw()}};
function add(x,y,i=topping){
 if(stickers.length>=36){$('hint').textContent='装饰放满啦，点一下已有的装饰可以拿掉';return}
 remember();stickers.push({i,x,y,a:Math.random()*54-27});draw();
}
const oval=(x,y,w,h,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill+'"/>';
function band(top,bottom,color,ry){
 return '<path fill="'+color+'" d="M57 '+top+'v'+(bottom-top)+'a163 '+ry+' 0 0 0 326 0v-'+(bottom-top)+'a163 '+ry+' 0 0 1-326 0Z"/>';
}
// Keep the decorated tier at y=0 and fit all earned tiers below it.
let cakeTiers=1;
function tierPlan(){
 const count=cakeTiers-1;
 const step=Math.min(59,156/Math.max(1,count));
 const height=Math.min(84,310/Math.max(1,count));
 const lower=Array.from({length:count},(_,i)=>({r:158+(i+1)*step,y:-(i+1)*height}));
 const plate=158+count*step+42,depth=count*height;
 // Keep a little extra frosting on short cakes. Tall cakes use uniform tiers.
 const topHeight=Math.max(30,Math.min(125,height+Math.max(0,4-count)*14));
 const crown=topHeight+157;
 const bottom=depth+22+plate*.204;
 const scale=Math.min(193/plate,314/(crown+bottom));
 return {lower,plate,depth,height,topHeight,scale,center:(crown-bottom)*scale/2};
}
function flatTiers(base){
 const {lower,plate,height,depth,topHeight}=tierPlan();
 const join=132+(lower.length?topHeight:111);
 const scale=Math.min(.9,196/plate,286/(join+80+depth));
 const topY=28+(286-(join+80+depth)*scale)/2;
 const trayY=topY+(join+depth)*scale;
 const trayRadius=plate*scale*(lower.length ? .21 : .4);
 let art=oval(220,trayY+5,plate*scale,trayRadius,'#b27736')+oval(220,trayY,plate*scale,trayRadius,'#ffe4b8');
 for(const {r,y} of lower.reverse()){
   const radius=r*scale,top=topY+(join-y-height)*scale,h=height*scale,ry=radius*.2;
   art+='<g class="tier"><rect x="'+(220-radius)+'" y="'+top+'" width="'+radius*2+'" height="'+h+'" fill="'+base+'"/>';
   art+=oval(220,top+h,radius,ry,base)+oval(220,top+h*.84,radius,ry,'#ffe0bd');
   art+=oval(220,top+h*.67,radius,ry,base)+oval(220,top,radius,ry,'#fff6dc');
   if(h>23)for(let j=0;j<15;j++){
     const a=j*Math.PI/14,x=220+(radius-10)*Math.cos(a),v=top+ry*Math.sin(a);
     art+=decoration(j%2?tigerFruit:4,x,v,Math.min(.61,h/64));
     art+=oval(x,v+h*.38,2.2,2.2,'#bd8337');
   }
   art+='</g>';
 }
 return art+'<g class="tier" transform="translate('+(220-220*scale)+' '+topY+') scale('+scale+')">';
}
function draw(){
 if(mode==='options'){
   const gift=bunnyDecoration===null?'选好装饰再点兔兔':'点兔兔'+['撒星星','挤奶油','放小花'][bunnyDecoration-fruitNames.length];
   $('tip').textContent='点虎虎递'+fruitNames[tigerFruit]+'，'+gift;
 }
 if(mode==='options' && stickers.length<36)$('hint').textContent=$('model').hidden?'选好装饰，点蛋糕放上去，再点一下就能取下':'左右滑动旋转蛋糕，轻点添加或取下装饰';
 const [,light,base,dark,crumb,edge]=flavors[flavor];
 for(const [id,active] of [['flavors',flavor],['fruitRow',tigerFruit],['toppings',bunnyDecoration===null?-1:bunnyDecoration-fruitNames.length]])Array.from($(id).querySelectorAll('button')).forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
 $('undo').disabled=!historyStack.length;$('clear').disabled=!stickers.length&&!dollops.length;
 let svg='<defs><linearGradient id="icing" x2="0" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient><linearGradient id="shade"><stop stop-color="#842915" stop-opacity=".17"/><stop offset=".35" stop-color="#fff" stop-opacity=".07"/><stop offset=".66" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#722500" stop-opacity=".22"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffe079" stop-opacity=".85"/><stop offset="1" stop-color="#ffbc41" stop-opacity="0"/></radialGradient></defs>';
 if(mode!=='options')svg+=flatTiers(base);
 else svg+=oval(220,275,201,68,'#87492324')+oval(220,262,202,74,'#cd9775')+oval(220,256,202,74,'#fff8e6')+oval(220,255,190,66,'#f3ceb0')+oval(220,254,186,63,'#ffefdf');
 // Use the same viewing angle for all tiers, keeping the original single cake.
 const stacked=mode!=='options'&&cakeTiers>1;
 const ratio=stacked?tierPlan().topHeight/111:1;
 const rim=stacked?163*.2:63;
 const projectY=y=>132+(y-132)*rim/63;
 const side=y=>132+(y-132)*ratio;
 svg+=oval(220,side(243),164,rim,edge)+band(133,side(241),crumb,rim)+band(133,side(210),'#fff1da',rim)+band(133,side(192),crumb,rim)+band(133,side(241),'url(#shade)',rim);
 for(let i=0;i<11;i++){
  const x=68+i*30,y=side(196)+rim*Math.sqrt(1-((x-220)/163)**2);
  svg+=oval(x,y,7.5,6.3,dark)+oval(x-2,y-2,2.3,1.6,light);
 }
 svg+=band(132,side(158),base,rim);
 for(let i=0;i<13;i++){
   const x=68+i*25.3,y=side(151)+rim*Math.sqrt(1-((x-220)/163)**2);
   svg+=oval(x,y,i===0||i===12?11:15,(12+7*(i%3))*ratio,base);
 }
 svg+=oval(220,projectY(137),166,rim+3,dark)+oval(220,133,166,rim+3,'url(#icing)')+oval(220,132,151,rim*54/63,light);
 if(mode==='options')svg+='<ellipse class="hit" cx="220" cy="132" rx="164" ry="65" fill="transparent" tabindex="0" role="button" aria-label="加装饰"/>';
 for(const {id,angle,top} of dollops){
   // The far half of the base is hidden behind the cake in the flat view.
   if(!top&&(angle<=0||angle>=Math.PI))continue;
   const x=220+(top?140:158)*Math.cos(angle);
   const y=top?projectY(130+49*Math.sin(angle)):side(239)+(rim-3)*Math.sin(angle);
   const size=top ? .88 : Math.min(.82,ratio)*(.66+.34*Math.sin(angle));
   const action=mode==='options'?'data-cream="'+id+'" style="cursor:pointer"':'';
   svg+='<g '+action+' transform="translate('+x+' '+y+') scale('+size+')">'+dollop+'</g>';
 }
 stickers.forEach(({i,x,y,a},j)=>{y=projectY(y);svg+='<g data-id="'+j+'" style="cursor:pointer">'+oval(x,y+10,16,6,'#9e47322a')+decoration(i,x,y,1,a)+'</g>'});
 if(mode!=='options')svg+=flatCandles()+'</g>';
 const title=mode==='options'?'生日蛋糕':cakeTiers+' 层生日蛋糕';
 $('cake').setAttribute('aria-label',title);
 $('model').setAttribute('aria-label',title+'，按左右方向键旋转'+(mode==='options'?'，回车添加装饰':mode==='wish'?'，回车吹灭蜡烛':''));
 $('cake').innerHTML=svg;
 render3D?.();
}
$('cake').onclick=e=>{
 const el=e.target.closest('[data-wick],[data-id],[data-cream],.hit');
 if(!el)return;
 if(mode==='wish' && el.dataset.wick!==undefined){blowOne(+el.dataset.wick);return}
 if(mode!=='options')return;
 if(el.dataset.cream!==undefined){removeDollop(el.dataset.cream);return}
 if(el.dataset.id!==undefined){remember();stickers.splice(+el.dataset.id,1);draw();return}
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('cake').getScreenCTM().inverse());
 add(p.x,p.y);
};
$('cake').onkeydown=e=>{
 if(e.key!=='Enter' && e.key!==' ')return;
 e.preventDefault();
 if(e.target.classList.contains('hit'))add(220,133);
 else e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
};
function shower(){
 const layer=$('confetti');
 layer.replaceChildren();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let i=0;i<88;i++){
   const bit=document.createElement('i');
   const foil=mode==='celebrate'&&!$('bakery').hidden?['#fff0aa','#ffbf55','#ffd59e','#ffedca']:colors;
   bit.style.cssText='background:'+foil[i%foil.length]+';left:'+Math.random()*100+'%;--drift:'+(Math.random()-.5)*240+'px;animation-duration:'+(1.7+Math.random()*1.8)+'s;animation-delay:'+Math.random()*.65+'s';
   bit.onanimationend=()=>bit.remove();layer.append(bit);
 }
}
let hold=0,stream,micContext,meter=0,requestId=0;
function stopMic(){
 requestId++;cancelAnimationFrame(meter);$('wish').style.removeProperty('--air');
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 if(micContext)micContext.close().catch(()=>{});micContext=null;
 $('mic').textContent='对着手机吹气';$('micStatus').textContent='';
}
function stopHold(){
 cancelAnimationFrame(hold);hold=0;$('wish').style.removeProperty('--air');
}
function stage(next){
 if(mode==='celebrate')stopFinale();
 stopMic();stopHold();mode=next;
 $('cloche').classList.remove('reveal');
 if(next==='wish'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   void $('cloche').offsetWidth;
   $('cloche').classList.add('reveal');
 }
 if(mode!=='options')$('tip').textContent=mode==='wish'?'点虎虎或兔兔，一起吹蜡烛':'点小伙伴重播粒子烟花';
 for(const name of ['options','wish','celebrate'])$(name).hidden=name!==mode;
 document.body.classList.toggle('night',mode!=='options');
 document.body.classList.toggle('finale',mode==='celebrate');
 lit=candlePlan().map(()=>mode==='wish');
 $('greeting').innerHTML=mode==='wish'?'闭上眼睛，<em>许个愿吧！</em>':'啃啃宝贝，<em>生日快乐！</em>';
 $('hint').textContent=mode==='options'?'选好装饰，点蛋糕放上去，再点一下就能取下':mode==='wish'?cakeTiers+' 层生日蛋糕，轻点火苗或长按按钮吹灭':'今天的每一颗爱心，都是送给你的。';
 draw();
}
function finishWish(){stage('celebrate');playFinale()}
function blowOne(i){
 if(mode!=='wish'||!lit[i])return;
 puff(i);
 lit[i]=false;
 if(lit.some(Boolean))draw();else finishWish();
}
function helpCake(who){
 const tiger=who==='tiger',friend=$(who);
 friend.style.backgroundPosition=mode==='celebrate'?'100% 100%':mode==='wish'?'50% 50%':'0 100%';
 clearTimeout(friend.resetPose);
 friend.resetPose=setTimeout(()=>friend.style.removeProperty('background-position'),950);
 if(mode==='celebrate'){playFinale();return}
 if(mode==='wish'){blowOne(tiger?lit.indexOf(true):lit.lastIndexOf(true));return}
 const i=tiger?tigerFruit:bunnyDecoration;
 if(i===null)return;
 const occupied=[...stickers,...incoming];
 let best=-1,tx=220,ty=132;
 for(let j=0;j<90;j++){
   const a=Math.random()*2*Math.PI,r=Math.sqrt(Math.random());
   const x=220+123*r*Math.cos(a),y=132+45*r*Math.sin(a);
   const space=Math.min(200,...occupied.map(s=>Math.hypot(x-s.x,2.4*(y-s.y))));
   if(space>best){best=space;tx=x;ty=y}
 }
 const from=friend.getBoundingClientRect(),to=$('cake').getBoundingClientRect();
 const gift=document.createElement('span');gift.className='gift';
 gift.innerHTML='<svg viewBox="-26 -26 52 52">'+icons[i]+'</svg>';
 gift.style.left=from.x+from.width*.5-18+'px';gift.style.top=from.y+from.height*.5-18+'px';document.body.append(gift);
 const target={x:tx,y:ty,i};incoming.add(target);
 const [u,v]=$('model').hidden?[tx/440,ty/350]:giftTarget(tx,ty);
 const dx=to.x+to.width*u-from.x-from.width*.5,dy=to.y+to.height*v-from.y-from.height*.5;
 target.deliver=()=>{
   if(!incoming.delete(target))return;
   gift.remove();add(tx,ty,i);
 };
 if(!gift.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)target.deliver();
 else gift.animate([{transform:'scale(.4)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-76)+'px) rotate(160deg)'},{transform:'translate('+dx+'px,'+dy+'px) rotate(360deg)'}],{duration:490,easing:'ease-in-out'}).onfinish=target.deliver;
}
for(const who of ['tiger','bunny'])$(who).onclick=()=>helpCake(who);
$('relight').onclick=()=>stage('wish');
$('edit').onclick=()=>stage('options');
function startHold(){
 if(hold||mode!=='wish')return;
 const start=performance.now();
 function step(t){
   const fraction=(t-start)/1300;
   $('wish').style.setProperty('--air',fraction);
   if(fraction>=1)extinguish();else hold=requestAnimationFrame(step);
 }
 hold=requestAnimationFrame(step);
}
$('blow').onpointerdown=e=>{e.preventDefault();$('blow').setPointerCapture(e.pointerId);startHold()};
$('blow').onpointerup=$('blow').onpointercancel=$('blow').onlostpointercapture=$('blow').onblur=stopHold;
$('blow').oncontextmenu=e=>e.preventDefault();
$('blow').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();startHold()}};
$('blow').onkeyup=stopHold;
$('mic').onclick=async()=>{
 if(micContext){stopMic();return}
 const token=++requestId;
 try{
   const Ctx=window.AudioContext||window.webkitAudioContext;
   micContext=new Ctx();micContext.resume().catch(()=>{});
   $('mic').textContent='取消吹气';
   $('micStatus').textContent='只在本机检测气流，随时可以取消';
   const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   if(token!==requestId){input.getTracks().forEach(t=>t.stop());return}
   stream=input;
   const analyzer=micContext.createAnalyser();analyzer.fftSize=1024;
   micContext.createMediaStreamSource(stream).connect(analyzer);
   const buf=new Uint8Array(analyzer.fftSize);
   const start=performance.now();let loud=0,baseline=0,samples=0;
   $('micStatus').textContent='先安静一小会儿…';
   function listen(now){
     analyzer.getByteTimeDomainData(buf);
     let energy=0;for(const n of buf)energy+=((n-128)/128)**2;
     const rms=Math.sqrt(energy/buf.length);
     $('wish').style.setProperty('--air',Math.min(1,rms*12));
     if(now-start<700){baseline+=rms;samples++}
     else{
       $('micStatus').textContent='现在朝麦克风吹一口气吧';
       if(rms>Math.max(.035,Math.min(.28,baseline/Math.max(1,samples)*3))){
         if(!loud)loud=now;
         if(now-loud>220){extinguish();return}
       }else loud=0;
     }
     if(now-start>16000){stopMic();$('micStatus').textContent='没检测到吹气，可以长按吹灭哦';return}
     meter=requestAnimationFrame(listen);
   }
   meter=requestAnimationFrame(listen);
 }catch{if(token!==requestId)return;stopMic();$('micStatus').textContent='麦克风不可用，可以长按按钮或点火苗'}
};
stage('options');

// One birthday envelope. Each game contributes its best settled round.
const prizes={base:52,pink:12,gold:39,trap:20};
const matching={pairs:8,perPair:30,target:16,bonus:160,penalty:20};
function memoryBonus(steps){
 const extra=Math.max(0,steps-matching.target);
 return Math.max(0,matching.bonus-extra*matching.penalty);
}
const best={hearts:0,sweets:0,pairs:0};
const walletKey='birthday-best-v3';
function showWallet(){
 const balance='¥'+(prizes.base+best.hearts+best.sweets+best.pairs);
 for(const id of ['balance','total','earned'])$(id).textContent=balance;
 $('breakdown').textContent='保底 '+prizes.base+' + 爱心 '+best.hearts+' + 合虎虎 '+best.sweets+' + 翻翻乐 '+best.pairs;
}
function settle(key,value){
 best[key]=Math.max(best[key],value);
 try{sessionStorage.setItem(walletKey,JSON.stringify(best))}catch{}
 showWallet();
 return best[key];
}
// The three waves share one clock. A dark heart arrives beside its target,
// never across its path. Both are judged when they cross the basket rim.
const waves=[
 {name:'热身',count:12,gap:.73,flight:1.85},
 {name:'加速',count:14,gap:.52,flight:1.35},
 {name:'冲刺',count:18,gap:.395,flight:1.05}
];
const goldSlots=new Set([3,7,11,15,19,24,28,33,38,43]);
const deck=waves.flatMap((wave,level)=>Array(wave.count).fill(level))
 .map((level,i)=>({level,type:goldSlots.has(i)?'gold':'pink'}));
const heartBonus=deck.reduce((sum,card)=>sum+prizes[card.type],0);
const field=$('field'), catcher=$('catcher');
let gameState='ready',clock=0,previous=0,ticker=0,round=[],amount=0,points=0,basketX=.5,aim=.5,direction=0;
const duration=25;
$('rules').textContent='粉心 +¥'+prizes.pink+'　金心 +¥'+prizes.gold+'　黑心 −¥'+prizes.trap;
$('guide').textContent='左右拖动，躲开黑心。三轮越来越快！\n'+duration+' 秒接齐 '+deck.length+' 颗彩心，最高 +¥'+heartBonus;
for(const btn of $('players').children)btn.onclick=()=>{
 for(const other of $('players').children)other.setAttribute('aria-pressed',btn===other);
 const friend=catcher.querySelector('.friend');
 friend.className='friend '+btn.dataset.player;
 friend.setAttribute('aria-label',btn.textContent);
};
function updateScore(){
 $('time').textContent='倒计时 '+Math.ceil(Math.max(0,duration-clock))+'s';
 $('hearts').textContent='♥ '+points+' / '+deck.length;
 $('cash').textContent='本局 +¥'+amount;
}
function moveBasket(){
 const half=catcher.offsetWidth/field.clientWidth/2;
 basketX=Math.max(half,Math.min(1-half,aim));
 catcher.style.transform='translateX('+(basketX*field.clientWidth-catcher.offsetWidth/2)+'px)';
}
function ready(){
 $('live').hidden=true;
 gameState='ready';clock=0;points=0;amount=0;
 $('start').hidden=false;
 $('result').hidden=$('pause').hidden=$('resume').hidden=true;
 $('drops').replaceChildren();updateScore();
}
function beginGame(){
 if(gameState==='playing')return;
 cancelAnimationFrame(ticker);ready();
 gameState='playing';$('start').hidden=true;$('pause').hidden=false;
 aim=.5;direction=0;moveBasket();
 $('live').hidden=false;
 $('wave').textContent='1 / 3　热身';
 let x=.5,arrival=2;
 round=[];
 function drop(type,level,x,drift){
   const node=document.createElement('span');
   node.className='drop '+type;node.textContent='♥';node.hidden=true;
   $('drops').append(node);
   round.push({type,level,x,drift,node,arrival,flight:waves[level].flight,over:false});
 }
 deck.forEach(({type,level},i)=>{
   if(i)arrival+=waves[level].gap;
   const distance=.24+Math.random()*.31;
   const sign=Math.random()<.5?-1:1;
   const target=x+sign*distance;
   x=Math.max(.11,Math.min(.89,target<.11||target>.89?x-sign*distance:target));
   const drift=level?(Math.random()<.5?-1:1)*level*.085:0;
   drop(type,level,x,drift);
   if(level && i%(level===1?3:2)===0){
     drop('trap',level,x+(x>.5?-.32:.32),drift);
   }
 });
 previous=performance.now();ticker=requestAnimationFrame(play);
}
function play(now){
 if(gameState!=='playing')return;
 const dt=Math.min(.1,Math.max(0,(now-previous)/1000));
 previous=now;clock+=dt;
 if(direction)aim=basketX+dt*direction*2.05;
 moveBasket();
 const h=field.clientHeight,w=field.clientWidth,edge=h-44;
 for(const piece of round){
   if(piece.over)continue;
   const {node,x,drift,arrival,flight,type,level}=piece;
   const progress=(clock-arrival)/flight+1;
   if(progress<0)continue;
   node.hidden=false;
   const y=-20+(edge+20)*progress;
   const u=x+drift*Math.sin(Math.PI*Math.min(1,progress));
   node.style.transform='translate('+Math.max(17,Math.min(w-17,u*w))+'px,'+y+'px) translate(-50%,-50%)';
   if(clock<arrival)continue;
   piece.over=true;node.remove();
   const next=waves[level+1];
   if(next && type!=='trap' && round.find(p=>!p.over&&p.type!=='trap')?.level===level+1){
     $('wave').textContent=(level+2)+' / 3　'+next.name;
   }
   if(Math.abs(x-basketX)*w>catcher.offsetWidth*.5+3)continue;
   piece.caught=true;
   const before=amount;
   if(type==='trap'){
     amount=Math.max(0,amount-prizes.trap);
   }else{
     amount+=prizes[type];points++;
   }
   if(!quiet.matches){
     const note=document.createElement('span');
     note.className='catchTip '+type;
     note.style.left=(x*100)+'%';
     note.textContent=amount===before?'小心！':(amount<before?'−':'+')+'¥'+Math.abs(amount-before);
     note.onanimationend=()=>note.remove();
     $('drops').append(note);
   }
   const basket=catcher.querySelector('.basket');
   if(basket.animate&&!quiet.matches)basket.animate(type==='trap'
     ?[{background:'#534164'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'none'}]
     :[{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:220});
 }
 updateScore();
 if(clock>=duration){
   $('live').hidden=true;gameState='result';settle('hearts',amount);$('drops').replaceChildren();$('pause').hidden=true;
   $('result').hidden=false;$('packet').hidden=false;
   $('heartNext').hidden=$('reward').hidden=true;
   $('summary').textContent='接到了 '+points+' 颗爱心，拆开你的生日红包吧！';
   $('packet').focus({preventScroll:true});return;
 }
 ticker=requestAnimationFrame(play);
}
function pauseGame(){
 if(gameState!=='playing')return;
 gameState='paused';direction=0;cancelAnimationFrame(ticker);
 $('pause').hidden=true;$('resume').hidden=false;
}
$('pause').onclick=pauseGame;
$('resume').onclick=()=>{
 if(gameState!=='paused')return;
 gameState='playing';previous=performance.now();$('pause').hidden=false;$('resume').hidden=true;
 ticker=requestAnimationFrame(play);
};
$('packet').onclick=()=>{
 $('packet').hidden=true;$('reward').hidden=$('heartNext').hidden=false;
 const gold=round.filter(p=>p.caught&&p.type==='gold').length;
 const traps=round.filter(p=>p.caught&&p.type==='trap').length;
 $('summary').textContent=(amount===heartBonus?'完美通关！':'本局 +¥'+amount)+'\n粉心 × '+(points-gold)+'　金心 × '+gold+'　黑心 × '+traps;
 shower();
};
$('go').onclick=beginGame;
$('retry').onclick=ready;
field.onpointerdown=e=>{
 if(gameState!=='playing')return;
 field.setPointerCapture(e.pointerId);
 aim=(e.clientX-field.getBoundingClientRect().left)/field.clientWidth;
};
field.onpointermove=e=>{
 if(gameState==='playing'&&field.hasPointerCapture(e.pointerId))aim=(e.clientX-field.getBoundingClientRect().left)/field.clientWidth;
};
window.addEventListener('keydown',e=>{
 if(gameState!=='playing')return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();direction=e.key==='ArrowLeft'?-1:1}
 if(e.key==='Escape')pauseGame();
});
window.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))direction=0});
function leaveGame(){stopMic();stopHold();pauseGame();pauseTower()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveGame()});
window.addEventListener('pagehide',leaveGame);
window.addEventListener('blur',leaveGame);
function activity(page){
 if(!$(page).hidden)return;
 for(const gift of incoming)gift.deliver();
 if(mode==='celebrate')stopFinale();
 leaveGame();$('confetti').replaceChildren();
 for(const [section,tab] of [['bakery','bakeTab'],['game','playTab'],['merge','mergeTab'],['pairs','pairsTab'],['stack','stackTab']]){
   $(section).hidden=section!==page;$(tab).setAttribute('aria-pressed',section===page);
 }
 document.body.classList.toggle('night',page==='bakery'&&mode!=='options');
 document.body.classList.toggle('finale',page==='bakery'&&mode==='celebrate');
 $('wallet').hidden=page!=='game'&&page!=='merge'&&page!=='pairs';
 if(page==='pairs')warmAlbum();
 if(page==='stack')previewTower();
 if(page==='game')moveBasket();
 if(page==='bakery')render3D?.();
}
$('bakeTab').onclick=()=>activity('bakery');
$('playTab').onclick=$('continue').onclick=()=>activity('game');
$('mergeTab').onclick=$('goMerge').onclick=$('toMerge').onclick=()=>activity('merge');
ready();

function selectCandle(){
 const input=$('digits');
 input.value=input.value.replace(/[^0-9]/g,'').slice(0,4);
 candleText=input.value||'♥';
 $('love').setAttribute('aria-pressed',!input.value);
}
$('digits').oninput=selectCandle;
$('love').onclick=()=>{$('digits').value='';selectCandle()};
$('digits').onkeydown=e=>{if(e.key==='Enter'){$('digits').blur();$('toStack').click()}};
selectCandle();
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
for(let i=0;i<42;i++){
 const mote=document.createElement('i');
 mote.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*86+'%;width:'+(4+Math.random()**2*48)+'px;animation-delay:-'+Math.random()*9+'s;opacity:'+(Math.random()*.38+.14);
 $('bokeh').append(mote);
}
function puff(i){
 if(quiet.matches)return;
 const candle=candlePlan()[i];
 const box=$('cake').getBoundingClientRect();
 let u,v;
 if($('model').hidden){
   const flame=$('cake').querySelector('[data-wick="'+i+'"]')?.getBoundingClientRect();
   if(!flame||!box.width||!box.height)return;
   u=(flame.left+flame.width/2-box.left)/box.width;
   v=(flame.top+flame.height/2-box.top)/box.height;
 }
 else [u,v]=giftTarget(candle.x/.94+220,132,tierPlan().topHeight+(84-candle.top)*candle.scale+15);
 for(let j=0;j<4;j++){
   const p=document.createElement('i');
   p.className='smoke';
   p.style.cssText='left:'+(box.x+u*box.width)+'px;top:'+(box.y+v*box.height)+'px;animation-delay:'+j*.075+'s;--curl:'+(j%2?-20:18)+'px';
   p.onanimationend=()=>p.remove();document.body.append(p);
 }
}
function extinguish(){
 lit.forEach((v,i)=>{if(v)puff(i)});
 finishWish();
}
let fireworksFrame;
function fireworkShow(){
 if(quiet.matches)return;
 cancelAnimationFrame(fireworksFrame);
 const canvas=$('fireworks'),ctx=canvas.getContext('2d');
 const w=innerWidth,h=innerHeight,dpr=Math.min(1.5,devicePixelRatio||1);
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
 const start=performance.now();
 const sparks=[];
 for(let j=0;j<10;j++){
   const x=w*(j%2?.72+Math.random()*.22:.06+Math.random()*.22), y=h*(.12+Math.random()*.4);
   const color=['#ffdfa5','#ffe7a5','#f6ac73','#fff6cd','#ffc767'][j%5];
   for(let k=0;k<58;k++){
     const a=k*2.4,speed=(.45+.55*Math.random())*Math.min(w*.43,256);
     sparks.push({x,y,dx:speed*Math.cos(a),dy:speed*Math.sin(a),color,at:j*.36+Math.random()*.06,life:.8+Math.random()*.65});
   }
 }
 function animate(now){
   ctx.clearRect(0,0,w,h);
   const elapsed=(now-start)/1000;
   if(elapsed>5||!document.body.classList.contains('finale'))return;
   ctx.globalCompositeOperation='lighter';
   for(const s of sparks){
     const age=elapsed-s.at;
     if(age<0||age>s.life)continue;
     const dist=1-Math.exp(-age*1.85),prev=1-Math.exp(-Math.max(0,age-.05)*1.85);
     ctx.globalAlpha=(1-age/s.life)**1.3;
     ctx.beginPath();ctx.strokeStyle=s.color;ctx.lineWidth=1.9;
     ctx.moveTo(s.x+s.dx*prev,s.y+s.dy*prev+37*age*age);
     ctx.lineTo(s.x+s.dx*dist,s.y+s.dy*dist+37*age*age+1);ctx.stroke();
   }
   fireworksFrame=requestAnimationFrame(animate);
 }
 fireworksFrame=requestAnimationFrame(animate);
}
