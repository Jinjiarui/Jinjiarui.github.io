// Each bake doubles the weight of two matching macarons. Once the box
// runs out of ingredients, only the sweets on the tray can be merged.
const batchSize=256,portion=8;
const fees={16:1,32:2,64:4,128:7,256:12,512:23,1024:47,2048:220};
const sweetBonus=Object.entries(fees).reduce((sum,[weight,tip])=>sum+batchSize*portion/weight*tip,0);
try{
 const saved=JSON.parse(sessionStorage.getItem(walletKey));
 for(const [key,maximum] of Object.entries({hearts:heartBonus,sweets:sweetBonus})){
   const value=saved?.[key];
   if(Number.isInteger(value)&&value>=0&&value<=maximum)best[key]=value;
 }
}catch{}
showWallet();
function slide(cells,axis){
 const next=Array(16).fill(0),combos=[],moves=[];
 for(let line=0;line<4;line++){
   const slot=j=>{
     const k=axis==='right'||axis==='down'?3-j:j;
     return axis==='left'||axis==='right'?line*4+k:k*4+line;
   };
   const indices=[0,1,2,3].map(slot).filter(i=>cells[i]);
   let column=0;
   for(let i=0;i<indices.length;i++){
     const from=indices[i],to=slot(column++),value=cells[from];
     moves.push({from,to});
     if(cells[indices[i+1]]===value){
       moves.push({from:indices[++i],to});
       next[to]=value*2;
       combos.push({to,tip:fees[next[to]]});
     }else next[to]=value;
   }
 }
 return {next,combos,moves,changed:moves.some(m=>m.from!==m.to)};
}
const board=$('board'),axes=['left','right','up','down'];
let cells,remaining,jar,merged,finished,gesture,turn;
function nextBatch(){
 return Math.min(remaining,turn%3===2?2:1);
}
function serve(){
 if(!remaining)return;
 const empty=cells.map((n,k)=>n?-1:k).filter(k=>k>=0);
 if(!empty.length)return;
 const slot=empty[Math.floor(Math.random()*empty.length)];
 cells[slot]=portion;remaining--;
}
function drawTray(result){
 board.replaceChildren();
 cells.forEach((n,i)=>{
   const well=document.createElement('div');board.append(well);
   if(!n)return;
   const tile=document.createElement('div');tile.className='macaron m'+n;
   tile.innerHTML='<span>'+n+'</span>';well.append(tile);
   const hit=result?.combos.find(c=>c.to===i);
   const shift=result?.moves.find(c=>c.to===i);
   if(hit){
     const note=document.createElement('i');note.textContent='+¥'+hit.tip;well.append(note);
     note.onanimationend=()=>note.remove();
     tile.classList.add('pop');
   }else if(shift&&tile.animate&&!quiet.matches){
     const dx=(shift.from%4-i%4)*110,dy=(Math.floor(shift.from/4)-Math.floor(i/4))*110;
     tile.animate([{transform:'translate('+dx+'%,'+dy+'%)'},{transform:'none'}],{duration:125,easing:'ease-out'});
   }
 });
 $('left').textContent='剩余 '+remaining+' 块';
 const next=nextBatch();
 $('combo').textContent=next?'下步 +'+next+' 块':'合并 '+merged+' 次';
 $('combo').classList.toggle('rush',next===2);
 $('jar').textContent='本局 +¥'+jar;
 $('arrange').hidden=remaining>0||cells.includes(batchSize*portion)||axes.some(axis=>slide(cells,axis).combos.length);
}
function freshBatch(){
 cells=Array(16).fill(0);cells[5]=cells[9]=cells[10]=portion;
 remaining=batchSize-3;jar=0;merged=0;turn=0;finished=false;gesture=null;
 $('mergeDone').hidden=true;$('bank').disabled=true;drawTray();
}
function collect(title){
 finished=true;$('bank').disabled=true;$('arrange').hidden=true;
 $('mergeDone').hidden=false;
 $('mergeTitle').textContent=title;
 $('payInfo').textContent='合并 '+merged+' 次，本局 +¥'+jar+'。红包合计';
 settle('sweets',jar);shower();
}
function bakeMove(dir){
 if(finished)return;
 const res=slide(cells,dir);
 if(!res.changed)return;
 cells=res.next;
 for(const combo of res.combos){jar+=combo.tip;merged++}
 $('bank').disabled=merged===0;
 const count=nextBatch();
 turn++;
 for(let j=0;j<count;j++)serve();
 drawTray(res);
 if(cells.includes(batchSize*portion))collect('合成了 2048 生日甜点！');
 else if(remaining>0&&!axes.some(axis=>slide(cells,axis).changed))collect('甜点装满啦！');
}
board.onpointerdown=e=>{
 if(finished||gesture||e.button!==0)return;
 board.setPointerCapture(e.pointerId);
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
};
board.onpointerup=e=>{
 if(e.pointerId!==gesture?.id)return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
 gesture=null;
 if(Math.max(Math.abs(dx),Math.abs(dy))<15)return;
 bakeMove(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
};
board.onpointercancel=board.onlostpointercapture=()=>gesture=null;
window.addEventListener('keydown',e=>{
 if($('merge').hidden||$('recipe').open||e.metaKey||e.altKey||e.ctrlKey)return;
 const axis=e.key.replace('Arrow','').toLowerCase();
 if(!axes.includes(axis))return;
 e.preventDefault();if(!e.repeat)bakeMove(axis);
});
$('recipeText').textContent='每盘共 '+batchSize+' 块 '+portion+' 克甜点。每移动三步，依次补 1、1、2 块，空位不足时只补满空位。合成 2048 克共得 ¥'+sweetBonus+'。出完后若无法直接合并，可整理托盘。';
$('fees').innerHTML=Object.entries(fees).map(([weight,value])=>'<span>合成 '+weight+'</span><b>+ ¥'+value+'</b>').join('');
$('payTable').onclick=()=>$('recipe').showModal();
$('closeHelp').onclick=()=>$('recipe').close();
$('newBatch').onclick=freshBatch;
$('bank').onclick=()=>collect('啃啃的生日红包');
// When the supply is gone, sliding alone can leave the last pairs separated.
$('arrange').onclick=()=>{
 if(finished||$('arrange').hidden)return;
 // The smallest remaining weight occurs an even number of times.
 cells.sort((a,b)=>(a||Infinity)-(b||Infinity));
 drawTray();
};
freshBatch();
