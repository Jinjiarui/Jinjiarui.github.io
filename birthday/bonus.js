// Matching pays once per completed round. Stacking only sets the cake height.
$('pairsTab').onclick=$('toPairs').onclick=()=>activity('pairs');
$('stackTab').onclick=$('toStack').onclick=()=>activity('stack');
$('toBakery').onclick=()=>activity('bakery');
$('light').onclick=()=>{
 if(layers.length<2||fall)return;
 cakeTiers=layers.length-1;
 activity('bakery');
 stage('wish');
};
function record(key,score,better){
 try{
   const previous=Number(sessionStorage.getItem(key));
   if(previous&&(!score||better(previous,score)===previous))return previous;
   if(score)sessionStorage.setItem(key,score);
 }catch{}
 return score;
}
(()=>{
 const grid=$('cards'),bestKey='birthday-pairs';
 let first=null,delay=null,pending=[],turns,found,best=record(bestKey,0,Math.min);
 const {pairs,perPair,target,bonus,penalty}=matching;
 $('pairRules').textContent='每对 +¥'+perPair+'，'+target+' 步内集齐再奖 ¥'+bonus+'，最高 ¥'+pairMax;
 function stats(){
   $('moves').textContent=turns+' 步';
   $('paired').textContent='配对 '+found+' / '+pairs;
   const speed=memoryBonus(turns);
   $('pairCash').textContent='本局 +¥'+(found*perPair+(found===pairs?speed:0));
   $('pairBonus').textContent=(found===pairs?'步数奖励 ':'可获步数奖 ')+'¥'+speed;
   $('pairBest').textContent='最佳 '+(best?best+' 步':'—');
 }
 function flip(card,up){
   card.classList.toggle('up',up);
   card.setAttribute('aria-label','第 '+card.dataset.place+' 张，'+(up?faces[card.dataset.face][0]:'未翻开'));
 }
 function conceal(){
   clearTimeout(delay);
   pending.forEach(card=>flip(card,false));pending=[];
 }
 function reveal(card){
   if(card.classList.contains('up'))return;
   conceal();
   flip(card,true);
   if(!first){first=card;return}
   const other=first;
   first=null;turns++;
   if(other.dataset.face===card.dataset.face){
     found++;
     for(const c of [other,card]){c.classList.add('matched');c.disabled=true}
     $('pairStatus').textContent=faces[card.dataset.face][0]+' 配对成功，+¥'+perPair+'！';
     if(found===pairs){
       $('toBakery').hidden=false;
       best=record(bestKey,turns,Math.min);
       const payout=found*perPair+memoryBonus(turns);
       const bestPrize=settle('pairs',payout);
       $('pairStatus').textContent=(payout===pairMax?'满分！':'集齐啦！')+'本局 +¥'+payout+(payout<bestPrize?'，保留最佳 ¥'+bestPrize:'，已计入红包 ♡');
       shower();
     }
   }else{
     $('pairStatus').textContent='记住它们的位置哦';
     pending=[card,other];delay=setTimeout(conceal,680);
   }
   stats();
 }
 function shuffle(){
   conceal();first=null;turns=found=0;$('toBakery').hidden=true;
   const choices=Object.keys(faces).slice(0,pairs);
   const pack=choices.concat(choices);
   for(let i=pack.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [pack[i],pack[j]]=[pack[j],pack[i]];
   }
   grid.replaceChildren();
   pack.forEach((n,i)=>{
     const card=document.createElement('button');
     card.dataset.face=n;card.dataset.place=i+1;
     card.innerHTML='<span class="back" aria-hidden="true"><svg viewBox="0 0 60 54"><path fill="#fff5d8" d="M30 48C26 46 6 33 6 19C6 5 22 2 30 13C38 2 54 5 54 19C54 33 34 46 30 48Z"/><path fill="none" stroke="#ffd09e" stroke-width="4" stroke-linecap="round" d="M14 19Q15 13 20 14"/></svg></span><span class="front" aria-hidden="true">'+portraits[n]+'</span>';
     card.onclick=()=>reveal(card);flip(card,false);grid.append(card);
   });
   stats();$('pairStatus').textContent='翻两张算一步，超过 '+target+' 步每步少奖 ¥'+penalty+'，集齐结算';
 }
 $('shuffle').onclick=shuffle;shuffle();
})();

const tower=$('tower'),pan=$('kitchen').getContext('2d');
const frost=['#ff9eaf','#a0c983','#b78066','#bc9ee4','#ffc567'];
let stackState='ready',layers=[],phase=0,chain=0,frame=0,lastFrame=0,fragment=null,fall=0;
let tallest=record('birthday-tower',0,Math.max);
function layer(x,w,y,i){
 const c=pan;
 const tint=frost[i%frost.length];
 const radius=Math.min(w/8,8);
 const fill=(top,h,color)=>{
   c.fillStyle=color;c.beginPath();if(c.roundRect)c.roundRect(x,top,w,h,Math.min(radius,h/2));else c.rect(x,top,w,h);c.fill();
 };
 fill(y,26,'#b96949');fill(y,23,'#f2bb79');fill(y+11,6,'#fff3d8');
 fill(y,10,tint);fill(y-2,6,'#fff2dc');
 const count=Math.floor(w/18);
 for(let j=0;j<count;j++){
   const u=x+(j+.5)*w/count;
   c.fillStyle=tint;c.beginPath();c.arc(u,y+8,3+j%3,0,Math.PI*2);c.fill();
   c.fillStyle='#fffcf1';c.beginPath();c.arc(u,y+2,2,0,Math.PI*2);c.fill();
 }
}
function moving(){
 const w=layers[layers.length-1].w;
 return {x:10+(380-w)*(1-Math.cos(phase))/2,w};
}
function paintStack(){
 const c=pan;
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,400,410);
 const base=340+Math.max(0,layers.length-10)*24;
 c.fillStyle='#cc8a69';c.beginPath();c.ellipse(200,base+29,168,15,0,0,Math.PI*2);c.fill();
 c.fillStyle='#fff8e9';c.beginPath();c.ellipse(200,base+23,170,16,0,0,Math.PI*2);c.fill();
 // Index zero is the serving tray. Only successful drops count as cake.
 c.fillStyle='#f3c480';c.fillRect(layers[0].x,base,layers[0].w,9);
 layers.forEach(({x,w},i)=>{if(i>0&&base-i*24<=410)layer(x,w,base-i*24,i)});
 const last=layers[layers.length-1],y=base-layers.length*24;
 if(stackState!=='over'){
   const {x,w}=moving();
   c.strokeStyle='#ac615471';c.setLineDash([4,5]);
   for(const edge of [last.x,last.x+last.w]){
     c.beginPath();c.moveTo(edge,77);c.lineTo(edge,y+20);c.stroke();
   }
   c.setLineDash([]);layer(x,w,41+(y-41)*fall*fall,layers.length);
 }
 if(fragment){
   const {x,w,t,sign,level,top}=fragment;
   c.save();c.translate(x+w/2+sign*t*54,top+700*t*t);c.rotate(sign*t*3);
   layer(-w/2,w,0,level);c.restore();
 }
}
function towerLoop(now){
 const dt=Math.min(.05,(now-lastFrame)/1000);
 lastFrame=now;frame=0;
 if(fragment){fragment.t+=dt;if(fragment.t>.8)fragment=null}
 if(stackState==='running'){
   if(fall>0){
     fall+=dt/.24;
     if(fall>=1){fall=0;landLayer()}
   }else phase+=dt*Math.min(5.1,2+layers.length*.21);
 }
 paintStack();
 if(stackState==='running'||fragment)frame=requestAnimationFrame(towerLoop);
}
function towerStats(){
 const n=layers.length-1;
 $('floors').textContent='已叠 '+n+' 层';
 $('light').hidden=!n;
 $('light').disabled=!!fall;
 $('light').textContent='用 '+n+' 层许愿 →';
 $('streak').textContent=chain?'完美 × '+chain:'对准虚线';
 $('high').textContent='最佳 '+tallest+' 层';
}
function newTower(){
 layers=[{x:96,w:208}];chain=0;phase=0;fragment=null;fall=0;
 towerStats();paintStack();
}
function pauseTower(){
 if(stackState!=='running')return;
 stackState='paused';cancelAnimationFrame(frame);frame=0;
 $('dropLayer').textContent='继续叠蛋糕';
}
function previewTower(){
 if(!layers.length)newTower();
 $('stackStatus').textContent=stackState==='ready'?'连续对齐三次，蛋糕加宽一圈':$('stackStatus').textContent;
}
function placeLayer(){
 const status=$('stackStatus'),button=$('dropLayer');
 if(stackState!=='running'){
   if(stackState==='over')newTower();
   stackState='running';lastFrame=performance.now();
   button.textContent='落下蛋糕';status.textContent='看准时机，点蛋糕也能落下';
   if(!frame)frame=requestAnimationFrame(towerLoop);
   return;
 }
 if(fall)return;
 if(quiet.matches)landLayer();
 else {fall=.001;$('light').disabled=true}
}
function landLayer(){
 const status=$('stackStatus'),button=$('dropLayer');
 const prior=layers[layers.length-1],piece=moving();
 const delta=piece.x-prior.x;
 const exact=Math.abs(delta)<=Math.min(7,prior.w*.14);
 let x=Math.max(piece.x,prior.x),w=prior.w-Math.abs(delta);
 chain=exact?chain+1:0;
 if(exact){
   const expanded=chain%3===0;
   w=expanded?Math.min(230,prior.w+22):prior.w;
   x=Math.max(10,Math.min(390-w,prior.x-(w-prior.w)/2));
   status.textContent=expanded?'三连完美，奶油加宽！':'完美对齐 ♡';
   fragment=null;
 }else{
   fragment={t:0,x:delta<0||w<=0?piece.x:prior.x+prior.w,w:Math.min(Math.abs(delta),piece.w),sign:Math.sign(delta),top:340-Math.min(10,layers.length)*24,level:layers.length};
   status.textContent='剩下 '+Math.max(0,Math.round(w/208*100))+'% 宽度';
 }
 if(w<1){
   stackState='over';button.textContent='再来一次';
   status.textContent='叠了 '+(layers.length-1)+' 层！可以许愿啦，也可以再挑战一次';
 }else{
   layers.push({x,w});phase=layers.length%2?0:Math.PI;
   tallest=record('birthday-tower',layers.length-1,Math.max);
   if(layers.length===13){shower();status.textContent='十二层生日蛋糕！继续挑战纪录吧'}
 }
 towerStats();paintStack();
}
tower.onclick=$('dropLayer').onclick=placeLayer;
