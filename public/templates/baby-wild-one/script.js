// ===================== config =====================
const PARTY_DATE = new Date("2026-12-12T11:00:00"); // ▼ edit party date/time

const jOpen=document.getElementById('jOpen');
const site=document.getElementById('site');
const bgm=document.getElementById('bgm');
const musicBtn=document.getElementById('musicBtn');

// ===================== open: part the leaves =====================
function enter(){
  site.classList.add('show');
  musicBtn.classList.add('show');
  jOpen.classList.add('gone');
  leafBurst(28);
  setTimeout(()=>jOpen.classList.add('done'),1500);
  setTimeout(()=>{ jOpen.style.display='none'; },2100);
  try{ bgm.volume=0.5; bgm.play().then(()=>musicBtn.classList.add('playing')).catch(()=>{}); }catch(e){}
  startReveal();
}
document.getElementById('openBtn').addEventListener('click',enter);

// ===================== music toggle =====================
musicBtn.addEventListener('click',()=>{
  if(bgm.paused){ bgm.play(); musicBtn.classList.add('playing'); }
  else { bgm.pause(); musicBtn.classList.remove('playing'); }
});

// ===================== countdown =====================
const pad=n=>String(n).padStart(2,'0');
function tick(){
  const diff=PARTY_DATE-new Date();
  const set=(id,v)=>{const el=document.getElementById(id); if(el)el.textContent=pad(Math.max(0,v));};
  set('cd-d',Math.floor(diff/864e5));
  set('cd-h',Math.floor(diff%864e5/36e5));
  set('cd-m',Math.floor(diff%36e5/6e4));
  set('cd-s',Math.floor(diff%6e4/1e3));
}
tick(); setInterval(tick,1000);

// ===================== scroll reveal (slide from sides / pop) =====================
let io;
function startReveal(){
  io=new IntersectionObserver((es)=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.14,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.slide-l,.slide-r,.pop').forEach(el=>io.observe(el));
}

// ===================== RSVP =====================
document.getElementById('rsvpForm').addEventListener('submit',e=>{
  e.preventDefault();
  e.currentTarget.classList.add('done');
  leafBurst(26);
});

// ===================== leaf confetti =====================
const LEAVES=['assets/monstera.svg','assets/palm.svg','assets/fern.svg'];
function leafBurst(n){
  for(let i=0;i<n;i++){
    const im=document.createElement('img');
    im.className='leafcon'; im.src=LEAVES[i%LEAVES.length];
    im.style.left=Math.random()*100+'vw';
    im.style.width=(16+Math.random()*20)+'px';
    document.body.appendChild(im);
    const dur=2600+Math.random()*1800;
    im.animate([
      {transform:`translateY(0) rotate(0)`,opacity:1},
      {transform:`translateY(108vh) rotate(${480+Math.random()*360}deg)`,opacity:1}
    ],{duration:dur,easing:'cubic-bezier(.3,.6,.5,1)'});
    setTimeout(()=>im.remove(),dur);
  }
}
