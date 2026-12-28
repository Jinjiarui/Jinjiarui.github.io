// Audio belongs only to the scrapbook. Unlock on a gesture, including a swipe.
function albumSound(dialog){
 const toggle=$('albumSound'),track=$('albumMusic');
 const clips={paper:'audio/paper.wav',plane:'audio/plane.wav',candle:'audio/candle.wav'};
 let context,effect,playing=false,muted=false,version=0,cueVersion=0;
 const sounds={};
 try{muted=localStorage.getItem('album-muted')==='yes'}catch{}
 function status(){
   toggle.setAttribute('aria-pressed',String(playing));
   toggle.querySelector('span').textContent=playing?'声音开':'开启声音';
 }
 function stop(){
   version++;cueVersion++;
   playing=false;
   track.pause();
   effect?.stop();effect=null;
   status();
 }
 function prepare(){
   track.volume=.42;
   track.preload='auto';
   if(!track.getAttribute('src'))track.src='audio/score.m4a';
   if(location.protocol==='file:'||context)return;
   const AudioEngine=window.AudioContext||window.webkitAudioContext;
   if(!AudioEngine)return;
   try{context=new AudioEngine()}catch{return}
   for(const [id,url] of Object.entries(clips)){
     sounds[id]=fetch(url).then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b)).catch(()=>null);
   }
 }
 function start(){
   if(muted||!dialog.open||document.hidden)return;
   prepare();
   if(context&&context.state!=='running')context.resume().catch(()=>{});
   if(playing&&!track.paused)return;
   const run=++version;
   playing=true;status();
   track.play().catch(()=>{if(version===run)stop()});
 }
 function cue(name){
   if(!playing||!dialog.open)return;
   effect?.stop();effect=null;
   const run=++cueVersion;
   const volume={paper:.78,plane:.56,candle:.19}[name];
   if(!context){
     const a=new Audio(clips[name]);a.volume=volume;
     effect={stop:()=>a.pause()};a.play().catch(()=>{});return;
   }
   const then=performance.now();
   sounds[name].then(buffer=>{
     if(!buffer||run!==cueVersion||!playing||performance.now()-then>500)return;
     const s=context.createBufferSource(),gain=context.createGain();
     s.buffer=buffer;gain.gain.value=volume;
     s.connect(gain).connect(context.destination);
     s.start();effect=s;
   });
 }
 toggle.onclick=()=>{
   muted=playing;
   try{localStorage.setItem('album-muted',muted?'yes':'no')}catch{}
   if(muted)stop();else start();
 };
 track.addEventListener('error',stop);
 track.addEventListener('pause',()=>{if(track.paused&&playing)stop()});
 dialog.addEventListener('close',()=>{stop();track.currentTime=0});
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){stop();context?.suspend().catch(()=>{})}
 });
 window.addEventListener('pagehide',stop);
 status();
 return {start,prepare,cue};
}
