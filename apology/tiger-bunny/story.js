const byId = id => document.getElementById(id);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const messages = [
  ['啃啃老大，', '可以不生气了嘛？'],
  ['呜，', '小虎知道错啦！'],
  ['耳朵竖好啦，', '我认真听你说。'],
  ['送你一颗心，', '再加一个抱抱？'],
  ['对不起，', '让你不开心了。'],
  ['不着急，', '小虎陪着你。']
];
let step = 0;

function drawMeadow() {
  const meadow = byId('meadow');
  const scale = Math.min(1, innerWidth / 850 + .22);
  const spots = [
    ['patch',9,42,1.2], ['patch',76,63,.8], ['patch',26,79,1], ['patch',94,31,.9],
    ['grass',6,29,.9], ['grass',15,77,1], ['grass',33,91,.8], ['grass',66,84,1],
    ['grass',97,58,1.2], ['grass',82,23,.7], ['grass',54,34,.7], ['grass',24,26,.75],
    ['daisy',9,67,1.15], ['daisy',20,88,.76], ['daisy',89,45,.85], ['daisy',82,81,1.25],
    ['tulip',4,88,1.4], ['tulip',13,41,.78], ['tulip',91,79,1.2], ['tulip',74,90,.62]
  ];
  meadow.replaceChildren();
  for (const [type,x,y,size] of spots) {
    if (innerWidth < 700 && y < 72 && x > 7 && x < 93) continue;
    const anchor = document.createElementNS('http://www.w3.org/2000/svg','svg');
    anchor.setAttribute('x', x + '%');
    anchor.setAttribute('y', y + '%');
    anchor.setAttribute('overflow','visible');
    const use = document.createElementNS(anchor.namespaceURI,'use');
    use.setAttribute('href','#' + type);
    use.setAttribute('transform','rotate(' + (x % 2 ? 10 : -9) + ') scale(' + scale * size + ')');
    use.setAttribute('color', x % 2 ? '#f68f9b' : '#fba184');
    anchor.append(use);
    meadow.append(anchor);
  }
}
drawMeadow();
window.addEventListener('resize', drawMeadow);

function bounce(el, height, rotation) {
  if (motion.matches || !el.animate) return;
  el.animate([
    {translate:'0 0', rotate:'0deg'},
    {translate:'0 3px', rotate:'0deg', offset:.15},
    {translate:'0 -' + height + 'px', rotate: rotation + 'deg', offset:.48},
    {translate:'0 0', rotate:'0deg'}
  ], {duration:530, easing:'ease-in-out'});
}

function celebrate() {
  if (motion.matches) return;
  const shower = byId('confetti');
  shower.replaceChildren();
  const colors = ['#ff808e','#ffabb5','#fffdf2','#ffa15f'];
  for (let i=0; i<37; i++) {
    const dot = document.createElement('i');
    dot.textContent = i % 4 ? '♥' : '✦';
    dot.style.setProperty('--x',Math.random()*100 + '%');
    dot.style.setProperty('--size',12+Math.random()*24 + 'px');
    dot.style.setProperty('--color',colors[i%4]);
    dot.style.setProperty('--wind',Math.random()*150-75 + 'px');
    dot.style.setProperty('--spin',Math.random()*270-135 + 'deg');
    dot.style.setProperty('--speed',2.5+Math.random()*2.7 + 's');
    dot.style.setProperty('--delay',Math.random()*1.7 + 's');
    dot.addEventListener('animationend', () => dot.remove(), {once:true});
    shower.append(dot);
  }
}

function showMessage(lines) {
  byId('message').replaceChildren(...lines.map(text => {
    const line = document.createElement('span');
    line.textContent = text;
    return line;
  }));
  bounce(byId('message'), 5, -1);
}

const tiger = document.querySelector('.tiger');
const bunny = document.querySelector('.bunny');
const scene = document.querySelector('.scene');
tiger.addEventListener('click', () => bounce(tiger,15,-5));
bunny.addEventListener('click', () => bounce(bunny,18,5));
byId('no').addEventListener('click', () => {
  step = step % (messages.length - 1) + 1;
  document.body.dataset.step = step;
  document.body.style.setProperty('--grow', step * 8 + 'px');
  showMessage(messages[step]);
  bounce(tiger, step === 1 ? 23 : 11, -4);
  bounce(bunny, 7, 3);
});
byId('yes').addEventListener('click', () => {
  document.body.dataset.step = 'done';
  showMessage(['最爱啃啃辽！', '抱抱～']);
  scene.setAttribute('aria-label','小虎和小兔靠在一起，开心地捧着爱心');
  byId('no').hidden = byId('yes').hidden = true;
  byId('again').hidden = false;
  byId('again').focus({preventScroll:true});
  bounce(tiger,15,-3);
  bounce(bunny,15,3);
  celebrate();
});
byId('again').addEventListener('click', () => {
  step = 0;
  document.body.dataset.step = step;
  document.body.style.removeProperty('--grow');
  showMessage(messages[step]);
  scene.setAttribute('aria-label','小虎捧着一颗爱心，等小兔的回答');
  byId('confetti').replaceChildren();
  byId('again').hidden = true;
  byId('no').hidden = byId('yes').hidden = false;
  byId('yes').focus({preventScroll:true});
});
