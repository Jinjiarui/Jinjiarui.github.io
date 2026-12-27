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
const sweets=['草莓','蓝莓','星星'];
const fruits=[
 '<path d="M0 22C-6 22-22 1-17-10C-12-21 11-21 17-10C22 0 6 22 0 22" fill="#f25355" stroke="#c64440" stroke-width="2"/><path d="M0-14Q-9-26-16-18L-8-14L-12-8L0-12L10-8L8-15L16-17Q9-23 2-18L1-23H-3Z" fill="#75a752"/><path d="M-10-4v1M0-5v1M10-4v1M-5 5v1M5 5v1M0 13v1" stroke="#ffe5a7" stroke-linecap="round" stroke-width="3"/>',
 '<circle r="17" fill="#6972ac" stroke="#494d87" stroke-width="2"/><path d="M-8-7l6 2 5-5 1 7 6 3-7 2-3 6-3-6-7-2 5-2Z" fill="#414377"/><ellipse cx="-9" cy="-10" rx="5" ry="3" fill="#c5cdff" transform="rotate(-20)"/>',
 '<path d="M0-21L7-8 21-5 11 5 13 19 0 13-13 19-11 5-21-5-7-8Z" fill="#ffd556" stroke="#eb9c3c" stroke-width="3" stroke-linejoin="round"/><path d="M-9-3l6-1 3-6" stroke="#fff4bb" stroke-width="3" fill="none" stroke-linecap="round"/>'
];
const fruit=(i,x,y,s=1,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+fruits[i]+'</g>';
const dollop='<path d="M-16 4C-16-8-2-7-2-21C2-13 17-8 16 5C15 18-16 18-16 4" fill="#fffdf1" stroke="#f3d8c1" stroke-width="1.8"/><path d="M-2-15Q7-7-3 0T0 13Q-16 10-8 0Z" fill="#ffe6ce"/>';
let flavor=0,topping=0,mode='options',lit=[],stickers=[],historyStack=[],render3D,giftTarget;
const incoming=new Set();
function defaultFruit(){
 return [[109,137,-26],[155,109,-14],[217,99,9],[281,109,21],[331,137,29],[271,168,22],[151,167,-25]].map(([x,y,a])=>({i:topping,x,y,a}));
}
stickers=defaultFruit();
function choose(group,items,cb){
 items.forEach((name,i)=>{
   const btn=document.createElement('button');
   const icon=group==='flavors'?'<ellipse cy="14" rx="22" ry="5" fill="#ebd3b3"/><rect x="-17" y="-10" width="34" height="23" rx="5" fill="'+flavors[i][4]+'"/><rect x="-17" y="1" width="34" height="5" fill="#fff0de"/><path d="M-19-3Q-19-16 0-16T19-3Q14 5 9-2T0-2T-9-2T-19-3" fill="'+flavors[i][2]+'"/><circle cy="-15" r="6" fill="'+flavors[i][3]+'"/>':fruits[i];
   btn.innerHTML='<svg viewBox="-26 -26 52 52" aria-hidden="true">'+icon+'</svg>'+name;
   btn.setAttribute('aria-pressed',i===0);
   btn.onclick=()=>{cb(i);draw()};
   $(group).append(btn);
 });
}
choose('flavors',flavors.map(f=>f[0]),i=>flavor=i);
function remember(){historyStack.push({stickers:stickers.slice(),topping});if(historyStack.length>50)historyStack.shift()}
choose('toppings',sweets,i=>{topping=i});
$('clear').onclick=()=>{remember();stickers=[];draw()};
$('undo').onclick=()=>{if(historyStack.length){({stickers,topping}=historyStack.pop());draw()}};
function add(x,y,i=topping){
 if(stickers.length>=36){$('hint').textContent='装饰放满啦，点一下已有的装饰可以拿掉';return}
 remember();stickers.push({i,x,y,a:Math.random()*54-27});draw();
}
const oval=(x,y,w,h,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill+'"/>';
function band(top,bottom,color){
 return '<path fill="'+color+'" d="M57 '+top+'v'+(bottom-top)+'a163 63 0 0 0 326 0v-'+(bottom-top)+'a163 63 0 0 1-326 0Z"/>';
}
function draw(){
 if(mode==='options' && stickers.length<36)$('hint').textContent=$('model').hidden?'选好装饰，点蛋糕放上去，再点一下就能取下':'左右滑动旋转蛋糕，轻点添加或取下装饰';
 const [,light,base,dark,crumb,edge]=flavors[flavor];
 for(const [id,active] of [['flavors',flavor],['toppings',topping]])Array.from($(id).querySelectorAll('button')).forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
 $('undo').disabled=!historyStack.length;$('clear').disabled=!stickers.length;
 let svg='<defs><linearGradient id="icing" x2="0" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient><linearGradient id="shade"><stop stop-color="#842915" stop-opacity=".17"/><stop offset=".35" stop-color="#fff" stop-opacity=".07"/><stop offset=".66" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#722500" stop-opacity=".22"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffe079" stop-opacity=".85"/><stop offset="1" stop-color="#ffbc41" stop-opacity="0"/></radialGradient></defs>';
 svg+=oval(220,275,201,68,'#87492324')+oval(220,262,202,74,'#cd9775')+oval(220,256,202,74,'#fff8e6')+oval(220,255,190,66,'#f3ceb0')+oval(220,254,186,63,'#ffefdf');
 svg+=oval(220,243,164,63,edge)+band(133,241,crumb)+band(133,210,'#fff1da')+band(133,192,crumb)+band(133,241,'url(#shade)');
 for(let i=0;i<11;i++){
  const x=68+i*30,y=196+63*Math.sqrt(1-((x-220)/163)**2);
  svg+=oval(x,y,7.5,6.3,dark)+oval(x-2,y-2,2.3,1.6,light);
 }
 svg+=band(132,158,base);
 for(let i=0;i<13;i++){
   const x=68+i*25.3,y=151+63*Math.sqrt(1-((x-220)/163)**2);
   svg+=oval(x,y,i===0||i===12?11:15,12+7*(i%3),base);
 }
 svg+=oval(220,137,166,66,dark)+oval(220,133,166,66,'url(#icing)')+oval(220,132,151,54,light);
 for(let i=0;i<14;i++){
   let a=i*Math.PI/7;
   svg+='<g transform="translate('+(220+140*Math.cos(a))+' '+(130+49*Math.sin(a))+') scale(.88)">'+dollop+'</g>';
 }
 for(let i=0;i<11;i++){
   let x=80+28*i,y=239+60*Math.sqrt(1-((x-220)/163)**2);
   svg+='<g transform="translate('+x+' '+y+') scale(.82)">'+dollop+'</g>';
 }
 if(mode==='options')svg+='<ellipse class="hit" cx="220" cy="132" rx="164" ry="65" fill="transparent" tabindex="0" role="button" aria-label="加装饰"/>';
 stickers.forEach(({i,x,y,a},j)=>{svg+='<g data-id="'+j+'" style="cursor:pointer">'+oval(x,y+10,16,6,'#9e47322a')+fruit(i,x,y,1,a)+'</g>'});
 if(mode!=='options'){
   [161,220,279].forEach((x,i)=>{
     const y=i===1?130:142,h=i===1?86:65;
     svg+='<g transform="translate('+x+' '+(y-h)+')">'+oval(0,h,13,5,'#72312433')+'<rect x="-8" y="0" width="16" height="'+h+'" rx="5" fill="'+['#de636c','#ffbc46','#779ac7'][i]+'"/>';
     for(let j=10;j<h-3;j+=15)svg+='<path d="M-8 '+(j+4)+'l16-9" stroke="#fff9ed" stroke-width="6"/>';
     svg+='<path d="M0 0v-11" stroke="#633531" stroke-width="3" stroke-linecap="round"/>';
     if(lit[i])svg+='<g class="flame" data-wick="'+i+'" tabindex="0" aria-label="吹灭第'+(i+1)+'支蜡烛" role="button">'+oval(0,-22,46,46,'url(#glow)')+'<g class="wick"><path d="M0-8C-21-10-5-33 1-42C3-32 21-11 0-8" fill="#ff9b24" stroke="#ffe472" stroke-width="2"/>'+oval(0,-17,5,8,'#fffad5')+'</g><circle r="24" cy="-19" fill="transparent"/></g>';
     svg+='</g>';
   });
 }
 $('cake').innerHTML=svg;
 render3D?.();
}
$('cake').onclick=e=>{
 const el=e.target.closest('[data-wick],[data-id],.hit');
 if(!el)return;
 if(mode==='wish' && el.dataset.wick!==undefined){blowOne(+el.dataset.wick);return}
 if(mode!=='options')return;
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
   bit.style.cssText='background:'+colors[i%5]+';left:'+Math.random()*100+'%;--drift:'+(Math.random()-.5)*240+'px;animation-duration:'+(1.7+Math.random()*1.8)+'s;animation-delay:'+Math.random()*.65+'s';
   bit.onanimationend=()=>bit.remove();layer.append(bit);
 }
}
let hold=0,stream,micContext,meter=0,requestId=0;
function stopMic(){
 requestId++;cancelAnimationFrame(meter);
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 if(micContext)micContext.close().catch(()=>{});micContext=null;
 $('mic').textContent='对着手机吹气';$('micStatus').textContent='';
}
function stopHold(){
 cancelAnimationFrame(hold);hold=0;$('blow').style.removeProperty('--progress');
}
function stage(next){
 stopMic();stopHold();mode=next;
  $('tip').textContent=mode==='options'?'点虎虎递水果，点兔兔撒星星':mode==='wish'?'点虎虎或兔兔，一起吹蜡烛':'点小伙伴，再撒一把彩纸';
 for(const name of ['options','wish','celebrate'])$(name).hidden=name!==mode;
 document.body.classList.toggle('night',mode==='wish');
 lit=[0,1,2].map(()=>mode==='wish');
 $('greeting').innerHTML=mode==='wish'?'闭上眼睛，<em>许个愿吧！</em>':'啃啃宝贝，<em>生日快乐！</em>';
 $('hint').textContent=mode==='options'?'选好装饰，点蛋糕放上去，再点一下就能取下':mode==='wish'?'点灭火苗，或长按下方按钮一口气吹灭':'今天的每一颗爱心，都是送给你的。';
 draw();
}
function finishWish(){stage('celebrate');shower()}
function blowOne(i){
 if(mode!=='wish'||!lit[i])return;
 lit[i]=false;
 if(lit.some(Boolean))draw();else finishWish();
}
function helpCake(who){
 const tiger=who==='tiger',friend=$(who);
 friend.style.backgroundPosition=mode==='celebrate'?'100% 100%':mode==='wish'?'50% 50%':'0 100%';
 clearTimeout(friend.resetPose);
 friend.resetPose=setTimeout(()=>friend.style.removeProperty('background-position'),950);
 if(mode==='celebrate'){shower();return}
 if(mode==='wish'){blowOne(tiger?lit.indexOf(true):lit.lastIndexOf(true));return}
 const occupied=[...stickers,...incoming];
 const i=tiger?(occupied.filter(s=>s.i!==2).length%2):2;
 let best=-1,tx=220,ty=132;
 for(let j=0;j<90;j++){
   const a=Math.random()*2*Math.PI,r=Math.sqrt(Math.random());
   const x=220+123*r*Math.cos(a),y=132+45*r*Math.sin(a);
   const space=Math.min(200,...occupied.map(s=>Math.hypot(x-s.x,2.4*(y-s.y))));
   if(space>best){best=space;tx=x;ty=y}
 }
 const from=friend.getBoundingClientRect(),to=$('cake').getBoundingClientRect();
 const gift=document.createElement('span');gift.className='gift';
 gift.innerHTML='<svg viewBox="-26 -26 52 52">'+fruits[i]+'</svg>';
 gift.style.left=from.x+from.width*.5-18+'px';gift.style.top=from.y+from.height*.5-18+'px';document.body.append(gift);
 const target={x:tx,y:ty,i};incoming.add(target);
 const [u,v]=$('model').hidden?[tx/440,ty/350]:giftTarget(tx,ty);
 const dx=to.x+to.width*u-from.x-from.width*.5,dy=to.y+to.height*v-from.y-from.height*.5;
 const placeGift=()=>{incoming.delete(target);gift.remove();if(mode==='options'&&!$('bakery').hidden)add(tx,ty,i)};
 if(!gift.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)placeGift();
 else gift.animate([{transform:'scale(.4)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-76)+'px) rotate(160deg)'},{transform:'translate('+dx+'px,'+dy+'px) rotate(360deg)'}],{duration:490,easing:'ease-in-out'}).onfinish=placeGift;
}
for(const who of ['tiger','bunny'])$(who).onclick=()=>helpCake(who);
$('light').onclick=$('relight').onclick=()=>stage('wish');
$('edit').onclick=()=>stage('options');
function startHold(){
 if(hold||mode!=='wish')return;
 const start=performance.now();
 function step(t){
   const fraction=(t-start)/1300;
   $('blow').style.setProperty('--progress',fraction*100+'%');
   if(fraction>=1)finishWish();else hold=requestAnimationFrame(step);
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
     if(now-start<700){baseline+=rms;samples++}
     else{
       $('micStatus').textContent='现在朝麦克风吹一口气吧';
       if(rms>Math.max(.035,Math.min(.28,baseline/Math.max(1,samples)*3))){
         if(!loud)loud=now;
         if(now-loud>220){finishWish();return}
       }else loud=0;
     }
     if(now-start>16000){stopMic();$('micStatus').textContent='没检测到吹气，可以长按吹灭哦';return}
     meter=requestAnimationFrame(listen);
   }
   meter=requestAnimationFrame(listen);
 }catch{if(token!==requestId)return;stopMic();$('micStatus').textContent='麦克风不可用，可以长按按钮或点火苗'}
};
stage('options');

// The entire payout comes from the finite set of hearts in a round.
const prizes={base:52,pink:39,gold:80};
const goldSlots=new Set([3,7,11,15,18,21,24]);
const deck=Array.from({length:25},(_,i)=>goldSlots.has(i)?'gold':'pink');
const jackpot=deck.reduce((sum,type)=>sum+prizes[type],prizes.base);
const field=$('field'), catcher=$('catcher');
let gameState='ready',clock=0,previous=0,ticker=0,round=[],amount=prizes.base,points=0,basketX=.5,aim=.5,direction=0;
const duration=25;
$('rules').textContent='保底 ¥'+prizes.base+'　粉心 +¥'+prizes.pink+'　金心 +¥'+prizes.gold;
$('guide').textContent='选个小伙伴，左右拖动接爱心\n'+duration+' 秒内接住全部 '+deck.length+' 颗，能拿到 ¥'+jackpot;
for(const btn of $('players').children)btn.onclick=()=>{
 for(const other of $('players').children)other.setAttribute('aria-pressed',btn===other);
 const friend=catcher.querySelector('.friend');
 friend.className='friend '+btn.dataset.player;
 friend.setAttribute('aria-label',btn.textContent);
};
function updateScore(){
 $('time').textContent='倒计时 '+Math.ceil(Math.max(0,duration-clock))+'s';
 $('hearts').textContent='♥ '+points+' / '+deck.length;
 $('cash').textContent='¥'+amount;
}
function moveBasket(){
 const half=catcher.offsetWidth/field.clientWidth/2;
 basketX=Math.max(half,Math.min(1-half,aim));
 catcher.style.transform='translateX('+(basketX*field.clientWidth-catcher.offsetWidth/2)+'px)';
}
function ready(){
 gameState='ready';clock=0;points=0;amount=prizes.base;
 $('start').hidden=false;
 $('result').hidden=$('pause').hidden=$('resume').hidden=true;
 $('drops').replaceChildren();updateScore();
}
function beginGame(){
 if(gameState==='playing')return;
 cancelAnimationFrame(ticker);ready();
 gameState='playing';$('start').hidden=true;$('pause').hidden=false;
 aim=.5;direction=0;moveBasket();
 let x=.5;
 round=deck.map((type,i)=>{
   const speed=i/(deck.length-1);
   const delta=(.19+Math.random()*.26)*(Math.random()<.5?-1:1);
   x+=x+delta>.875||x+delta<.125?-delta:delta;
   x=Math.max(.125,Math.min(.875,x));
   const node=document.createElement('span');
   node.className='drop '+type;node.textContent='♥';node.hidden=true;$('drops').append(node);
   const arrival=2.55+i*(duration-3.1)/(deck.length-1);
   return {type,x,node,arrival,flight:2.4-1.08*speed,over:false};
 });
 previous=performance.now();ticker=requestAnimationFrame(play);
}
function play(now){
 if(gameState!=='playing')return;
 const dt=Math.min(.1,Math.max(0,(now-previous)/1000));
 previous=now;clock+=dt;
 if(direction)aim=Math.max(0,Math.min(1,aim+dt*direction*1.06));
 moveBasket();
 const h=field.clientHeight,w=field.clientWidth,edge=h-44;
 for(const piece of round){
   if(piece.over)continue;
   const {node,x,arrival,flight,type}=piece;
   const progress=(clock-arrival)/flight+1;
   if(progress<0)continue;
   node.hidden=false;
   const y=-20+(edge+20)*progress;
   node.style.transform='translate('+(x*w)+'px,'+y+'px) translate(-50%,-50%)';
   if(y>=edge-36 && y<=edge+18 && Math.abs(x-basketX)*w<catcher.offsetWidth*.5+10){
     piece.over=true;piece.caught=true;node.remove();amount+=prizes[type];points++;
     if(catcher.animate)catcher.querySelector('.basket').animate([{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:230});
   }else if(y>h+24){piece.over=true;node.remove()}
 }
 updateScore();
 if(clock>=duration){
   gameState='result';$('drops').replaceChildren();$('pause').hidden=true;
   $('result').hidden=false;$('packet').hidden=false;
   $('retry').hidden=$('reward').hidden=true;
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
 $('packet').hidden=true;$('reward').hidden=$('retry').hidden=false;
 const gold=round.filter(p=>p.caught&&p.type==='gold').length;
 $('summary').textContent=(points===deck.length?'全部接住啦！':'接到了 '+points+' 颗爱心')+'\n保底 ¥'+prizes.base+' + 粉心 × '+(points-gold)+' + 金心 × '+gold;
 $('total').textContent='¥'+amount;shower();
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
function leaveGame(){stopMic();stopHold();pauseGame()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveGame()});
window.addEventListener('pagehide',leaveGame);
window.addEventListener('blur',pauseGame);
function showGame(on){
 leaveGame();$('bakery').hidden=on;$('game').hidden=!on;
 $('bakeTab').setAttribute('aria-pressed',!on);$('playTab').setAttribute('aria-pressed',on);
 document.body.classList.toggle('night',!on && mode==='wish');
 if(on)moveBasket();
 else render3D?.();
}
$('bakeTab').onclick=()=>showGame(false);
$('playTab').onclick=$('continue').onclick=()=>showGame(true);
ready();
