// This renderer shares the decoration coordinates and candle state with the SVG view.
(()=>{
 if(!window.THREE)return;
 const T=window.THREE, canvas=$('model'), view=$('view');
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}
 catch{return}
 const world=new T.Scene(),root=new T.Group(),camera=new T.OrthographicCamera(-220,220,175,-175,1,1800);
 camera.position.set(0,497,905);camera.lookAt(0,84,0);camera.updateMatrixWorld();
 renderer.setSize(880,700,false);
 const ambient=new T.HemisphereLight(0xfff5ed,0xffcfcd,1.85);
 world.add(root,ambient);
 const key=new T.DirectionalLight(0xfff2de,2.05);
 key.position.set(-300,600,370);world.add(key);
 const rim=new T.DirectionalLight(0xffebee,1.2);rim.position.set(270,180,-340);world.add(rim);
 const matte=new T.MeshStandardMaterial({roughness:.69}),flat=new T.MeshBasicMaterial();
 const sphere=new T.SphereGeometry(1,20,14),peg=new T.CylinderGeometry(1,1,1,72);
 const ring=new T.TorusGeometry(178,2.1,10,96);
 function swirl(){
   const g=new T.SphereGeometry(1,32,18),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
     const t=(p.getY(i)+1)/2,phase=Math.atan2(p.getZ(i),p.getX(i));
     const k=(1.24-.76*t)*(1+.19*Math.cos(6*phase-6*t));
     p.setXYZ(i,p.getX(i)*k+t**6*.33,p.getY(i)+.38*t**6,p.getZ(i)*k);
   }
   g.computeVertexNormals();return g;
 }
 const cream=swirl();
 const starPath=new T.Shape();
 for(let j=0;j<10;j++){
   const a=j*Math.PI/5,r=j%2?8:15;
   starPath[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
 }
 starPath.closePath();
 const star=new T.ExtrudeGeometry(starPath,{depth:4,bevelSize:2,bevelThickness:2,bevelSegments:3});
 star.center();
 const berry=new T.SphereGeometry(1,24,18);
 const bp=berry.attributes.position;
 for(let j=0;j<bp.count;j++){
   const k=.9-.29*bp.getY(j);bp.setXYZ(j,bp.getX(j)*k,bp.getY(j),bp.getZ(j)*k);
 }
 berry.computeVertexNormals();
 const icing=new T.SphereGeometry(1,128,26);
 const positions=icing.attributes.position;
 for(let j=0;j<positions.count;j++){
   const x=positions.getX(j),y=positions.getY(j),z=positions.getZ(j);
   const angle=Math.atan2(z,x),drop=1+Math.cos(angle*18);
   const radius=163*Math.sqrt(Math.max(0,1-y*y))**.24;
   positions.setXYZ(j,Math.cos(angle)*radius,111+14*y-(y<0?(10+6*Math.sin(7*angle))*drop*Math.sin(-y*Math.PI):0),Math.sin(angle)*radius);
 }
 icing.computeVertexNormals();
 const batch=new Map(),helper=new T.Object3D();
 let tag=null,surfaceOffset=0;
 function put(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(!batch.has(geo))batch.set(geo,[]);
   helper.position.set(x,y+surfaceOffset,z);helper.scale.set(w,h,d);helper.rotation.set(rx,ry,rz);helper.updateMatrix();
   batch.get(geo).push([helper.matrix.clone(),new T.Color(c),tag]);
 }
 const ball=(...args)=>put(sphere,...args);
 // Build the lower tiers below the decorated top so all user placements survive.
 const gilt=new T.MeshStandardMaterial({roughness:.28,metalness:.36,emissive:0x673009,emissiveIntensity:.28});
 const trim=new T.TorusGeometry(1,.009,8,112);
 function patisserie(top,base,sauce){
   const {lower,plate,depth,height:h}=tierPlan();
   put(peg,0xae693b,0,-depth-14,0,plate-8,13,plate-8);
   put(peg,0xffefcd,0,-depth-4,0,plate,9,plate);
   for(const rad of [plate-23,plate-4])put(trim,0xffc864,0,-depth+1,0,rad,rad,rad,Math.PI/2);
   for(const {r,y} of lower){
     put(peg,top,0,y+h*.5,0,r,h,r);
     put(peg,base,0,y+h*.29,0,r+1,h*.3,r+1);
     put(peg,0xfff2db,0,y+h*.96,0,r+1,h*.08,r+1);
     if(h<24)continue;
     const count=Math.round(r/16),size=Math.min(1,h/84,3/lower.length);
     put(trim,0xffcb67,0,y+h*.43,0,r+2,r+2,r+2,Math.PI/2);
     for(let j=0;j<count;j++){
       const a=j*2*Math.PI/count,cs=Math.cos(a),sn=Math.sin(a);
       const radius=r-25*size;
       put(cream,0xffeed3,radius*cs,y+h+14*size,radius*sn,18*size,16*size,18*size,0,-a);
       // Scalloped pearl garlands with a gold sugar bead at each pin.
       for(let k=0;k<9;k++){
         const angle=a+k*2*Math.PI/(count*9),sz=(k?4.3:7)*Math.min(1,h/58);
         ball(k?0xffdf9f:sauce,(r+2)*Math.cos(angle),y+h*(.83-.23*Math.sin(Math.PI*k/9)),(r+2)*Math.sin(angle),sz,sz,sz);
       }
     }
   }
 }
 function cakeBody(topHeight){
   const ratio=topHeight/125;
   const [,top,base,sauce,crumb]=flavors[flavor];
   if(mode==='options'){
     put(peg,0xf3bba5,0,-9,0,194,10,194);
     put(peg,0xfff6e4,0,-3,0,199,9,199);
     put(ring,0xf9c980,0,2,0,1.06,1.06,1.06,Math.PI/2);
   }else patisserie(top,base,sauce);
   put(peg,flavor===0?0xf89ba5:crumb,0,56*ratio,0,156,108*ratio,156);
   // Sugar pearls at the base and tiny, stable sprinkles across the frosting.
   for(let k=0;k<96;k++){
     const a=k*2.4,r=133*Math.sqrt((k+.5)/96);
     const tint=[0xff6b70,0xf8b732,0xb086ee,0x77c199,0xffffff][k%5];
     ball(tint,r*Math.cos(a),topHeight+.6,r*Math.sin(a),3.7,1.15,1.26,0,a*7.2);
     ball(0xffebcf,Math.cos(a)*156,29*ratio,Math.sin(a)*156,3,3,3);
   }
   put(peg,top,0,57*ratio,0,157,24*ratio,157);
   put(peg,base,0,105*ratio,0,159,22*ratio,159);
   put(icing,flavor===0?0xffe2dc:base,0,0,0,1,ratio,1);
   put(peg,top,0,topHeight-ratio,0,147,3*ratio,147);
   for(let j=0;j<32;j++){
     const a=j*Math.PI/16,x=Math.cos(a),z=Math.sin(a);
     ball(sauce,x*155,57*ratio,z*155,8,8*ratio,8);
   }
   for(const {id,angle,top:upper} of dollops){
     const x=Math.cos(angle),z=Math.sin(angle);
     tag=mode==='options'?{cream:id}:null;
     if(upper)put(cream,0xfff8e7,x*140,topHeight+10,z*140,17,16,17,0,-angle);
     else put(cream,0xfff2da,x*158,12*ratio,z*158,15,12*ratio,15,0,-angle);
   }
   tag=null;
   // Translate the toppings as a unit, preserving fruit and candle proportions.
   surfaceOffset=topHeight-125;
   stickers.forEach(({x,y,i,a},j)=>{
     tag={fruit:j};
     let u=(x-220)*.94,v=(y-132)*2.32;
     if(mode!=='options' && Math.abs(v)<33 && Math.abs(u)<candleText.length*35+16){
       v=-42;
     }
     if(i===0){
       put(berry,0xf4414b,u,144,v,19,22,19,.17,0,a*.006);
       for(let k=0;k<5;k++){
         const b=k*1.2566;
         ball(0x69a64d,u+Math.cos(b)*7,163,v+Math.sin(b)*7,9,2.6,4,0,-b);
       }
       for(let k=0;k<15;k++){
         const b=k*2.4,t=(k%3-1)*.47,r=19*(.9-.29*t)*Math.sqrt(1-t*t);
         const dx=r*Math.cos(b),dy=t*22,dz=r*Math.sin(b),alpha=a*.006;
         const xx=dx*Math.cos(alpha)-dy*Math.sin(alpha),yy=dy*Math.cos(alpha)+dx*Math.sin(alpha);
         ball(0xffdf8b,u+xx,144+yy*.986-dz*.169,v+dz*.986+yy*.169,1.25,1.8,1.25);
       }
     }else if(i===1){
       ball(0x5e65aa,u,140,v,16,15,16);ball(0x343964,u,154,v,6,2,6);
     }else if(i===2){
       ball(0xd21f49,u,140,v,15,15,15);
       ball(0xffb5c1,u-6,148,v+10,3,3,2);
       put(peg,0x79512d,u+4,162,v,1.2,23,1.2,0,0,-.39);
       ball(0x77aa42,u,170,v,10,2,4,0,0,.28);
     }else if(i===3){
       put(star,0xffc133,u,137,v,1,1,1,-1.08,0,a*.017);
     }else if(i===4){
       put(cream,0xfff3d8,u,140,v,20,19,20,0,a*.017);
     }else{
       for(let k=0;k<5;k++){
         const b=k*Math.PI*2/5+a*.017;
         ball(0xff899c,u+Math.cos(b)*11,132,v+Math.sin(b)*11,10,6,8,0,-b);
       }
       ball(0xffc744,u,137,v,8,7,8);
     }
   });
   tag=null;surfaceOffset=0;
 }
 let flames=[];
 const fire=new T.SphereGeometry(1,16,12);
 const fp=fire.attributes.position;
 for(let i=0;i<fp.count;i++){
   const scale=1-.48*fp.getY(i);
   fp.setXYZ(i,fp.getX(i)*scale,fp.getY(i),fp.getZ(i)*scale);
 }
 const halo=document.createElement('canvas');halo.width=halo.height=96;
 const brush=halo.getContext('2d'),fade=brush.createRadialGradient(48,48,0,48,48,48);
 fade.addColorStop(0,'#fff3b0');fade.addColorStop(.23,'#ffbf5190');fade.addColorStop(.68,'#ffac4120');fade.addColorStop(1,'#ff8a1b00');
 brush.fillStyle=fade;brush.fillRect(0,0,96,96);
 const haloMat=new T.SpriteMaterial({map:new T.CanvasTexture(halo),transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 const candlesByShape=new Map(),waxMaterials=[];
 function waxShape(ch){
   if(candlesByShape.has(ch))return candlesByShape.get(ch);
   const shape=new T.Shape();
   outlines[ch].split(' Z').filter(path=>path.trim()).forEach((contour,index)=>{
     const pen=index?new T.Path():shape;
     const ops=contour.trim().match(/[A-Z][^A-Z]*/g);
     for(const op of ops){
       const v=op.slice(1).trim().split(/\s+/).map((value,k)=>k%2?84-Number(value):Number(value)-30);
       const method={M:'moveTo',L:'lineTo',C:'bezierCurveTo',Q:'quadraticCurveTo'}[op[0]];
       pen[method](...v);
     }
     pen.closePath();
     if(index)shape.holes.push(pen);
   });
   const geo=new T.ExtrudeGeometry(shape,{depth:11,curveSegments:16,bevelSegments:4,bevelThickness:2,bevelSize:1.7});
   geo.translate(0,0,-5.5);
   candlesByShape.set(ch,geo);return geo;
 }
 function waxPaint(i){
   if(waxMaterials[i])return waxMaterials[i];
   const surface=document.createElement('canvas');surface.width=surface.height=128;
   const b=surface.getContext('2d');
   b.fillStyle=wax[i];b.fillRect(0,0,128,128);
   b.fillStyle='#ffeeda';b.fillRect(0,16,128,40);
   const tex=new T.CanvasTexture(surface);
   tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
   tex.repeat.set(.067,.067);tex.rotation=.31;
   const face=new T.MeshStandardMaterial({map:tex,roughness:.41,emissive:wax[i],emissiveIntensity:.135});
   const edge=new T.MeshStandardMaterial({color:wax[i],roughness:.51,emissive:wax[i],emissiveIntensity:.085});
   return waxMaterials[i]=[face,edge];
 }
 function candles(topHeight){
   if(mode==='options')return;
   candlePlan().forEach(({ch,scale,x,top},j)=>{
     const z=0,y=topHeight+(84-top)*scale+5;
     tag={wick:j};
     put(peg,0xffe9bc,x,topHeight+17,z,4,34,4);
     const waxBody=new T.Mesh(waxShape(ch),waxPaint(j));
     waxBody.scale.setScalar(scale);waxBody.position.set(x,topHeight+5,z);
     waxBody.userData.wick=j;root.add(waxBody);
     put(peg,0x523024,x,y+5,z,1.32,12,1.32);
     if(lit[j]){
       const light=new T.PointLight(0xffa04b,3600,160);
       light.position.set(x,y+24,z+6);root.add(light);
       const glow=new T.Sprite(haloMat);
       glow.position.set(x,y+24,z+9);glow.scale.set(132,132,1);root.add(glow);
       const ember=new T.Mesh(fire,flameMat);
       ember.position.set(x,y+24,z);ember.scale.set(6.2,19,6.2);root.add(ember);
       const core=new T.Mesh(fire,coreMat);
       core.position.set(x,y+22,z+4);core.scale.set(3.6,13,3.6);root.add(core);
       light.userData={slot:j,glow,ember,core};flames.push(light);
     }
     tag=null;
   });
 }
 const flameMat=new T.MeshBasicMaterial({color:0xffae3e}),coreMat=new T.MeshBasicMaterial({color:0xffffdf});
 let lastMode='options';
 let spin=0,raf=0,last=0,active=true;
 giftTarget=(x,y,height=141)=>{
   spin=0;
   const p=root.localToWorld(new T.Vector3((x-220)*.94,height,(y-132)*2.32)).project(camera);
   return [(1+p.x)/2,(1-p.y)/2];
 };
 // Sample local surfaces, including the real toppings, before projecting the
 // rotating point cloud. Avoid a WebGL readback on mobile.
 sampleCake=()=>{
   spin=0;
   const points=[],p=new T.Vector3();
   const emit=(x,y,z,m,tint)=>{
     p.set(x,y,z).applyMatrix4(m).multiplyScalar(root.scale.x);
     points.push([p.x,p.y,p.z,tint]);
   };
   for(const [geo,instances] of batch){
     for(const [m,color,tag] of instances){
       const {r,g,b}=color;
       const tint=b>r&&b>g?4:g>r?5:r>g*2?2:b<.28?1:0;
       if(geo===peg){
         const rad=Math.hypot(...m.elements.slice(0,3)),h=m.elements[5];
         if(rad<5&&!tag)continue;
         // Rings of icing and the exposed sides of the sponge.
         const n=Math.round(rad*2.5+h);
         for(let k=0;k<n;k++){
           const a=k*2.399963,edge=k%4;
           emit(Math.cos(a),edge===0 ? .5 :edge===1?-.5:Math.random()-.5,Math.sin(a),m,tint);
         }
       }else if(geo===trim){
         for(let k=0;k<210;k++){
           const a=k*Math.PI/105;
           emit(Math.cos(a),Math.sin(a),0,m,1);
         }
       }else{
         const pos=geo.attributes.position;
         const size=Math.hypot(...m.elements.slice(0,3));
         const n=geo===icing?600:tag&&size>6?42:geo===cream||geo===berry?14:2;
         for(let k=0;k<n;k++){
           const j=Math.floor(Math.random()*pos.count);
           emit(pos.getX(j),pos.getY(j),pos.getZ(j),m,tint);
         }
       }
     }
   }
   for(const obj of root.children){
     if(obj.userData.wick===undefined)continue;
     obj.updateMatrix();
     const v=obj.geometry.attributes.position;
     for(let j=0;j<v.count;j+=Math.max(1,Math.floor(v.count/440))){
       emit(v.getX(j),v.getY(j),v.getZ(j),obj.matrix,2);
     }
   }
   return {points,yaw:root.rotation.y};
 };
 const cast=new T.Raycaster();
 function render(now){
   raf=0;
   if(!active||$('bakery').hidden||document.hidden)return;
   const dt=Math.min(.05,(now-last)/1000);last=now;
   root.rotation.y+=spin*dt;spin*=Math.exp(-5*dt);
   const wind=Number($('wish').style.getPropertyValue('--air'))||0;
   for(const light of flames){
     const {slot,glow,ember,core}=light.userData;
     const wobble=quiet.matches?0:Math.sin(now*.014+slot*5)+.5*Math.sin(now*.026+slot*11);
     const strength=(1-wind*.65)*(1+.055*wobble);
     light.intensity=7300*strength;
     glow.scale.setScalar(91*strength);
     ember.scale.y=19*strength;core.scale.y=13*strength;
     ember.rotation.z=core.rotation.z=.07*wobble-.85*wind;
     ember.position.x=core.position.x=light.position.x+wind*10;
   }
   renderer.render(world,camera);
   if(Math.abs(spin)>.01 || flames.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)wake();
 }
 function wake(){if(!raf)raf=requestAnimationFrame(render)}
 function rebuild(){
   if(!active)return;
   if(mode==='wish' && lastMode!=='wish'){spin=0;root.rotation.y=0}
   lastMode=mode;
   const sceneNight=mode!=='options';
   const {scale,center,topHeight}=tierPlan();
   root.scale.setScalar(sceneNight?scale:1);
   camera.position.set(0,sceneNight?center+185:497,905);
   camera.lookAt(0,sceneNight?center:84,0);camera.updateMatrixWorld();
   ambient.intensity=mode==='wish' ? .76 : sceneNight?1.1:1.74;
   rim.intensity=sceneNight ? .56 : 1.28;
   key.intensity=mode==='wish'? .93 : sceneNight? 1.34 : 1.86;
   for(const obj of root.children)if(obj.isInstancedMesh)obj.dispose();
   root.clear();batch.clear();flames=[];
   cakeBody(sceneNight?topHeight:125);candles(topHeight);
   for(const [geometry,instances] of batch){
     const mesh=new T.InstancedMesh(geometry,geometry===trim?gilt:geometry===fire?flat:matte,instances.length);
     mesh.userData.targets=[];
     instances.forEach(([m,c,id],k)=>{mesh.setMatrixAt(k,m);mesh.setColorAt(k,c);mesh.userData.targets.push(id)});
     root.add(mesh);
   }
   wake();
 }
 function hit(e){
   const rect=canvas.getBoundingClientRect();
   cast.setFromCamera({x:(e.clientX-rect.left)*2/rect.width-1,y:1-(e.clientY-rect.top)*2/rect.height},camera);
   const first=cast.intersectObjects(root.children.filter(m=>m.isInstancedMesh || m.userData.wick!==undefined),false)[0];
   const item=first?.object.userData.targets?.[first.instanceId]??first?.object.userData;
   if(mode==='wish'){
     if(item?.wick!==undefined)blowOne(item.wick);
     else{
       for(const l of flames){
         const p=l.getWorldPosition(new T.Vector3()).project(camera);
         if(Math.hypot((p.x+1)*rect.width/2+rect.left-e.clientX,(1-p.y)*rect.height/2+rect.top-e.clientY)<22){
           blowOne(l.userData.slot);break;
         }
       }
     }
   }else if(mode==='options'){
     if(item?.cream!==undefined){removeDollop(item.cream);return}
     if(item?.fruit!==undefined){remember();stickers.splice(item.fruit,1);draw();return}
     const p=cast.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-125),new T.Vector3());
     if(p && Math.hypot(p.x,p.z)<154){
       root.worldToLocal(p);add(p.x/.94+220,p.z/2.32+132);
     }
   }
 }
 let drag=null;
 canvas.onpointerdown=e=>{
   if(drag)return;
   canvas.setPointerCapture(e.pointerId);spin=0;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,rotation:root.rotation.y,lastX:e.clientX,last:e.timeStamp,moved:false};
 };
 canvas.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x;
   if(Math.hypot(dx,e.clientY-drag.y)>5)drag.moved=true;
   if(!drag.moved)return;
   const speed=5/canvas.clientWidth;
   root.rotation.y=drag.rotation+dx*speed;
   drag.velocity=(e.clientX-drag.lastX)*speed*1000/Math.max(10,e.timeStamp-drag.last);
   drag.lastX=e.clientX;drag.last=e.timeStamp;wake();
 };
 canvas.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.moved)hit(e);
   else if(e.timeStamp-drag.last<90)spin=Math.min(4,Math.max(-4,drag.velocity));
   drag=null;wake();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();root.rotation.y+=e.key==='ArrowLeft'?-.4:.4;wake()}
   if(e.key==='Enter'){if(mode==='options')add(220,132);else if(mode==='wish')blowOne(lit.indexOf(true))}
 };
 function toggle(on){
   active=on;canvas.hidden=!on;$('cake').style.visibility=on?'hidden':'visible';
   view.textContent=on?'切换 2D':'切换 3D';
   if(mode==='options')$('hint').textContent=on?'左右滑动旋转蛋糕，轻点添加或取下装饰':'选好装饰，点蛋糕放上去，再点一下就能取下';
   rebuild();
 }
 view.onclick=()=>toggle(!active);
 canvas.onwebglcontextlost=()=>{toggle(false);view.hidden=true};
 document.addEventListener('visibilitychange',wake);
 try{toggle(true);view.hidden=false;render3D=rebuild}
 catch{toggle(false);view.hidden=true}
})();
