// ===================== config =====================
const PARTY_DATE = new Date("2026-12-12T11:00:00"); // ▼ edit party date/time

// ===================== opening: stars + balloons =====================
(function(){
  const stars=document.getElementById('opStars');
  const bl=document.getElementById('opBalloons');
  const starSrc=['assets/star.svg','assets/twinkle.svg'];
  for(let i=0;i<26;i++){
    const s=document.createElement('img');
    s.className='op-star'; s.src=starSrc[i%2];
    s.style.left=Math.random()*100+'%'; s.style.top=Math.random()*70+'%';
    s.style.width=(10+Math.random()*20)+'px';
    s.style.animationDelay=(Math.random()*3)+'s';
    stars.appendChild(s);
  }
  const bcols=['pink','blue','mint','gold','lilac'];
  for(let i=0;i<7;i++){
    const b=document.createElement('img');
    b.className='op-bln'; b.src='assets/balloon-'+bcols[i%bcols.length]+'.svg';
    b.style.left=(5+Math.random()*90)+'%';
    b.style.width=(50+Math.random()*40)+'px';
    b.style.animationDuration=(9+Math.random()*7)+'s';
    b.style.animationDelay=(Math.random()*6)+'s';
    bl.appendChild(b);
  }
})();

// ===================== open invitation =====================
const opening=document.getElementById('opening');
const site=document.getElementById('site');
const bgm=document.getElementById('bgm');
const musicBtn=document.getElementById('musicBtn');

function openInvite(){
  burst(60);
  site.classList.add('show');
  musicBtn.classList.add('show');
  opening.classList.add('gone');
  setTimeout(()=>opening.style.display='none',850);
  try{ bgm.volume=0.5; bgm.play().then(()=>musicBtn.classList.add('playing')).catch(()=>{}); }catch(e){}
  startReveal();
}
document.getElementById('openBtn').addEventListener('click',openInvite);

// ===================== music toggle =====================
musicBtn.addEventListener('click',()=>{
  if(bgm.paused){ bgm.play(); musicBtn.classList.add('playing'); }
  else { bgm.pause(); musicBtn.classList.remove('playing'); }
});

// ===================== countdown =====================
const pad=n=>String(n).padStart(2,'0');
function tick(){
  const diff=PARTY_DATE-new Date();
  const d=Math.max(0,Math.floor(diff/864e5));
  const h=Math.max(0,Math.floor(diff%864e5/36e5));
  const m=Math.max(0,Math.floor(diff%36e5/6e4));
  const s=Math.max(0,Math.floor(diff%6e4/1e3));
  const set=(id,v)=>{const el=document.getElementById(id); if(el)el.textContent=pad(v);};
  set('cd-d',d);set('cd-h',h);set('cd-m',m);set('cd-s',s);
}
tick(); setInterval(tick,1000);

// ===================== scroll reveal =====================
let io;
function startReveal(){
  io=new IntersectionObserver((es)=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

// ===================== RSVP =====================
document.getElementById('rsvpForm').addEventListener('submit',e=>{
  e.preventDefault();
  e.currentTarget.classList.add('done');
  burst(40);
});

// ===================== confetti =====================
function burst(n){
  const cols=['#f7a8b8','#f2c14e','#9bd8b6','#8fc7e8','#c9b6e8','#f79f79'];
  for(let i=0;i<n;i++){
    const c=document.createElement('div');
    c.className='confetti';
    c.style.left=Math.random()*100+'vw';
    c.style.background=cols[i%cols.length];
    c.style.transform=`rotate(${Math.random()*360}deg)`;
    document.body.appendChild(c);
    const dur=2200+Math.random()*1600;
    c.animate([
      {transform:`translateY(0) rotate(0)`,opacity:1},
      {transform:`translateY(105vh) rotate(${540+Math.random()*360}deg)`,opacity:1}
    ],{duration:dur,easing:'cubic-bezier(.3,.6,.5,1)'});
    setTimeout(()=>c.remove(),dur);
  }
}
