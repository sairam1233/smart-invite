// ---------- doors ----------
const doors=document.getElementById('doors');
const bgm=document.getElementById('bgm');
const musicBtn=document.getElementById('musicBtn');
let opened=false;

function openDoors(){
  if(opened) return; opened=true;
  doors.classList.add('open');
  document.body.classList.remove('locked');
  setTimeout(()=>{ doors.style.display='none'; }, 2100);
  if(bgm){
    bgm.volume=0;
    bgm.play().then(()=>{
      musicBtn.classList.add('playing');
      let v=0;const f=setInterval(()=>{v+=.04;bgm.volume=Math.min(v,.55);if(v>=.55)clearInterval(f);},80);
    }).catch(()=>{});
  }
  requestAnimationFrame(revealCheck);
}
document.getElementById('medallion').addEventListener('click',(e)=>{e.stopPropagation();openDoors();});
document.getElementById('doorL').addEventListener('click',openDoors);
document.getElementById('doorR').addEventListener('click',openDoors);

// ---------- music ----------
musicBtn.addEventListener('click',()=>{
  if(!bgm) return;
  if(bgm.paused){bgm.volume=.55;bgm.play();musicBtn.classList.add('playing');}
  else{bgm.pause();musicBtn.classList.remove('playing');}
});

// ---------- scroll reveal (fast) ----------
const revealEls=[...document.querySelectorAll('.reveal')];
const io=new IntersectionObserver((es)=>{
  es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
revealEls.forEach(el=>io.observe(el));
function revealCheck(){const vh=innerHeight;revealEls.forEach(el=>{if(el.getBoundingClientRect().top<vh*.94)el.classList.add('in');});}

// ---------- countdown (snappy) ----------
const target=new Date('2026-12-12T18:00:00+05:30').getTime();
const el={d:'cd-d',h:'cd-h',m:'cd-m',s:'cd-s'};
const pad=n=>String(n).padStart(2,'0');
function tick(){
  const diff=target-Date.now();
  if(diff<=0){['d','h','m','s'].forEach(k=>document.getElementById(el[k]).textContent='00');return;}
  document.getElementById(el.d).textContent=pad(Math.floor(diff/86400000));
  document.getElementById(el.h).textContent=pad(Math.floor(diff%86400000/3600000));
  document.getElementById(el.m).textContent=pad(Math.floor(diff%3600000/60000));
  document.getElementById(el.s).textContent=pad(Math.floor(diff%60000/1000));
}
tick();setInterval(tick,1000);

// ---------- rsvp ----------
const form=document.getElementById('rsvpForm');
form.addEventListener('submit',(e)=>{
  e.preventDefault();
  document.getElementById('rsvpDone').classList.add('show');
  form.querySelectorAll('input,select,textarea,button[type=submit]').forEach(x=>x.disabled=true);
});
