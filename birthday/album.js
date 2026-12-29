const warmAlbum=(()=>{
 const album=$('album'),pages=[...$('albumPages').children];
 const prev=$('albumPrev'),next=$('albumNext'),last=pages.length-1;
 const sound=albumSound(album);
 let index=0,swipe;
 const photos=[...album.querySelectorAll('img[data-src]')];
 const pending=new Map();
 // Keep the embedded preview visible even on slow or interrupted connections.
 function loadPhoto(i,priority){
   const img=photos[i];
   if(!img||!img.dataset.src)return Promise.resolve();
   const current=pending.get(img);
   if(current){
     if(priority==='high')current.photo.fetchPriority='high';
     return current.ready;
   }
   const photo=new Image();
   photo.fetchPriority=priority;
   const ready=new Promise(resolve=>{
     photo.onload=async()=>{
       try{await photo.decode()}catch{}
       img.src=photo.src;
       delete img.dataset.src;
       resolve();
     };
     photo.onerror=()=>resolve();
   }).finally(()=>pending.delete(img));
   pending.set(img,{photo,ready});
   photo.src=img.dataset.src;
   return ready;
 }
 // Warm one photo at a time during the matching game. A fast swipe skips ahead.
 async function warm(){
   if(navigator.connection?.saveData)return;
   for(let i=0;i<photos.length;i++)await loadPhoto(i,'low');
 }
 function flip(page){
   sound.start();
   sound.cue(page>index?pages[page].querySelector('img')?.dataset.sound||'paper':'paper');
   turn(page);
 }
 function turn(page){
   const backwards=page<index;
   index=page;
   function refine(){
     if(!album.open||index!==page)return;
     loadPhoto(page,'high').then(()=>{
       if(album.open&&index===page&&!navigator.connection?.saveData)loadPhoto(page+1,'low');
     });
   }
   // Some in-app browsers keep the loading indicator up until the load event.
   if(document.readyState==='complete')refine();
   else window.addEventListener('load',refine,{once:true});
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
   album.showModal();
   turn(0);
   if(event)sound.start();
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
 if(albumEntry)openAlbum();
 return warm;
})();
