/* =========================================================
   Amethyst & Pearl — interactions (v7)
   ========================================================= */
const WEDDING_DATE = new Date('2026-12-14T09:00:00+05:30');

/* ---- arch path: shared geometry injected into all arch SVGs ---- */
const ARCH_D = "M 14.00 426.00 L 14.00 212.00 Q 21.01 194.76 15.91 184.54 Q 25.29 168.54 21.62 157.61 Q 33.18 143.31 31.00 131.74 Q 44.44 119.60 43.89 107.41 Q 58.76 97.91 60.02 85.11 Q 75.67 78.60 79.09 65.26 Q 94.73 61.83 100.73 48.25 Q 115.63 47.65 124.52 34.41 Q 138.23 36.14 150.00 24.00 Q 161.77 36.14 175.48 34.41 Q 184.37 47.65 199.27 48.25 Q 205.27 61.83 220.91 65.26 Q 224.33 78.60 239.98 85.11 Q 241.24 97.91 256.11 107.41 Q 255.56 119.60 269.00 131.74 Q 266.82 143.31 278.38 157.61 Q 274.71 168.54 284.09 184.54 Q 278.99 194.76 286.00 212.00 L 286.00 426.00 Z";

function injectArch(){
  // load exact path from file if available, else use embedded constant
  const apply = (d)=>{
    ['coverArchPath','coverArchFill','coverArchStroke1','coverArchStroke2',
     'coverArchStroke3','coverArchStroke4','heroArchPath','heroArchFill',
     'heroArchStroke','heroArchStroke2', 'heroArchStrokeOuter']
      .forEach(id=>{const el=document.getElementById(id); if(el) el.setAttribute('d',d);});
  };
  fetch('assets/arch-path.txt').then(r=>r.ok?r.text():Promise.reject())
    .then(t=>apply(t.trim())).catch(()=>apply(ARCH_D));
}
injectArch();

/* ---- EVENTS data + render ---- */
const EVENTS = [
  {icon:'🌿',name:'Mehendi',day:'Friday',when:'12 Dec 2026 · 4:00 PM',
   desc:'An afternoon of henna, music and laughter as intricate designs adorn the bride and her loved ones. Dress code: fresh greens & yellows.'},
  {icon:'✨',name:'Sangeet',day:'Friday',when:'12 Dec 2026 · 7:30 PM',
   desc:'A night of song and dance where both families come together to celebrate. Expect choreographed performances, dhol and a dance floor that never sleeps.'},
  {icon:'🌼',name:'Haldi',day:'Saturday',when:'13 Dec 2026 · 9:00 AM',
   desc:'A joyful morning ceremony where turmeric paste is lovingly applied to the couple for a radiant glow and blessings of prosperity.'},
  {icon:'💍',name:'Wedding',day:'Sunday',when:'14 Dec 2026 · 9:00 AM',
   desc:'The sacred muhurtham — vows exchanged around the holy fire as two families become one. The most awaited moment of all.'},
  {icon:'🍽️',name:'Reception',day:'Sunday',when:'14 Dec 2026 · 7:00 PM',
   desc:'An evening of feasting, blessings and celebration as we welcome you to toast the newlyweds. Dinner & live music to follow.'},
];
const evGrid = document.getElementById('evGrid');
EVENTS.forEach((e,i)=>{
  const b=document.createElement('button');
  b.className='ev-card reveal';
  b.innerHTML=`<span class="ev-ic">${e.icon}</span>
    <span><b>${e.name}</b><small>${e.when}</small></span>
    <span class="ev-more">Details ›</span>`;
  b.addEventListener('click',()=>openEvent(i));
  evGrid.appendChild(b);
});

/* ---- EVENT MODAL ---- */
const evModal=document.getElementById('evModal');
function openEvent(i){
  const e=EVENTS[i];
  document.getElementById('evDay').textContent=e.day;
  document.getElementById('evName').textContent=e.name;
  document.getElementById('evWhen').textContent=e.when;
  document.getElementById('evDesc').textContent=e.desc;
  evModal.classList.add('open');evModal.setAttribute('aria-hidden','false');
}
evModal.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>{
  evModal.classList.remove('open');evModal.setAttribute('aria-hidden','true');
}));

/* ---- GALLERY + LIGHTBOX ---- */
const GAL=['g1','g2','g3','g4','g5','g6'].map(n=>`assets/gallery/${n}.jpg`);
const galGrid=document.getElementById('galGrid');
GAL.forEach((src,i)=>{
  const im=document.createElement('img');
  im.src=src;im.alt='Moment '+(i+1);im.loading='lazy';
  im.addEventListener('click',()=>openLb(i));
  galGrid.appendChild(im);
});
const lb=document.getElementById('lightbox'),lbImg=document.getElementById('lbImg');
let lbIdx=0;
function openLb(i){lbIdx=i;lbImg.src=GAL[i];lb.classList.add('open');lb.setAttribute('aria-hidden','false');}
function closeLb(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');}
function navLb(d){lbIdx=(lbIdx+d+GAL.length)%GAL.length;lbImg.src=GAL[lbIdx];}
lb.querySelector('[data-lbclose]').addEventListener('click',closeLb);
lb.querySelector('[data-lbprev]').addEventListener('click',()=>navLb(-1));
lb.querySelector('[data-lbnext]').addEventListener('click',()=>navLb(1));
lb.addEventListener('click',e=>{if(e.target===lb)closeLb();});
document.addEventListener('keydown',e=>{
  if(lb.classList.contains('open')){
    if(e.key==='Escape')closeLb();
    if(e.key==='ArrowRight')navLb(1);
    if(e.key==='ArrowLeft')navLb(-1);
  }
  if(e.key==='Escape'&&evModal.classList.contains('open')){evModal.classList.remove('open');}
});

/* ---- COUNTDOWN ---- */
function tick(){
  const now=new Date(),diff=Math.max(0,WEDDING_DATE-now);
  const d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),
        m=Math.floor(diff%3600000/60000),s=Math.floor(diff%60000/1000);
  const set=(k,v)=>{const el=document.querySelector(`[data-cd="${k}"]`);if(el)el.textContent=String(v).padStart(2,'0');};
  set('d',d);set('h',h);set('m',m);set('s',s);
}
tick();setInterval(tick,1000);

/* ---- REVEAL on scroll ---- */
const io=new IntersectionObserver((ents)=>{
  ents.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
},{threshold:.16});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* ---- PARALLAX ---- */
let ticking=false;
const parEls=[...document.querySelectorAll('[data-par]')];
function parallax(){
  const vh=window.innerHeight;
  parEls.forEach(el=>{
    const sp=parseFloat(el.dataset.par)||0;
    const r=el.getBoundingClientRect();
    const off=(r.top+r.height/2-vh/2);
    el.style.transform=`translateY(${(-off*sp).toFixed(1)}px)`;
  });
  ticking=false;
}
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(parallax);ticking=true;}},{passive:true});
window.addEventListener('resize',parallax);parallax();

/* ---- MUSIC ---- */
const bgm=document.getElementById('bgm'),musicBtn=document.getElementById('musicBtn');
let musicOn=false,duck=false;
function fadeTo(target,ms=900){
  const start=bgm.volume,t0=performance.now();
  function step(t){const k=Math.min(1,(t-t0)/ms);bgm.volume=start+(target-start)*k;if(k<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);
}
function startMusic(){
  bgm.volume=0;
  bgm.play().then(()=>{musicOn=true;musicBtn.classList.add('playing');fadeTo(.55);})
            .catch(()=>{musicOn=false;musicBtn.classList.remove('playing');});
}
musicBtn.addEventListener('click',()=>{
  if(musicOn){fadeTo(0,400);setTimeout(()=>bgm.pause(),420);musicOn=false;musicBtn.classList.remove('playing');}
  else{startMusic();}
});

/* ---- FILM ducking ---- */
const film=document.getElementById('film');
if(film){
  film.src='assets/video/film.mp4';
  film.addEventListener('play',()=>{if(musicOn){duck=true;fadeTo(.12,500);}});
  film.addEventListener('pause',()=>{if(musicOn&&duck){duck=false;fadeTo(.55,600);}});
  film.addEventListener('ended',()=>{if(musicOn&&duck){duck=false;fadeTo(.55,600);}});
}

/* ---- OPEN INVITATION ---- */
const cover=document.getElementById('cover'),site=document.getElementById('site');
document.body.classList.add('locked');
function openInvitation(){
  cover.classList.add('lifting');
  startMusic();
  musicBtn.classList.add('show');
  setTimeout(()=>{
    cover.classList.add('gone');
    document.body.classList.remove('locked');
    site.classList.add('revealed');site.setAttribute('aria-hidden','false');
    parallax();
    window.scrollTo(0,0);
  },1000);
}
document.getElementById('openBtn').addEventListener('click',openInvitation);

/* ---- RSVP ---- */
document.getElementById('rsvpForm').addEventListener('submit',e=>{
  e.preventDefault();
  document.getElementById('rsvpThanks').classList.add('show');
  e.target.querySelector('button').textContent='Sent ✓';
});
