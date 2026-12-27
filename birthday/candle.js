// Shared outlines in 60 × 84 coordinates. The cake renderer extrudes the same
// paths as the SVG fallback, so the candle count and targets stay in sync.
const outlines={
  '♥':'M30 79 C24 72 0 53 0 30 C0 10 19 6 30 20 C43 5 60 11 60 30 C60 54 36 73 30 79 Z',
  0:'M30 1 Q59 1 59 42 Q59 83 30 83 Q1 83 1 42 Q1 1 30 1 Z M30 18 Q19 18 19 42 Q19 66 30 66 Q41 66 41 42 Q41 18 30 18 Z',
  1:'M9 20 L27 4 Q33 0 42 3 L42 65 L53 65 L53 81 L8 81 L8 65 L24 65 L24 27 L12 36 L3 26 Z',
  2:'M1 25 Q5 1 31 1 Q60 1 58 28 Q57 41 41 53 L25 65 L58 65 L58 81 L2 81 L2 66 Q10 53 30 39 C49 25 36 7 20 23 L17 30 Z',
  3:'M3 15 C17 -9 72 0 51 34 L46 40 C72 56 55 85 29 83 Q8 83 1 65 L15 57 C31 79 58 51 25 49 L21 49 L21 34 C55 32 33 4 16 26 Z',
  4:'M33 3 L51 3 L51 49 L59 49 L59 64 L51 64 L51 81 L34 81 L34 64 L1 64 L1 49 Z M34 24 L18 49 L34 49 Z',
  5:'M6 3 L55 3 L55 19 L22 19 L21 32 C73 20 69 84 29 83 Q8 83 1 65 L16 57 C33 81 58 45 30 45 Q21 45 17 50 L4 46 Z',
  6:'M54 9 L45 23 Q22 8 19 35 C39 20 61 34 59 56 Q57 82 31 83 Q0 83 1 43 Q4 -13 54 9 Z M30 44 C15 44 15 67 30 67 C45 67 45 44 30 44 Z',
  7:'M2 3 L58 3 L58 18 Q37 45 32 81 L12 81 Q17 48 37 20 L2 20 Z',
  8:'M30 1 C57 1 65 26 47 40 C71 56 57 83 30 83 C2 83 -10 56 13 40 C-6 26 4 1 30 1 Z M30 15 C17 15 17 34 30 34 C43 34 43 15 30 15 Z M30 48 C15 48 15 69 30 69 C45 69 45 48 30 48 Z',
  9:'M7 75 L16 61 Q38 76 41 49 C23 64 0 51 1 28 Q3 1 29 1 Q60 1 59 41 Q56 97 7 75 Z M30 17 C15 17 15 40 30 40 C45 40 45 17 30 17 Z'
};
const wax=['#ff8695','#88c9f3','#c89aef','#ffbe6f'];
let candleText='♥';
function candlePlan(){
 const n=candleText.length;
 return [...candleText].map((ch,i)=>{
   const scale=n===4?.87:n===3?1.04:ch==='♥'?1.37:1.18;
   const x=(i-(n-1)/2)*74*scale;
   return {ch,scale,x,tint:wax[i],top:ch==='♥'?17:ch==='7'?8:3};
 });
}
function flatCandles(){
 return candlePlan().map(({ch,scale,x,tint,top},i)=>{
   const s=.86*scale, y=144-86*s, wickY=y+top*s;
   const glyph='<path d="'+outlines[ch]+'" fill-rule="evenodd"/>';
   return '<g transform="translate('+(220+x)+' 0)">'+
     '<rect x="-4" y="104" width="8" height="43" rx="4" fill="#fff3cc"/>'+
     '<g transform="translate('+(-30*s)+' '+y+') scale('+s+')"><defs><pattern id="wax'+i+'" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)"><rect width="15" height="15" fill="'+tint+'"/><rect width="15" height="5" fill="#fffcdf" opacity=".88"/></pattern></defs><g fill="url(#wax'+i+')" stroke="'+tint+'" stroke-width="3" stroke-linejoin="round">'+glyph+'</g></g>'+
     '<path d="M0 '+wickY+'v-11" stroke="#422523" stroke-width="3" stroke-linecap="round"/>'+
     (lit[i]?'<g class="flame" data-wick="'+i+'" tabindex="0" aria-label="吹灭第'+(i+1)+'支蜡烛" role="button" transform="translate(0 '+(wickY-9)+')"><circle r="43" fill="url(#glow)"/><g class="wick"><path d="M0 0Q-14-4 0-29Q14-5 0 0" fill="#ffb949"/><path d="M0 0Q-7-4 0-21Q7-4 0 0" fill="#fffde2"/></g><circle r="26" fill="transparent"/></g>':'')+'</g>';
 }).join('');
}
