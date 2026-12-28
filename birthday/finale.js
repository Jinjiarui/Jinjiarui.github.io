// A single 3D cloud travels from the cake through a burst into the greeting.
// Project into a transparent canvas so the same animation works without WebGL.
const dust=$('stardust');
let particleFrame=0;
function stopFinale(){
 cancelAnimationFrame(particleFrame);
 cancelAnimationFrame(fireworksFrame);
 dust.hidden=$('replay').hidden=$('backCake').hidden=true;
 document.body.classList.remove('starlit');
 $('model').inert=$('cake').inert=false;
 $('confetti').replaceChildren();
 $('fireworks').width=1;
 if(mode==='celebrate')$('greeting').innerHTML='啃啃宝贝，<em>生日快乐！</em>';
}
function tierCloud(){
 const points=[];
 const plan=tierPlan();
 const tiers=[...plan.lower,{r:158,y:0}];
 for(const {r,y} of tiers){
   const radius=r*plan.scale,base=y*plan.scale,height=(y===0?plan.topHeight:plan.height)*plan.scale;
   for(let j=0;j<5400/tiers.length;j++){
     const angle=Math.random()*Math.PI*2;
     const v=j%4===0?0:j%4===1?1:Math.random();
     points.push([radius*Math.cos(angle),base+v*height,radius*Math.sin(angle),v<.3?2:0]);
   }
 }
 for(const {x,ch,scale} of candlePlan()){
   const path=new Path2D(outlines[ch]);
   const pen=document.createElement('canvas').getContext('2d');
   for(let u=0;u<60;u+=2)for(let v=0;v<85;v+=2){
     if(pen.isPointInPath(path,u,v,'evenodd'))points.push([plan.scale*(x+(u-30)*scale),plan.scale*(plan.topHeight+5+(84-v)*scale),0,2]);
   }
 }
 return {points,yaw:0};
}
function greetingDots(){
 const sheet=document.createElement('canvas');
 sheet.width=880;sheet.height=700;
 const c=sheet.getContext('2d');
 c.scale(2,2);c.textAlign='center';c.textBaseline='middle';
 c.font='800 68px "PingFang SC", "Microsoft YaHei", sans-serif';
 for(const [y,text] of [[145,'啃啃宝贝，'],[232,'生日快乐！']]){
   [...text].forEach((ch,i)=>c.fillText(ch,90+74*i,y));
 }
 const data=c.getImageData(0,0,880,700).data;
 const dots=[];
 for(let y=190;y<553;y+=4)for(let x=(y%8?2:0);x<880;x+=4){
   if(data[(y*880+x)*4+3]>92)dots.push([x/2-220,y/2-175,y<365?0:1]);
 }
 // A heart of rose-gold sparks above the two lines.
 for(let i=0;i<132;i++){
   const a=i*2.4,k=i%3===0?1.25:1.46;
   dots.push([k*16*Math.sin(a)**3,-112-k*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),2]);
 }
 return dots;
}
function glowSprite(color){
 const sprite=document.createElement('canvas');sprite.width=sprite.height=30;
 const c=sprite.getContext('2d'),gradient=c.createRadialGradient(15,15,0,15,15,15);
 gradient.addColorStop(0,'#fffdf6');gradient.addColorStop(.21,color);
 gradient.addColorStop(.32,color+'94');gradient.addColorStop(.6,color+'25');gradient.addColorStop(1,color+'00');
 c.fillStyle=gradient;c.fillRect(0,0,30,30);return sprite;
}
function playFinale(){
 stopFinale();
 if(quiet.matches){return}
 const c=dust.getContext('2d');
 if(!c){shower();fireworkShow();return}
 const {points,yaw}=!$('model').hidden&&sampleCake?sampleCake():tierCloud();
 const {center}=tierPlan();
 const targets=greetingDots();
 if(!targets.length||!points.length){shower();fireworkShow();return}
 const sprites=['#ffe5b4','#ffb548','#ff6b79','#ff9fae','#bdbbff','#adf9a8'].map(glowSprite);
 const count=Math.max(targets.length,innerWidth<680?3700:5100);
 const cloud=[];
 for(let i=0;i<count;i++){
   const [x,y,z,tint]=points[Math.floor(Math.random()*points.length)];
   const a=Math.random()*6.2832,r=100+Math.random()*160;
   const dest=targets[i];
   const star=i%7===0;
   cloud.push({x,y,z,tint,dest,seed:Math.random(),dx:r*Math.cos(a),dy:r*Math.sin(a),dz:Math.random()*260-130,
     endX:dest?dest[0]:Math.cos(a)*(164+Math.random()*70),endY:dest?dest[1]:Math.sin(a)*(124+Math.random()*58),
     color:dest?dest[2]:i%4,star});
 }
 const resolution=Math.min(2,Math.max(1.25,devicePixelRatio||1));
 dust.width=616*resolution;dust.height=490*resolution;
 c.setTransform(resolution,0,0,resolution,dust.width/2,dust.height/2);
 c.globalCompositeOperation='lighter';
 document.body.classList.add('starlit');
 $('model').inert=$('cake').inert=true;
 dust.hidden=$('replay').hidden=$('backCake').hidden=false;
 $('greeting').textContent='许愿成功！';
 const started=performance.now();
 const unit=v=>Math.min(1,Math.max(0,v));
 const ease=v=>v*v*(3-2*v);
 let last=-1,burst=false;
 function animate(now){
   const t=(now-started)/1000;
   if(quiet.matches||mode!=='celebrate'||$('bakery').hidden){stopFinale();return}
   if(t-last<(t>4.5 ? .055 : .029)){particleFrame=requestAnimationFrame(animate);return}
   last=t;
   if(!burst&&t>=1.46){burst=true;fireworkShow()}
   c.clearRect(-310,-250,620,500);
   const angle=yaw+Math.min(1.8,t)**1.7*.66;
   const ca=Math.cos(angle),sa=Math.sin(angle),fade=unit(t/.52);
   const flyTime=Math.max(0,t-1.4);
   for(const p of cloud){
     const depth=p.z*ca-p.x*sa;
     const x=p.x*ca+p.z*sa,y=(center-p.y)*.98+depth*.2;
     const dt=Math.max(0,flyTime-p.seed*.25);
     const blast=1-Math.exp(-dt*2.6);
     const gather=ease(unit((t-2.46-p.seed*.54)/1.42));
     const k=1-gather,projection=720/(720-p.dz*blast*k);
     const px=((x*(1-blast)+p.dx*blast)*k+p.endX*gather)*projection;
     const py=((y*(1-blast)+p.dy*blast+dt*dt*24)*k+p.endY*gather)*projection;
     const shimmer=.85+.15*Math.sin(t*5+p.seed*131);
     const light=p.dest ? .92 : p.star ? .75 : .08;
     c.globalAlpha=fade*shimmer*((.42+depth*.0018+blast*.14)*k+light*gather);
     const size=(4.4+p.seed*3.4+blast*1.3)*k+(p.dest?5.6:p.star?6.5:3)*gather;
     const sprite=sprites[gather>.42?p.color:p.tint];
     c.drawImage(sprite,px-size*.5,py-size*.5,size,size);
   }
   if(t<7)particleFrame=requestAnimationFrame(animate);
 }
 particleFrame=requestAnimationFrame(animate);
}
$('replay').onclick=playFinale;
$('backCake').onclick=stopFinale;
quiet.addEventListener?.('change',()=>{if(quiet.matches&&mode==='celebrate')stopFinale()});
