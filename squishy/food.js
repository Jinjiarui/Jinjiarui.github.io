// Each recipe defines a height field, pigment and reflectivity in local coordinates.
const recipes = [
  ['抹茶大福','软糯慢回弹','#718a39','#edf3cf',13,1.06,.99],
  ['太阳煎蛋','滑嫩水波感','#bd7122','#fff0be',18,.47,.92],
  ['草莓甜甜圈','绵密蓬松感','#c5697d','#ffe3e5',16,.79,.86],
  ['焦糖布丁','弹弹果冻感','#b56526','#ffedc3',20,.29,1],
  ['黄油吐司','松软空气感','#b26a2e','#ffebcc',11,.86,.93],
  ['猫咪肉垫','软乎乎的粉爪爪','#cb677c','#ffe0eb',14,.63,1.03],
  ['困困水豚','慢吞吞的回弹','#97643d','#f6deb9',10,1.13,1.06],
  ['小笼包','一捏就鼓起来','#bd8154','#ffefd8',18,.61,1],
  ['草莓宝宝','酸甜多汁感','#ca4653','#ffdde1',17,.49,.97],
  ['水晶果冻','透明弹弹糖','#368e99','#c5eff3',22,.25,1],
  ['牛奶巧克力','厚实绵密感','#965236','#f6dcc7',19,.84,.72],
  ['香蕉船','弯弯糯糯的','#b57813','#fff3b0',14,.69,.96],
  ['橘子猫','毛茸茸慢回弹','#be6a25','#ffe1b3',14,.8,1],
  ['洞洞芝士','柔韧拉丝感','#aa681b','#fff0c0',16,.64,.94],
  ['花生仁','绵密颗粒感','#a67137','#f7dfb9',15,.88,.83],
  ['蓝莓水滴','摇摇晃晃','#586bba','#e3e8ff',19,.27,1.07],
  ['砂糖软糖','沙沙的糖粒','#b34e77','#ffdeec',16,.56,.92],
  ['黄油块','丝滑慢回弹','#b48124','#fff1ae',11,1.13,1.06],
  ['草莓奶砖','软绵绵奶香','#be5277','#ffe4ee',16,.74,.93]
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
    }else if(id===4){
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
    }else{
      const model=extraFood(id,x,y);
      if(!model)continue;
      [h,c,shine,grain]=model;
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
  const face=id<5?[[0,.086,1.08],[0,.012,.78],[0,.426,.83],[0,.292,.96],[.029,.227,1]][id]:decorateFood(id,ctx,oval,rng);
  if(!face)return canvas;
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

// Additional height fields. All coordinates use the same plate and light
// as the original five recipes, including the selectable brittle glaze.
const padCenters=[[-.56,-.18,.19,.225],[-.224,-.468,.21,.25],[.224,-.468,.21,.25],[.56,-.18,.19,.225]];
const cheeseHoles=[[-.33,-.26,.11],[.09,-.31,.08],[.4,-.16,.123],[-.49,.1,.073],[.29,.29,.09],[-.22,.36,.13],[.58,.15,.05]];
function extraFood(id,x,y){
 const a=Math.abs(x);
 let h=0,c,gloss=.25,grain=5;
 const dome=(dx,dy,w,v)=>Math.sqrt(Math.max(0,1-(dx/w)**2-(dy/v)**2));
 const box=(u,v,w,l,r)=>{const d=-rounded(u,v,w,l,r);return d<=0?0:.19*smooth(0,.08,d)+.13*Math.sqrt(clamp(d/.24))+.08*(1-u*u-v*v)};
 switch(id){
 case 5:{
   const body=dome(x,y-.234,.65,.48);
   const pad=Math.max(dome(x,y-.197,.278,.26),dome(a-.188,y-.34,.235,.193));
   h=body*.36+.095*pad;
   let pink=pad;
   for(const [u,v,w,l] of padCenters){
     const toe=dome(x-u,y-v,w,l);
     const inner=dome(x-u,y-v,w*.68,l*.68);
     h=Math.max(h,toe*.32+inner*.08);
     pink=Math.max(pink,inner);
   }
   c=pink?[255,139+pink*19,174]:[255,240,222];gloss=pink?.55:.2;break;
 }
 case 6:{
   const head=dome(x,y+.18,.59,.49),ear=dome(a-.424,y+.56,.139,.143);
   const belly=dome(x,y-.26,.53,.47),foot=dome(a-.267,y-.595,.181,.14);
   const arm=dome(a-.41,y-.313,.15,.219),snout=dome(x,y+.04,.282,.162);
   const orange=dome(x,y+.688,.192,.15);
   h=Math.max(head*.465+snout*.079,ear*.25,belly*.343,foot*.278,arm*.34,orange*.39);
   c=orange&&h===orange*.39?[255,154,29]:snout?[156,92,58]:ear&&ear*.25===h?[130,78,46]:foot&&foot*.278===h?[160,91,49]:[204,141,81];
   grain=13;break;
 }
 case 7:{
   const theta=Math.atan2(y+.29,x),r=Math.hypot(x,y+.29);
   const folds=(1+Math.cos(theta*13+r*3))*.5;
   const width=.744-.136*smooth(0,-.68,y)-.025*folds;
   const ball=dome(x,y-.025,width,.641);
   if(!ball)return;
   const pleat=smooth(.075,.2,r)*smooth(.84,.15,r)*folds;
   h=.55*ball+.082*pleat-.075*smooth(.15,0,r);
   c=[255,231+13*pleat,196+26*pleat];grain=8;break;
 }
 case 8:{
   const berry=dome(x,y+.015,.62-.243*y,.742);
   const leaf=Math.max(dome(x,y+.64,.134,.17),dome(a-.235,y+.575-(a-.235)*.35,.249,.09),dome(a-.155,y+.52-(a-.155)*.9,.116,.081));
   h=Math.max(.56*berry,leaf*.244);
   if(leaf){h+=.11*leaf;c=[107,169,69]}
   else{c=[244,66+berry*19,79+berry*24]}
   gloss=.45;break;
 }
 case 9:case 17:case 18:{
   const u=x*.98-y*.2,v=x*.2+y*.98;
   h=box(u,v,id===9?.623:.72,id===9?.623:.46,id===9?.21:.143);
   if(!h)return;
   if(id===9){c=[93+83*h,207+42*h,230];gloss=1.18;grain=1}
   if(id===17){c=[255,222,96];gloss=.61}
   if(id===18){
     const milk=smooth(-.015,.015,v-.21-.027*Math.cos(10*u));
     c=[255,132+99*milk,168+46*milk];h+=.015*milk;gloss=.4;
   }
   break;
 }
 case 10:{
   const u=x*.982-y*.189,v=x*.189+y*.982;
   h=box(u,v,.696,.515,.086)*.68;
   if(!h)return;
   const cell=rounded(Math.abs((u+.69)%.46-.23),Math.abs((v+.51)%.34-.17),.212,.153,.063);
   const tile=smooth(0,-.063,cell);
   h+=.073*tile;c=[114+31*tile,52+23*tile,31+16*tile];gloss=.38;break;
 }
 case 11:{
   const curve=.269-.914*x*x;
   const radius=.243*Math.sqrt(clamp(1-(x/.785)**4));
   if(!radius)return;
   const dist=(y-curve)/radius;
   h=.223*dome(x,dist,.89,1);
   if(!h)return;
   const tip=smooth(.67,.757,a);
   h+=.012*Math.sin(dist*6)*smooth(1,.7,Math.abs(dist));
   c=[255-142*tip,218-148*tip,54-24*tip];break;
 }
 case 12:{
   const ear=dome((a-.45)+.22*(y+.46),y+.448,.21+.16*(y+.45),.314);
   const face=dome(x,y-.06,.733,.571);
   h=Math.max(face*.54,ear*.34);
   const stripe=(y<-.24&&a<Math.sqrt(-y-.24)*.125)||(y<-.315&&Math.abs(a-.18)<Math.sqrt(-y-.315)*.12);
   if(ear*.34>face*.54 && ear>.76)c=[255,157,153];
   else if(stripe || (a>.53&&Math.abs(y-.08)<(a-.53)*.29) || (a>.56&&Math.abs(y+.09)<(a-.56)*.36))c=[202,105,39];
   else if(y>.16-.049*Math.cos(x*8))c=[255,241,211];
   else c=[255,184,83];
   grain=11;break;
 }
 case 13:{
   const u=x*.96+.28*y,v=-x*.28+y*.96;
   h=box(u,v,.683,.507,.145);
   if(!h)return;
   let pit=0;
   for(const [cx,cy,r] of cheeseHoles)pit=Math.max(pit,dome(u-cx,v-cy,r,r*.89));
   h-=pit*.086;c=[255-14*pit,197-65*pit,49-31*pit];gloss=.33;break;
 }
 case 14:{
   const u=x*.704+y*.71,v=y*.704-x*.71;
   const width=.297+.138*Math.exp(-((Math.abs(u)-.445)**2)/.048);
   h=dome(u,v,.838,width)*(.284+.096*Math.abs(u));
   if(!h)return;
   const grid=Math.sin(27*(u+v))*Math.sin(27*(u-v));
   h+=grid*.008;c=[234+grid*9,172+grid*15,98+grid*13];grain=11;break;
 }
 case 15:case 16:{
   const level=clamp((y+.807)/1.529);
   if(!level||level>=1)return;
   const w=(id===15?.767:.804)*Math.pow(Math.sin(Math.PI*level),.52)*(.44+.708*level);
   h=.78*Math.sqrt(Math.max(0,w*w-x*x));
   if(!h)return;
   if(id===15){c=[114+25*y,146+53*y,251];gloss=1.18;grain=1}
   else{c=[250,133+54*y,186+36*y];gloss=.45;grain=53}
   break;
 }
 }
 return h>0?[h,c,gloss,grain]:null;
}
function decorateFood(id,ctx,oval,rng){
 const ink='#543120';
 if(id===5)return null;
 if(id===6){
   oval(.095,-.79,.078,.039,'#679045',-.39);
   for(const sign of [-1,1]){
     oval(.307*sign,-.176,.073,.017,ink,-.1*sign);
     oval(.049*sign,-.072,.024,.014,ink);
     oval(.34*sign,-.086,.064,.031,'#ed97788c');
   }
   oval(0,.003,.052,.011,ink);
   return null;
 }
 if(id===8){
   for(let j=0;j<6;j++)for(let i=-3;i<=3;i++){
     const x=i*.187+(j%2)*.084, y=-.354+j*.174;
     if(Math.abs(x)<.31&&Math.abs(y)<.19)continue;
     oval(x,y,.016,.032,'#ffda8f',x*.6);
   }
 }
 if(id===9||id===15){
   oval(-.34,-.286,.09,.039,'#ffffffbf',-.8);oval(-.43,-.155,.028,.028,'#ffffffcf');
   for(let n=0;n<15;n++){
     const x=rng()*1.11-.55,y=rng()*1.2-.55;
     if(Math.abs(x)<.31 && Math.abs(y-.15)<.18)continue;
     const r=.009+rng()*.025;
     oval(x,y,r,r,'#fff9');oval(x+.004,y+.004,r*.77,r*.77,'#649fe990');
   }
 }
 if(id===10)return null;
 if(id===12)for(const s of [-1,1])for(let i=0;i<3;i++)oval(s*.43,.14+i*.07,.097,.009,ink,(i-1)*.19*s);
 if(id===16)for(let i=0;i<370;i++){
   const x=rng()*1.3-.65,y=rng()*1.42-.69;
   oval(x,y,.007,.01,'#fff5dee0',rng()*Math.PI);
 }
 if(id===18){
   for(let i=0;i<8;i++){
     const x=(i%4-1.5)*.297,y=i<4?-.29:.321;
     oval(x,y-x*.204,.069,.059,'#e04e69');
     oval(x,y-x*.204,.046,.043,'#ffaaa0');
   }
 }
 return [[0,0,1],[0,0,1],[0,.17,1],[0,.061,.93],[0,.105,1],null,[0,.216,.81],[0,.053,1],[0,.046,.84],[0,.071,.91],[0,.186,.95],[0,.186,.95],[0,.052,1],[0,.008,.93]][id-5];
}
