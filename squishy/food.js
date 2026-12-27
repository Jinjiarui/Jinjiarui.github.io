// Each recipe defines a height field, pigment and reflectivity in local coordinates.
const recipes = [
  ['抹茶大福','软糯慢回弹','#718a39','#edf3cf',13,1.06,.99],
  ['太阳煎蛋','滑嫩水波感','#bd7122','#fff0be',18,.47,.92],
  ['草莓甜甜圈','绵密蓬松感','#c5697d','#ffe3e5',16,.79,.86],
  ['焦糖布丁','弹弹果冻感','#b56526','#ffedc3',20,.29,1],
  ['黄油吐司','松软空气感','#b26a2e','#ffebcc',11,.86,.93]
];
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const mix=(a,b,t)=>a+(b-a)*t;
function randomStream(seed) {
  return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function smooth(a,b,x) { const s=clamp((x-a)/(b-a)); return s*s*(3-2*s); }
function rounded(x,y,w,h,r) {
  const a=Math.abs(x)-w+r,b=Math.abs(y)-h+r;
  return Math.min(0,Math.max(a,b))+Math.sqrt(Math.max(a,0)**2+Math.max(b,0)**2)-r;
}
function canvasOf(n) {
  const c=document.createElement('canvas'); c.width=c.height=n; return c;
}
function makeFood(id,N) {
  const canvas=canvasOf(N),ctx=canvas.getContext('2d'),image=ctx.createImageData(N,N),data=image.data;
  const z=new Float32Array(N*N), gloss=new Float32Array(N*N);
  const rng=randomStream(99+id);
  for(let j=0,k=0;j<N;j++) for(let i=0;i<N;i++,k++){
    const x=(2*i+1)/N-1,y=(2*j+1)/N-1;
    const r=Math.sqrt(x*x+y*y),theta=Math.atan2(y,x);
    let h=0,c,shine=.24,grain=4;
    if(id===0){
      const top=Math.max(0,-y);
      const d=1-(x/(.771-.09*top+.022*y))**2-(y/(y<0?.74:.666))**2;
      if(d<=0)continue;
      h=.76*Math.pow(d,.478);
      const l=.5+.23*Math.sin(14*x+6*y)*Math.cos(10*y)+.1*Math.cos(29*y+7*x);
      c=[157+l*16,201+l*12,77+l*16]; shine=.45;grain=10;
    }else if(id===1){
      const rad=.768+.045*Math.sin(5*theta+.2)+.032*Math.cos(7*theta)+.021*Math.sin(11*theta-.5)+.009*Math.cos(26*theta);
      const d=rad-Math.hypot(x,y*1.08); if(d<=0)continue;
      const yolk=1-((x+.028)/.36)**2-((y+.046)/.351)**2;
      const rim=1-smooth(.015,.075,d+.012*Math.sin(61*theta));
      h=.12*Math.sqrt(1-(1-d/rad)**2)+.033*smooth(0,.018,d)+.01*Math.sin(x*20)*Math.sin(13*y)+.017*Math.sin(52*theta)*rim;
      if(yolk>0){h+=.306*Math.pow(yolk,.57);c=[255,158+27*yolk,19];shine=.97}
      else {c=[255-30*rim,249-114*rim,224-175*rim];shine=.27}
      grain=4+12*rim;
    }else if(id===2){
      const rr=Math.hypot(x,y*1.05);
      const ring=(rr-.482)/.305;if(Math.abs(ring)>=1)continue;
      const icing=smooth(-.045,.025,.811-Math.abs(ring)+.09*Math.sin(8*theta)+.06*Math.sin(15*theta));
      h=.323*Math.sqrt(1-ring*ring)+.043*icing;
      c=[232+19*icing,147-3*icing,61+113*icing];shine=.2+.42*icing;grain=6;
    }else if(id===3){
      const top=Math.hypot(x,(y+.218)*1.51);
      // Tangent sides joining the caramel cap to a gently flared base.
      const t=clamp((y+.255)/.427);
      const slope=.551+.204*t;
      const edge=slope-Math.hypot(x,1.46*(y+.255-.427*t));
      if(edge<=0)continue;
      const sauce=smooth(-.013,.015,.546-top+.069*Math.exp(-((x-.26)**2)/.0017)*smooth(-.05,.08,y)+.028*Math.cos(x*13)*smooth(-.1,.06,y));
      h=.29*Math.sqrt(clamp(1-(x/((.605+.202*smooth(-.3,.26,y))))**2))+.16*smooth(0,.19,edge)+.115*smooth(-.1,.14,.55-top)-.135*y;
      h*=smooth(0,.05,edge);
      c=[255-59*sauce,207-125*sauce,102-80*sauce];shine=.55+.38*sauce;
    }else{
      const u=x*.982+y*.19,v=y*.982-x*.19;
      const a=rounded(u,v-.056,.606,.606,.16), b=rounded(u,v+.387,.688,.302,.245);
      const d=-Math.min(a,b);if(d<=0)continue;
      const crust=1-smooth(.075,.14,d+.006*Math.sin(u*46)*Math.sin(v*49));
      const toasted=clamp(.32+Math.sin(7*u+4*v)*.1+.14*Math.cos(13*v)+rng()*.2);
      h=.19*smooth(0,.09,d)+.13*Math.max(0,1-u*u-v*v)+.023*Math.sin(22*d)*crust;
      const butter=rounded(u+.04,v+.179,.195,.15,.055);
      const melt=smooth(.025,-.015,butter);
      h+=.072*smooth(.015,-.022,butter);
      c=[mix(250-52*crust,255,melt),mix(212-44*toasted-87*crust,224,melt),mix(137-58*toasted-76*crust,103,melt)];
      grain=24-21*melt;shine=.065+.53*melt;
    }
    const noise=(rng()-.5)*grain;
    for(let a=0;a<3;a++)data[4*k+a]=c[a]+noise;
    data[4*k+3]=255;z[k]=h;gloss[k]=shine;
  }
  // Diffuse light, glossy upper-left reflection and a soft warm bounced light.
  for(let j=1;j<N-1;j++) for(let i=1,k=j*N+1;i<N-1;i++,k++){
    if(!data[4*k+3])continue;
    const x=(z[k-1]-z[k+1])*N/4,y=(z[k-N]-z[k+N])*N/4;
    const inv=1/Math.sqrt(x*x+y*y+1);
    const dot=(-.44*x-.62*y+.65)*inv;
    const spec=clamp((-.335*x-.437*y+.835)*inv);
    const rim=(1-inv)**3;
    const bright=.79+.255*dot+.045*inv+.08*rim;
    const light=(100*spec**11+176*spec**94)*gloss[k]+rim*17;
    for(let c=0;c<3;c++){
      const n=4*k+c, val=data[n];
      data[n]=val*bright+light*(1.05-val/500)+Math.max(0,-dot)*[18,4,0][c];
    }
  }
  ctx.putImageData(image,0,0);
  ctx.globalCompositeOperation='source-atop';
  ctx.translate(N/2,N/2); ctx.scale(N/2,N/2);
  const oval=(x,y,a,b,color,angle=0)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,Math.PI*2);ctx.fill();
  };
  if(id===0){
    for(let n=0;n<420;n++){
      const x=rng()*1.6-.8,y=rng()*1.5-.76,r=.001+rng()*.004;
      oval(x,y,r,r,rng()>.42?'#eefbaf52':'#6f872924');
    }
    for(const [x,y,s,rot] of [[-.494,-.32,.95,.3],[-.36,-.48,.64,-.35],[.489,.19,.9,.35],[.37,.32,.55,.18]]){
      ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);
      for(let n=0;n<5;n++){ctx.rotate(2*Math.PI/5);oval(0,-.043,.026,.041,'#fffdf0')}
      oval(0,0,.026,.026,'#fcb94d');ctx.restore();
    }
  }
  if(id===2){
    ctx.lineCap='round';
    for(let n=0;n<54;n++){
      const a=n*2.39996, r=.315+rng()*.32,x=Math.cos(a)*r,y=Math.sin(a)*r/1.05,angle=rng()*6;
      if(Math.abs(x)<.32&&y>.28&&y<.57)continue;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineWidth=.027;
      ctx.beginPath();ctx.moveTo(-.025,0);ctx.lineTo(.025,0);
      ctx.strokeStyle=['#fff7bf','#fff7f1','#e75975','#78beb6','#805340'][n%5];ctx.stroke();ctx.restore();
    }
  }
  if(id===4)for(let i=0;i<230;i++){
    let x=rng()*1.12-.56, y=rng()*1.13-.57;
    if(Math.abs(x)<.29&&y<.12&&y>-.42)continue;
    let r=rng()*.012; oval(x,y,r,r*.74,'#ad572a36');
  }
  const face=[[0,.086,1.08],[0,.012,.78],[0,.426,.83],[0,.292,.96],[.029,.227,1]][id];
  ctx.translate(face[0],face[1]);ctx.scale(face[2],face[2]);
  for(const sign of [-1,1]){
    oval(.231*sign,.058,.065,.037,'#ff9584b0',.08*sign);
    oval(.149*sign,0,.032,.042,'#513426');
    oval(.149*sign-.008,-.017,.009,.011,'#fffdf1');
  }
  ctx.lineWidth=.017;ctx.lineCap='round';ctx.strokeStyle='#583522';ctx.beginPath();
  ctx.moveTo(-.05,.032);ctx.bezierCurveTo(-.031,.079,.027,.079,.05,.032);ctx.stroke();
  return canvas;
}
