(()=>{
 const album=$('album'),pages=[...$('albumPages').children];
 const prev=$('albumPrev'),next=$('albumNext'),last=pages.length-1;
 const sound=albumSound(album);
 let index=0,swipe;
 function flip(page){
   sound.start();
   sound.cue(page>index?pages[page].querySelector('img')?.dataset.sound||'paper':'paper');
   turn(page);
 }
 function turn(page){
   const backwards=page<index;
   index=page;
   pages.forEach((sheet,i)=>sheet.hidden=i!==page);
   prev.disabled=!page;
   next.textContent=page===last?'再看一遍 ↻':page===last-1?'读信 →':'下一张 →';
   $('albumTitle').textContent=page===last?'给今天的你':'如果小时候就认识你';
   $('albumCount').textContent=page===last?'♥':('0'+(page+1)+'  /  0'+last);
   $('cakeReturn').hidden=page!==last;
   if(!quiet.matches&&pages[page].animate){
     pages[page].animate([{opacity:0,transform:'translateX('+(backwards?-18:18)+'px) rotate('+(backwards?-3:3)+'deg)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
   }
 }
 function openAlbum(event){
   if(album.open)return;
   for(const img of album.querySelectorAll('img[data-src]')){
     img.src=img.dataset.src;
     img.removeAttribute('data-src');
   }
   album.showModal();
   sound.prepare();
   if(event)sound.start();
   turn(0);
 }
 $('toAlbum').onclick=openAlbum;
 $('closeAlbum').onclick=()=>album.close();
 $('cakeReturn').onclick=()=>{album.close();activity('bakery')};
 prev.onclick=()=>{if(index)flip(index-1)};
 next.onclick=()=>flip((index+1)%pages.length);
 album.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   (e.key==='ArrowRight'?next:prev).click();
 };
 const stack=$('printStack');
 stack.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   stack.setPointerCapture(e.pointerId);swipe=[e.clientX,e.clientY];
 };
 stack.onpointercancel=()=>swipe=null;
 stack.onpointerup=e=>{
   if(!swipe||!e.isPrimary)return;
   const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];
   swipe=null;
   if(Math.abs(dx)>Math.max(36,Math.abs(dy)*1.3))(dx<0?next:prev).click();
 };
 if(location.hash==='#album')openAlbum();
})();
