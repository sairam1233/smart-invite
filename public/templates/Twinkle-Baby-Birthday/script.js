// ---------- twinkling stars ----------
function sprinkle(el, n){
  if(!el) return;
  let html='';
  for(let i=0;i<n;i++){
    const x=Math.random()*100, y=Math.random()*100;
    const s=8+Math.random()*12, d=Math.random()*3;
    html+=`<span class="tw" style="left:${x}%;top:${y}%;font-size:${s}px;animation-delay:${d}s">★</span>`;
  }
  el.innerHTML=html;
}
sprinkle(document.getElementById('introStars'), 40);
sprinkle(document.getElementById('skyStars'), 60);

// ---------- confetti ----------
function confetti(){
  const c=document.getElementById('confetti');
  const cols=['#f2a7b0','#9ed8c6','#b9cdf0','#e7b94e','#fff7e9'];
  for(let i=0;i<80;i++){
    const s=document.createElement('span');
    s.className='cf';
    s.style.left=Math.random()*100+'%';
    s.style.background=cols[i%cols.length];
    s.style.animationDuration=(2.4+Math.random()*2)+'s';
    s.style.animationDelay=(Math.random()*0.6)+'s';
    s.style.transform=`rotate(${Math.random()*360}deg)`;
    c.appendChild(s);
    setTimeout(()=>s.remove(), 5000);
  }
}

// ---------- opening ----------
const intro=document.getElementById('intro');
const bgm=document.getElementById('bgm');
const musicBtn=document.getElementById('musicBtn');

document.getElementById('openBtn').addEventListener('click', ()=>{
  confetti();
  intro.classList.add('done');
  document.body.classList.remove('locked');
  setTimeout(()=>intro.style.display='none', 1000);
  if(bgm){
    bgm.volume=0;
    bgm.play().then(()=>{
      musicBtn.classList.add('playing');
      let v=0;const f=setInterval(()=>{v+=.04;bgm.volume=Math.min(v,.55);if(v>=.55)clearInterval(f);},80);
    }).catch(()=>{});
  }
  requestAnimationFrame(revealCheck);
});

musicBtn.addEventListener('click', ()=>{
  if(!bgm) return;
  if(bgm.paused){bgm.volume=.55;bgm.play();musicBtn.classList.add('playing');}
  else{bgm.pause();musicBtn.classList.remove('playing');}
});

// ---------- scroll reveal ----------
const revealEls=[...document.querySelectorAll('.reveal')];
const io=new IntersectionObserver((es)=>{
  es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
},{threshold:.14,rootMargin:'0px 0px -8% 0px'});
revealEls.forEach(el=>io.observe(el));
function revealCheck(){const vh=innerHeight;revealEls.forEach(el=>{if(el.getBoundingClientRect().top<vh*.92)el.classList.add('in');});}

// ---------- countdown ----------
const target=new Date('2026-07-12T11:00:00+05:30').getTime();
const cd={d:'cd-d',h:'cd-h',m:'cd-m',s:'cd-s'};
const pad=n=>String(n).padStart(2,'0');
function tick(){
  const diff=target-Date.now();
  if(diff<=0){['d','h','m','s'].forEach(k=>document.getElementById(cd[k]).textContent='00');return;}
  document.getElementById(cd.d).textContent=pad(Math.floor(diff/86400000));
  document.getElementById(cd.h).textContent=pad(Math.floor(diff%86400000/3600000));
  document.getElementById(cd.m).textContent=pad(Math.floor(diff%3600000/60000));
  document.getElementById(cd.s).textContent=pad(Math.floor(diff%60000/1000));
}
tick();setInterval(tick,1000);

// ---------- parallax ----------
const parEls=[...document.querySelectorAll('[data-par]')];
let ticking=false;
function parallax(){
  const vh=innerHeight;
  parEls.forEach(el=>{
    const sp=parseFloat(el.dataset.par)||0;
    const r=el.getBoundingClientRect();
    const off=(r.top+r.height/2)-vh/2;
    el.style.transform=`translateY(${(-off*sp).toFixed(1)}px)`;
  });
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(parallax);ticking=true;}},{passive:true});

// ---------- rsvp ----------
const form=document.getElementById('rsvpForm');
form.addEventListener('submit',(e)=>{
  e.preventDefault();
  document.getElementById('rsvpDone').classList.add('show');
  confetti();
  form.querySelectorAll('input,select,textarea,button[type=submit]').forEach(el=>el.disabled=true);
});
