// A single foreground canvas follows the active dialog into the top layer.
(()=>{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.className='tap-sparks';canvas.setAttribute('aria-hidden','true');
 const bursts=[],colors=['#ffb95e','#fff5bc','#ff8478','#93e4dc','#ffc3b2'];
 let start,frame;
 function draw(now){
   ctx.clearRect(0,0,innerWidth,innerHeight);
   while(bursts.length&&now-bursts[0].time>820)bursts.shift();
   for(const b of bursts){
     const t=Math.max(0,now-b.time)/820;
     const radius=1-(1-t)**3;
     for(const p of b.rays){
       const x=b.x+p.dx*radius,y=b.y+p.dy*radius+t*t*29;
       ctx.globalAlpha=(1-t*t)*p.light;
       ctx.strokeStyle=p.color;ctx.lineWidth=p.width*(1-t*.69);
       ctx.beginPath();
       ctx.moveTo(x,y);
       ctx.lineTo(x-p.dx*(1-t)**3*.22,y-p.dy*(1-t)**3*.22-1);ctx.stroke();
       if(p.star){
         const r=4*(1-t);
         ctx.fillStyle=p.color;ctx.beginPath();
         ctx.moveTo(x,y-r*1.6);ctx.lineTo(x+r*.3,y-r*.3);ctx.lineTo(x+r,y);
         ctx.lineTo(x+r*.3,y+r*.3);ctx.lineTo(x,y+r*1.6);ctx.lineTo(x-r*.3,y+r*.3);
         ctx.lineTo(x-r,y);ctx.lineTo(x-r*.3,y-r*.3);ctx.fill();
       }
     }
   }
   frame=bursts.length?requestAnimationFrame(draw):0;
   if(!frame)canvas.remove();
 }
 function burst(x,y){
   const holder=$('album').open?$('album'):document.body;
   if(canvas.parentElement!==holder){bursts.length=0;holder.append(canvas)}
   const dpr=Math.min(devicePixelRatio||1,2);
   if(canvas.width!==Math.round(innerWidth*dpr)||canvas.height!==Math.round(innerHeight*dpr)){
     canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);
     ctx.scale(dpr,dpr);ctx.lineCap='round';
   }
   const rays=[],radius=Math.min(98,innerWidth*.21);
   for(let i=0;i<26;i++){
     const a=i*2.4+Math.random()*.16,r=radius*(.35+Math.random()*.65);
     rays.push({dx:Math.cos(a)*r,dy:Math.sin(a)*r,light:.7+Math.random()*.3,
       width:1.6+Math.random()*1.6,color:colors[i%colors.length],star:i%4===0});
   }
   if(bursts.length>=5)bursts.shift();
   bursts.push({time:performance.now(),rays,x,y});
   if(!frame)frame=requestAnimationFrame(draw);
 }
 document.addEventListener('pointerdown',e=>{
   start=null;
   if(!ctx||quiet.matches||!e.isPrimary||e.button!==0)return;
   if(e.target.closest('button,input,a,label,#game,#merge,#pairs,#stack,#recipe'))return;
   start={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId};
 },true);
 document.addEventListener('pointercancel',()=>start=null,true);
 document.addEventListener('pointerup',e=>{
   if(!start||e.pointerId!==start.id)return;
   if(e.timeStamp-start.t<550&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<7)burst(e.clientX,e.clientY);
   start=null;
 },true);
})();
