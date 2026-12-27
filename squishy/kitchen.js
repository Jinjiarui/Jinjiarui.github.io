'use strict';
const $=id=>document.getElementById(id), toy=$('toy'), ctx=toy.getContext('2d');
const N=448, G=57, area=G*G, spacing=N/(G-1);
const surface=canvasOf(N), pixels=surface.getContext('2d'), frame=pixels.createImageData(N,N);
const depth=new Float32Array(area), velocity=new Float32Array(area), target=new Float32Array(area);
const touches=new Map(), cache=[], menu=$('menu');
let selected=0, base, source, hard=false, last=0, raf=0, particles=[], baked;
let spring=0, springSpeed=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

// User preference and browser playback permission are separate on mobile.
const speaker=$('sound'), AudioEngine=window.AudioContext || window.webkitAudioContext;
let sounds=true, audio, pendingSound;
// Embedded iPhone browsers can report a running AudioContext with no output.
// Reuse one inline media player so the user's tap activates the same element
// for the next squeeze. The clips are short PCM effects, with no downloads.
const phone=/iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
const inApp=phone && (!/Safari\//.test(navigator.userAgent) || /MicroMessenger|QQ\/|XiaoHongShu/i.test(navigator.userAgent));
let player=(inApp || !AudioEngine) && window.Audio ? new Audio() : null;
let playerReady=false, playId=0;
const clips={};
function clipURL(kind){
  const rate=22050, crack=kind==='crack', pop=kind==='release';
  const n=Math.round(rate*(crack ? .105 : .20)), size=n*2;
  const wav=new DataView(new ArrayBuffer(44+size));
  const word=(i,v)=>wav.setUint16(i,v,true), dword=(i,v)=>wav.setUint32(i,v,true);
  const tag=(i,s)=>{for(let k=0;k<s.length;k++)wav.setUint8(i+k,s.charCodeAt(k))};
  tag(0,'RIFF');dword(4,36+size);tag(8,'WAVEfmt ');dword(16,16);
  word(20,1);word(22,1);dword(24,rate);dword(28,rate*2);word(32,2);word(34,16);
  tag(36,'data');dword(40,size);
  let phase=0,prev=0;
  for(let i=0;i<n;i++){
    const t=i/rate;
    let v;
    if(crack){
      const noise=Math.random()*2-1;
      v=(noise-prev)*.34*Math.exp(-t*24-(t%.018)*225);
      prev=noise;
    }else{
      phase+=2*Math.PI*(pop?275:420)*Math.pow(pop?640/275:155/420,Math.min(t/.105,1))/rate;
      v=.32*Math.sin(phase)*Math.min(1,t/.009)*Math.exp(-t*31);
    }
    wav.setInt16(44+i*2,Math.round(32767*v),true);
  }
  return 'data:audio/wav;base64,'+btoa(String.fromCharCode(...new Uint8Array(wav.buffer)));
}
async function playClip(kind){
  const id=++playId;
  try{
    const url=clips[kind] ||= clipURL(kind);
    if(player.src!==url)player.src=url;
    else player.currentTime=0;
    await player.play();
    if(id!==playId)return;
    playerReady=true;
    syncSpeaker();
  }catch(error){
    if(id!==playId)return;
    playerReady=false;
    syncSpeaker();
    // An initial touch-down may be blocked. The following release is a gesture.
    if(error.name==='NotAllowedError' && kind!=='release' && !navigator.userActivation?.isActive)return;
    player.pause();
    player=null;
    sound(kind);
  }
}
function soundReady(){
  return sounds && (player?playerReady:audio?.state==='running');
}
function syncSpeaker(){
  const active=soundReady();
  speaker.setAttribute('aria-pressed',String(active));
  speaker.title=active?'关闭音效':'开启音效';
  if(active && pendingSound){
    const {kind,time}=pendingSound;
    pendingSound=null;
    if(performance.now()-time<500) playEffect(kind);
  }
}
function resumeAudio(){
  if(!sounds || !AudioEngine || document.hidden) return;
  try {
    if(!audio || audio.state==='closed'){
      audio=new AudioEngine();
      audio.onstatechange=syncSpeaker;
    }
    // Safari may report "interrupted" after backgrounding or a phone call.
    if(audio.state!=='running') audio.resume().then(syncSpeaker,syncSpeaker);
    syncSpeaker();
  } catch {
    syncSpeaker();
  }
}
// Touch activation can arrive after pointerdown. Retry inside the actual
// user gesture, even if the first resume() promise is still pending.
for(const event of ['pointerup','touchend','click']){
  document.addEventListener(event,e=>{
    if(!speaker.contains(e.target) && audio && audio.state!=='running') resumeAudio();
  },{capture:true,passive:true});
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    pendingSound=null;
    if(player){playId++;player.pause();playerReady=false;syncSpeaker()}
  }
  else if(audio)resumeAudio();
});
// Only an explicit speaker tap opts into media playback on supported phones.
// Ordinary game touches keep the browser's default audio session.
function mediaSession(enable){
  try{
    if(navigator.audioSession)navigator.audioSession.type=enable?'playback':'auto';
  }catch{ /* Some embedded browsers expose a read-only session. */ }
}
speaker.onclick=()=>{
  if(soundReady()){
    sounds=false;
    pendingSound=null;
    if(player){playId++;player.pause();playerReady=false}
    mediaSession(false);
    syncSpeaker();
  }else{
    sounds=true;
    mediaSession(true);
    sound('release');
  }
};
function sound(kind) {
  if(!sounds || document.hidden)return;
  if(player)return playClip(kind);
  if(!AudioEngine)return;
  if(audio?.state==='running')return playEffect(kind);
  // Don't replay a backlog of cracks once permission is granted.
  pendingSound={kind,time:performance.now()};
  if(kind!=='crack')resumeAudio();
}
function playEffect(kind){
  const t=audio.currentTime, gain=audio.createGain();
  gain.connect(audio.destination);
  if(kind==='crack'){
    const length=Math.floor(audio.sampleRate*.09), noise=audio.createBuffer(1,length,audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<length;i++) samples[i]=(Math.random()*2-1)*Math.exp(-(i%615)/110);
    const src=audio.createBufferSource(),filter=audio.createBiquadFilter();
    src.buffer=noise;filter.type='highpass';filter.frequency.value=1400;
    src.connect(filter).connect(gain);gain.gain.setValueAtTime(.29,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.085);src.start();
  }else{
    const osc=audio.createOscillator(), pop=kind==='release';
    osc.frequency.setValueAtTime(pop?275:420,t);
    osc.frequency.exponentialRampToValueAtTime(pop?640:155,t+.105);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.22,t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.19);
    osc.connect(gain);osc.start(t);osc.stop(t+.2);
  }
}
function solid(u,v) {
  const x=Math.floor(u*N),y=Math.floor(v*N);
  return x>=0&&x<N&&y>=0&&y<N&&source[4*(x+y*N)+3]>90;
}

// A Voronoi skin gives every piece its own edges, fracture threshold and flight.
const glaze=canvasOf(N), coat=glaze.getContext('2d');
let cells=[], cracked=0, lastSnap=-1000;
function makeShell() {
  const random=randomStream(301+selected);
  const sites=[];
  for(let j=0;j<11;j++)for(let i=0;i<11;i++)sites.push([(i+.08+.84*random())/11,(j+.08+.84*random())/11]);
  cells=[];cracked=0;
  for(const site of sites){
    const [u,v]=site;
    let polygon=[[0,0],[1,0],[1,1],[0,1]];
    for(const other of sites){
      if(other===site)continue;
      const dx=other[0]-u,dy=other[1]-v;
      if(Math.abs(dx)>.33||Math.abs(dy)>.33)continue;
      const half=(other[0]*other[0]+other[1]*other[1]-u*u-v*v)/2;
      const cut=[];
      let a=polygon[polygon.length-1],d=a[0]*dx+a[1]*dy-half;
      for(const b of polygon){
        const e=b[0]*dx+b[1]*dy-half;
        if((d>0)!==(e>0))cut.push([mix(a[0],b[0],d/(d-e)),mix(a[1],b[1],d/(d-e))]);
        if(e<=0)cut.push(b);
        a=b;d=e;
      }
      polygon=cut;
    }
    if(!solid(u,v)&&!polygon.some(([x,y])=>solid(x,y)))continue;
    const path=new Path2D();
    polygon.forEach(([x,y],i)=>i?path.lineTo(x*N,y*N):path.moveTo(x*N,y*N));path.closePath();
    cells.push({u,v,path,polygon,stress:0,limit:.73+random()*.38,level:0});
  }
  bake();
}
function bake(){
  coat.clearRect(0,0,N,N);
  const honey=coat.createLinearGradient(0,0,N*.82,N);
  honey.addColorStop(0,'#fff3ab99');honey.addColorStop(.35,'#ffbf494d');
  honey.addColorStop(.65,'#ce60163b');honey.addColorStop(1,'#97410699');
  coat.fillStyle=honey;coat.fillRect(0,0,N,N);
  const shine=coat.createLinearGradient(0,0,N*.8,N*.61);
  for(const [offset,col] of [[0,'#ffffff00'],[.28,'#ffffff00'],[.32,'#fffef1a3'],[.36,'#fffff011'],[.385,'#fffff073'],[.4,'#ffffff00'],[1,'#ffffff00']])shine.addColorStop(offset,col);
  coat.fillStyle=shine;coat.fillRect(0,0,N,N);
  const rng=randomStream(79);
  for(let i=0;i<560;i++){
    coat.fillStyle=i%2?'#fff6c1a6':'#c9652259';
    coat.beginPath();coat.arc(rng()*N,rng()*N,.35+rng()*1.45,0,Math.PI*2);coat.fill();
  }
  for(const cell of cells){

    if(cell.level>0){
      coat.lineJoin='round';coat.lineWidth=cell.level===2?3.8:2.8;
      coat.strokeStyle=cell.level===2?'#88431b96':'#87411dbf';coat.stroke(cell.path);
      coat.save();coat.translate(-1.35,-1.35);coat.lineWidth=1.45;coat.strokeStyle='#fff2bdd9';coat.stroke(cell.path);coat.restore();
    }
  }
  // Clear adjacent broken cells as one hole so no grid remains in the soft filling.
  coat.globalCompositeOperation='destination-out';
  coat.lineWidth=1.1;coat.strokeStyle='#000';coat.fillStyle='#000';
  for(const cell of cells)if(cell.level===2){coat.fill(cell.path);coat.stroke(cell.path)}
  coat.globalCompositeOperation='destination-in';coat.drawImage(base,0,0,N,N);
  coat.globalCompositeOperation='source-over';
  baked=coat.getImageData(0,0,N,N).data;
  if(cracked>0&&cracked>=cells.length*.87) {
    baked=null; $('help').textContent='软心露出来啦，点右上角再裹一层';
  }
}
function breakShell(p,dt) {
  if(!hard||!baked)return false;
  let changed=false;
  for(const cell of cells){
    if(cell.level===2)continue;
    const dx=cell.u-p.x,dy=cell.v-p.y, distance=Math.hypot(dx,dy);
    const reach=.145+Math.min(.13,p.age*.18);
    if(distance>=reach)continue;
    const power=1-distance/reach;
    cell.stress+=dt*power*5.6;
    if(cell.level===0 && cell.stress>.053){
      cell.level=1;changed=true;
    }else if(cell.level===1 && cell.stress>=cell.limit){
      cell.level=2;cracked++;changed=true;
      const points=cell.polygon.map(([x,y])=>[(x-cell.u)*N,(y-cell.v)*N]);
      const a=Math.atan2(dy,dx);
      particles.push({x:cell.u*N,y:cell.v*N,vx:Math.cos(a)*155,vy:Math.sin(a)*120-100,
        angle:0,spin:Math.random()*14-7,points,life:1});
    }
  }
  if(changed && performance.now()-lastSnap>70){sound('crack');lastSnap=performance.now()}
  return changed;
}
function drawBits(dt){
  if(!particles.length)return;
  ctx.save();ctx.scale(toy.width/N,toy.height/N);
  for(const bit of particles){
    bit.x+=bit.vx*dt;bit.y+=bit.vy*dt;bit.vy+=720*dt;bit.angle+=bit.spin*dt;bit.life-=dt*1.76;
    if(bit.life<=0)continue;
    ctx.save();ctx.translate(bit.x,bit.y);ctx.rotate(bit.angle);
    ctx.scale(.85*bit.life,bit.life*(.64+.24*Math.cos(bit.angle)));
    ctx.globalAlpha=Math.min(1,bit.life*3);ctx.lineWidth=2;ctx.strokeStyle='#ffedb3';ctx.fillStyle='#e38a33d9';
    ctx.beginPath();for(const [x,y] of bit.points)ctx.lineTo(x,y);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
  ctx.restore();particles=particles.filter(p=>p.life>0);
}

// A damped spring at each grid vertex keeps the indentation after the pointer moves.
function advance(dt) {
  target.fill(0);
  const [, , , , freq, damping, softness]=recipes[selected];
  let changed=false,load=0;
  for(const p of touches.values()){
    p.age+=dt;
    if(breakShell(p,dt))changed=true;
    const pressure=(.36+.64*(1-Math.exp(-p.age*3.3)))*softness;
    load+=pressure;
    const radius=.087+.051*pressure;
    for(let j=1,k=G+1;j<G-1;j++,k+=2)for(let i=1;i<G-1;i++,k++){
      const dx=i/(G-1)-p.x,dy=j/(G-1)-p.y,q=(dx*dx+dy*dy)/(radius*radius);
      if(q>6)continue;
      const shape=(1-.72*q)*Math.exp(-q*.86);
      target[k]=clamp(target[k]+pressure*shape,-.25,1.13);
    }
  }
  if(changed)bake();
  let energy=0;
  for(let k=G+1;k<area-G-1;k++){
    const z=depth[k], lap=depth[k-1]+depth[k+1]+depth[k+G]+depth[k-G]-4*z;
    const f=target[k]>z && target[k]>.015?Math.max(freq,28):freq;
    const a=(target[k]-z+.24*lap)*f*f-2*f*damping*velocity[k];
    velocity[k]+=a*dt;
    energy+=Math.abs(z)+Math.abs(velocity[k])*.05;
  }
  for(let k=0;k<area;k++)depth[k]+=velocity[k]*dt;
  springSpeed+=((Math.min(load,1.5)-spring)*freq*freq-2*freq*damping*springSpeed)*dt;
  spring+=springSpeed*dt;
  return energy+Math.abs(spring)+Math.abs(springSpeed);
}
// Refract the painted surface through the displaced grid. The same local slopes
// drive the soft shadow inside the dent and the glint on its lower rim.
const slopeX=new Float32Array(area),slopeY=new Float32Array(area);
function paint(){
  // Interpolate vertex normals across cells to avoid ridges in a moving thumbprint.
  for(let k=G+1;k<area-G-1;k++){
    slopeX[k]=(depth[k+1]-depth[k-1])*.5;
    slopeY[k]=(depth[k+G]-depth[k-G])*.5;
  }
  const out=frame.data,zoom=1-.047*spring;
  const shell=hard&&baked;
  let off=0;
  for(let j=0;j<N;j++){
    const sy=j/spacing,gy=sy|0, fy=sy-gy;
    for(let gx=0;gx<G-1;gx++){
      const a=gy*G+gx,b=a+G;
      const top=depth[a], bottom=depth[b], left=mix(top,bottom,fy);
      const diff=mix(depth[a+1],depth[b+1],fy)-left;
      const sx=mix(slopeX[a],slopeX[b],fy), sy0=mix(slopeY[a],slopeY[b],fy);
      const sx1=mix(slopeX[a+1],slopeX[b+1],fy),sy1=mix(slopeY[a+1],slopeY[b+1],fy);
      for(let i=gx*spacing;i<(gx+1)*spacing;i++,off+=4){
        const fx=(i-gx*spacing)/spacing;
        const dx=mix(sx,sx1,fx),dz=mix(sy0,sy1,fx),z=left+diff*fx;
        const x=(N/2+(i-N/2)*zoom+dx*132+.5)|0,y=(N/2+(j-N/2)*zoom+dz*132-z*7+.5)|0;
        if(x<0||y<0||x>=N||y>=N){out[off+3]=0;continue}
        const k=(x+y*N)*4;out[off+3]=source[k+3];if(!source[k+3])continue;
        const opacity=shell?shell[k+3]/255:0;
        const facing=-(dx*.63+dz*.89);
        const light=1+facing*2.46-.31*z;
        const glint=Math.max(0,facing-.054)*435;
        for(let c=0;c<3;c++){
          const v=source[k+c];
          out[off+c]=(opacity?mix(v,shell[k+c],opacity):v)*light+glint;
        }
      }
    }
  }
  pixels.putImageData(frame,0,0);ctx.clearRect(0,0,toy.width,toy.height);ctx.drawImage(surface,0,0,toy.width,toy.height);
}
function rest(){
  ctx.clearRect(0,0,toy.width,toy.height);ctx.drawImage(base,0,0,toy.width,toy.height);
  if(hard&&baked)ctx.drawImage(glaze,0,0,toy.width,toy.height);
}
function tick(now){
  raf=0;
  const dt=clamp((now-last)/1000,.004,.05);last=now;
  const steps=Math.ceil(dt*100);
  let energy;
  for(let k=0;k<steps;k++)energy=advance(dt/steps);
  if(touches.size||energy>.018||particles.length){
    paint();drawBits(dt);raf=requestAnimationFrame(tick);
  }else{depth.fill(0);velocity.fill(0);spring=springSpeed=0;rest()}
}
function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function begin(id,x,y){
  if(!solid(x,y))return;
  touches.set(id,{x,y,age:0});
  sound('press');wake();
}
function release(id){
  const p=touches.get(id);if(!p)return;
  touches.delete(id);sound('release');
  if(p.age<.115){
    for(let k=0;k<area;k++){
      const dx=(k%G)/(G-1)-p.x,dy=Math.floor(k/G)/(G-1)-p.y;
      velocity[k]+=6*Math.exp(-(dx*dx+dy*dy)/.011);
    }
    if(breakShell(p,.065))bake();
  }
  wake();
}
function coords(e){
  const rect=toy.getBoundingClientRect();
  return [clamp((e.clientX-rect.x)/rect.width),clamp((e.clientY-rect.y)/rect.height)];
}
toy.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();toy.setPointerCapture(e.pointerId);begin(e.pointerId,...coords(e));
};
toy.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const [x,y]=coords(e);
  if(solid(x,y)){p.x=x;p.y=y}
};
toy.onlostpointercapture=toy.onpointercancel=toy.onpointerup=e=>release(e.pointerId);
toy.oncontextmenu=e=>e.preventDefault();
toy.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){
    e.preventDefault();if(!e.repeat)begin('keyboard',.5,selected===2?.72:.5);
  }
};
toy.onkeyup=e=>{if(e.key===' '||e.key==='Enter')release('keyboard')};
toy.onblur=()=>release('keyboard');
window.addEventListener('blur',()=>{touches.clear()});
function reset(){
  touches.clear();particles=[];depth.fill(0);velocity.fill(0);spring=springSpeed=0;
  if(raf)cancelAnimationFrame(raf);raf=0;
  baked=null;if(hard)makeShell();
  $('help').textContent=hard?'轻按裂开，长按捏碎糖壳':'长按捏一捏，拖动揉一揉';
  rest();
}
function change(index,animate=true){
  selected=(index+recipes.length)%recipes.length;
  const [name,texture,accent,tint]=recipes[selected];
  document.querySelector('h1').textContent=name;
  document.documentElement.style.setProperty('--accent',accent);document.documentElement.style.setProperty('--tint',tint);
  $('texture').textContent=texture;
  $('texture').dataset.count=(selected+1)+' / '+recipes.length;
  toy.setAttribute('aria-label','揉捏'+name+'，按住空格键或在点心上拖动');
  Array.from(menu.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
  if(animate)menu.children[selected].scrollIntoView({block:'nearest',inline:'center',behavior:reduced.matches?'instant':'smooth'});
  base=cache[selected] ||= makeFood(selected,640);
  pixels.clearRect(0,0,N,N);pixels.drawImage(base,0,0,N,N);
  source=pixels.getImageData(0,0,N,N).data;
  reset();
  if(animate)sound('press');
  if(animate&&!reduced.matches)toy.animate([{translate:'0 -12px',opacity:.4},{translate:'0 3px',opacity:1,offset:.67},{translate:'0 0'}],{duration:290});
}
function setMode(crisp){
  if(hard===crisp)return;
  hard=crisp;
  $('soft').setAttribute('aria-pressed',!hard);$('crisp').setAttribute('aria-pressed',hard);
  reset();sound('press');
}
$('soft').onclick=()=>setMode(false);
$('crisp').onclick=()=>setMode(true);
$('reset').onclick=()=>{
  reset();sound('release');
  if(!reduced.matches)$('reset').querySelector('svg').animate([{rotate:'0deg'},{rotate:'-360deg'}],{duration:360});
};
$('next').onclick=()=>change(selected+1);$('prev').onclick=()=>change(selected-1);
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft')change(selected-1);
  if(e.key==='ArrowRight')change(selected+1);
});
recipes.forEach(([name],i)=>{
  const button=document.createElement('button'), mini=makeFood(i,112);
  mini.setAttribute('aria-hidden','true');button.append(mini,name);button.onclick=()=>change(i);menu.append(button);
});
change(0,false);
