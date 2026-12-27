const $ = id => document.getElementById(id);
const yes = $('yes'), no = $('no'), again = $('again'), mascot = $('mascot');
const intro = document.querySelector('.intro'), question = $('question');
const softMotion = matchMedia('(prefers-reduced-motion: reduce)');
const replies = ['不要','我知道错啦，宝贝','我知道错啦，宝贝','以后都听你的qaq','以后都听你的qaq','下次不这样了T^T'];
const characters = ['虎虎','兔兔','狗狗'];
const poses = ['歪头眨眼','张开双手','举起两颗爱心','递上红包','送飞吻','趴在地上哭','开心地抱着爱心','用力抱紧爱心','开心地跳起来'];
const dogPoses = ['送爱心','惊讶','思考','生气','委屈','大哭','开心地拥抱'];
let count=0, done=false, loop, character=0, pose=0;
// The original seven files are animated GIFs despite their .png extensions.
const dogFrames=dogPoses.map((_,i)=>{
  const img=new Image();
  img.alt='';
  img.decoding='async';
  img.fetchPriority='low';
  img.src='image/'+(i+1)+'.png';
  return img;
});
function frame(n,animate=true) {
  pose=n;
  const dog=character===2;
  mascot.classList.toggle('bunny',character===1);
  mascot.classList.toggle('dog',dog);
  mascot.classList.toggle('low', !dog && (n===4 || n===5));
  if(dog){
    const i=Math.min(n,dogFrames.length-1);
    if(mascot.firstChild!==dogFrames[i]) mascot.replaceChildren(dogFrames[i]);
    mascot.setAttribute('aria-label',characters[character]+dogPoses[i]);
  }else{
    if(mascot.firstChild) mascot.replaceChildren();
    mascot.style.backgroundPosition = (n%3)*50+'% '+Math.floor(n/3)*50+'%';
    mascot.setAttribute('aria-label',characters[character]+poses[n]);
  }
  if(animate && !softMotion.matches && mascot.animate) mascot.animate([
    {scale:'.86',rotate:'-6deg'},{scale:'1.045',rotate:'3deg'},{scale:'1',rotate:'0deg'}
  ],{duration:220,easing:'ease-out'});
}
function place(el,x,y,zoom=1) {
  el.style.setProperty('--x',x+'px');
  el.style.setProperty('--y',y+'px');
  el.style.setProperty('--zoom',zoom);
}
// Keep the original sideways escape and growing "yes", wrapping onto a new row on small screens.
function position() {
  if(done) return;
  const w=document.documentElement.clientWidth, h=window.innerHeight;
  const row=yes.parentElement.getBoundingClientRect(), halfway=w/2, pad=18;
  const offset=yes.offsetWidth/2+Math.min(19,w*.037);
  const stage=Math.min(count,5);
  const up=Math.max(0,Math.min(stage*25,intro.offsetTop-12,h*.143));
  intro.style.setProperty('--up',-up+'px');
  if(!count){place(yes,-offset,0);place(no,offset,0);return}
  const bh=yes.offsetHeight;
  const zoom=Math.min(1+stage*.49,(w-pad*2)/yes.offsetWidth,1+(up+row.top-intro.offsetTop-intro.offsetHeight-7)*2/bh,1+Math.max(0,h-row.bottom-40)*1.4/bh);
  const half=yes.offsetWidth*zoom/2, radius=no.offsetWidth/2;
  const max=halfway-pad-radius;
  const last=count===replies.length-1;
  const x=last?0:Math.max(-offset,pad+half-halfway);
  const min=x+half+radius+17;
  if(min<=max && (last || count===1 || offset+50*(count-1)<max)){
    place(yes,x,0,zoom);
    place(no,Math.min(max,Math.max(min+(last?60:0),offset+50*count)),0);
  }else{
    const bottom=h-row.bottom-49;
    const y=Math.min(bottom,Math.max(0,(zoom-1)*bh/2)+bh+23);
    const shift=Math.min(0,y-(zoom*bh+bh)/2-21);
    const size=Math.max(1,Math.min(zoom,1+2*(up+row.top-intro.offsetTop-intro.offsetHeight+shift-7)/bh));
    place(yes,0,shift,size);
    place(no,max*[.94,-.92,.41,-.36,.84,-.73][(count-1)%6],y);
  }
  // The final "yes" is centered, but short screens may shift it upward.
  if(last) no.style.setProperty('--target-y',yes.style.getPropertyValue('--y'));
}
no.onclick=()=>{
  count++;
  const n=Math.min(count,5);
  no.classList.add('long');
  no.textContent=replies[n];
  frame(n);position();
  if(count===replies.length-1){
    no.disabled=true;
    no.classList.add('retreat');
  }
};
yes.onclick=()=>{
  done=true;
  document.body.classList.add('done');
  intro.style.setProperty('--up','0px');
  yes.hidden=no.hidden=true;
  again.hidden=false;
  question.textContent='最爱啃啃辽！！( >᎑< )♡';
  frame(6);
  animateEnding();
  again.focus({preventScroll:true});
};
function animateEnding(){
  clearInterval(loop);
  if(character!==2 && !softMotion.matches){
    let i=0;
    loop=setInterval(()=>frame([7,6,8,6][i++%4],false),850);
  }
}
again.onclick=()=>{
  clearInterval(loop);count=0;done=false;
  document.body.classList.remove('done');
  no.classList.remove('long','retreat');no.disabled=false;no.textContent=replies[0];
  question.textContent='啃啃老大，可以不生气了嘛？';
  again.hidden=true;yes.hidden=no.hidden=false;
  frame(0);position();yes.focus({preventScroll:true});
};
mascot.onclick=()=>frame(done?8:Math.min(count,5));
window.addEventListener('resize',position);
const decor=document.querySelector('.decor');
for(const [i,[x,y]] of [[7,14],[18,32],[71,10],[87,24],[93,62],[10,73],[24,89],[81,83],[54,91],[30,14],[7,48],[94,42],[76,56],[22,59],[44,6],[67,77]].entries()){
  const item=document.createElement('i');
  item.className=i%3===0?'star':'heart';item.textContent=i%3===0?'✦':'♥';
  item.style.cssText='left:'+x+'%;top:'+y+'%;font-size:'+(16+i%5*5)+'px;animation-delay:-'+i*.71+'s';
  decor.append(item);
}
position();

$('swap').onclick=()=>{
  character=(character+1)%characters.length;
  $('swap').querySelector('span').textContent='换成'+characters[(character+1)%characters.length];
  frame(done?6:pose);
  if(done) animateEnding();
};
