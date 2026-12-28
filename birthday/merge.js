// Each face is shared by the merge board, the album and the matching game.
const faces={
 8:['狗狗','dog'],16:['兔兔','bunny'],32:['虎虎','wink'],
 64:['虎虎咬咬','bite'],128:['虎虎啃啃','nibble'],
 256:['双心虎虎','double'],512:['飞吻虎虎','kiss'],
 1024:['抱心虎虎','hug'],2048:['生日虎虎','crown']
};
const portraits={};
for(const [n,[name,pose]] of Object.entries(faces)){
 const snack=pose==='bite'||pose==='nibble';
 portraits[n]='<span role="img" aria-label="'+name+'" class="portrait '+(snack?'snack ':'friend ')+pose+'"></span>';
}
const batchSize=256,portion=8;
const fees={16:1,32:2,64:3,128:6,256:10,512:18,1024:39,2048:120};
const sweetBonus=Object.entries(fees).reduce((sum,[weight,tip])=>sum+batchSize*portion/weight*tip,0);
const pairMax=matching.pairs*matching.perPair+matching.bonus;
$('walletLimit').textContent='每款取已结算的最高分，合计最高 ¥'+(prizes.base+heartBonus+sweetBonus+pairMax).toLocaleString('en-US');
try{
 const saved=JSON.parse(sessionStorage.getItem(walletKey));
 // Previous rounds only stored amounts, with both games worth 998 each.
 const legacy=saved?null:JSON.parse(sessionStorage.getItem('birthday-best-v2'));
 for(const [key,maximum] of Object.entries({hearts:heartBonus,sweets:sweetBonus,pairs:pairMax})){
   let value=saved?.[key];
   if(legacy&&key!=='pairs'&&Number.isInteger(legacy[key])&&legacy[key]>=0&&legacy[key]<=998){
     value=Math.round(legacy[key]*maximum/998);
   }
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
   const tile=document.createElement('div');tile.className='animal m'+n;
   tile.innerHTML=portraits[n]+'<small>'+n+'</small>';well.append(tile);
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
 $('left').textContent='剩余 '+remaining+' 只';
 const next=nextBatch();
 $('combo').textContent=next?'下步 +'+next+' 只':'合并 '+merged+' 次';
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
 if(cells.includes(batchSize*portion))collect('合成了 2048 生日虎虎！');
 else if(remaining>0&&!axes.some(axis=>slide(cells,axis).changed))collect('棋盘满啦！');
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
$('recipeText').textContent='两只相同的角色合成下一种。每三步依次补 1、1、2 只狗狗，合出生日虎虎共得 ¥'+sweetBonus+'。全部出场后，若无法直接合并，可以整理棋盘。';
$('fees').innerHTML=Object.entries(faces).map(([n,[name]])=>'<div class="m'+n+'">'+portraits[n]+'<span>'+name+' <small>'+n+'</small></span><b>'+(fees[n]?'+¥'+fees[n]:'起点')+'</b></div>').join('');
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
