// Each face is shared by the merge board, the album and the matching game.
const faces={
 8:['狗狗','dog'],16:['兔兔','bunny'],32:['虎虎','wink'],
 64:['虎虎咬咬','bite'],128:['虎虎啃啃','nibble'],
 256:['双心虎虎','double'],512:['飞吻虎虎','kiss'],
 1024:['抱心虎虎','hug'],2048:['生日虎虎','crown']
};
function snackFace(nibble){
 const eyes=nibble?'<path d="m25 39 8 4-8 4m50-8-8 4 8 4" fill="none"/>'
 :'<g fill="#704e43" stroke="none"><circle cx="29" cy="43" r="4"/><circle cx="71" cy="43" r="4"/></g>';
 const food=nibble?'<path d="M43 61Q46 69 53 65Q57 73 65 69Q76 91 51 94C24 93 26 65 43 61" fill="#d9944b"/><path d="m43 74 2 1m10 9 2-2m-10 4h1m11-25h1m7-6h1"/>'
 :'<path d="M48 89Q17 53 49 62Q85 50 54 89Q51 93 48 89" fill="#ff5361"/><path fill="#97c766" d="m38 61 4-4 7 2 6-5 6 7-10 5Z"/><path stroke="#ffedac" stroke-width="3" d="M44 71h.1m12 0h.1m-6 8h.1"/>';
 return '<svg aria-hidden="true" viewBox="0 0 100 100" fill="#ffd58a" stroke="#704e43" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+
 '<path d="M15 29C3 11 27-1 35 16Q50 13 65 16C74 0 95 12 85 28Q92 35 94 48Q106 68 73 72Q74 94 50 91Q24 95 27 72Q-3 70 6 49Q7 38 15 29Z"/>'+
 '<path fill="#ffecc0" stroke="none" d="M19 23Q12 13 23 13L30 18ZM72 18Q90 8 81 24Z"/>'+
 '<path d="M46 22H54M50 22V33M47 27H53M44 33H56M6 48l7 4m-7 5 8 4m80-13-7 4m7 5-8 4M48 45h4"/>'+
 '<g fill="#ffad52" stroke="none"><circle cx="22" cy="52" r="8"/><circle cx="78" cy="52" r="8"/></g>'+eyes+
 (nibble?'<path d="M44 53q7-4 7 1t6 0" fill="none"/>':'<path d="M43 52Q50 71 57 52Z" fill="#ec8072"/>')+
 '<g class="snack">'+food+'<ellipse cx="30" cy="77" rx="8" ry="7"/><ellipse cx="70" cy="77" rx="8" ry="7"/></g></svg>';
}
const portraits={};
for(const [n,[name,pose]] of Object.entries(faces)){
 const snack=pose==='bite'||pose==='nibble';
 portraits[n]='<span role="img" aria-label="'+name+'" class="portrait '+(snack?'':'friend ')+pose+'">'+(snack?snackFace(pose==='nibble'):'')+'</span>';
}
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
