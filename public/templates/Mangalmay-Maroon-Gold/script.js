// ---------- opening cover ----------
const intro = document.getElementById('intro');
const openBtn = document.getElementById('openBtn');
const bgm = document.getElementById('bgm');
const musicBtn = document.getElementById('musicBtn');

function openInvite(){
  intro.classList.add('done');
  document.body.classList.remove('locked');
  setTimeout(()=>{ intro.style.display='none'; }, 1100);
  // try to start music
  if (bgm){
    bgm.volume = 0;
    bgm.play().then(()=>{
      musicBtn.classList.add('playing');
      let v = 0; const f = setInterval(()=>{ v += .04; bgm.volume = Math.min(v,.6); if(v>=.6) clearInterval(f); }, 80);
    }).catch(()=>{ /* autoplay blocked; user can toggle */ });
  }
  // kick reveals for anything already in view
  requestAnimationFrame(revealCheck);
}
openBtn.addEventListener('click', openInvite);

// ---------- music toggle ----------
musicBtn.addEventListener('click', ()=>{
  if (!bgm) return;
  if (bgm.paused){ bgm.volume=.6; bgm.play(); musicBtn.classList.add('playing'); }
  else { bgm.pause(); musicBtn.classList.remove('playing'); }
});

// ---------- scroll reveal ----------
const revealEls = [...document.querySelectorAll('.reveal')];
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }});
}, {threshold:.16, rootMargin:'0px 0px -8% 0px'});
revealEls.forEach(el=>io.observe(el));
function revealCheck(){
  const vh = innerHeight;
  revealEls.forEach(el=>{ const r=el.getBoundingClientRect(); if(r.top < vh*0.92) el.classList.add('in'); });
}

// ---------- countdown ----------
const target = new Date('2026-12-12T18:00:00+05:30').getTime();
const cd = {d:document.getElementById('cd-d'),h:document.getElementById('cd-h'),
            m:document.getElementById('cd-m'),s:document.getElementById('cd-s')};
function pad(n){return String(n).padStart(2,'0');}
function tick(){
  const diff = target - Date.now();
  if (diff <= 0){ cd.d.textContent=cd.h.textContent=cd.m.textContent=cd.s.textContent='00'; return; }
  const d = Math.floor(diff/86400000);
  const h = Math.floor(diff%86400000/3600000);
  const m = Math.floor(diff%3600000/60000);
  const s = Math.floor(diff%60000/1000);
  cd.d.textContent=pad(d); cd.h.textContent=pad(h); cd.m.textContent=pad(m); cd.s.textContent=pad(s);
}
tick(); setInterval(tick,1000);

// ---------- parallax (paisley floats) ----------
const parEls = [...document.querySelectorAll('[data-par]')];
let ticking=false;
function parallax(){
  const vh = innerHeight;
  parEls.forEach(el=>{
    const sp = parseFloat(el.dataset.par)||0;
    const r = el.getBoundingClientRect();
    const off = (r.top + r.height/2) - vh/2;
    el.style.transform = `translateY(${(-off*sp).toFixed(1)}px) rotate(${el.classList.contains('p2')?168:-12}deg)`;
  });
  ticking=false;
}
addEventListener('scroll', ()=>{ if(!ticking){ requestAnimationFrame(parallax); ticking=true; } }, {passive:true});

// ---------- rsvp ----------
const form = document.getElementById('rsvpForm');
form.addEventListener('submit', (e)=>{
  e.preventDefault();
  document.getElementById('rsvpDone').classList.add('show');
  form.querySelectorAll('input,select,textarea,button[type=submit]').forEach(el=>el.disabled=true);
});
