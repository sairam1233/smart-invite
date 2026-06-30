// ---------- falling leaves (intro) ----------
(function(){
  const box=document.getElementById('leaves');
  if(!box) return;
  for(let i=0;i<16;i++){
    const im=document.createElement('img');
    im.className='lf'; im.src='assets/leaf.svg';
    im.style.left=Math.random()*100+'%';
    im.style.animationDuration=(7+Math.random()*7)+'s';
    im.style.animationDelay=(Math.random()*8)+'s';
    im.style.width=(14+Math.random()*16)+'px';
    box.appendChild(im);
  }
})();

// ---------- opening (3D push-in) ----------
const intro=document.getElementById('intro');
const bgm=document.getElementById('bgm');
const musicBtn=document.getElementById('musicBtn');
let opened=false;
function enter(){
  if(opened) return; opened=true;
  intro.classList.add('done');
  document.body.classList.remove('locked');
  setTimeout(()=>intro.style.display='none',1000);
  if(bgm){bgm.volume=0;bgm.play().then(()=>{
    musicBtn.classList.add('playing');
    let v=0;const f=setInterval(()=>{v+=.04;bgm.volume=Math.min(v,.5);if(v>=.5)clearInterval(f);},80);
  }).catch(()=>{});}
  requestAnimationFrame(revealCheck);
}
document.getElementById('introScene').addEventListener('click',enter);
intro.addEventListener('click',enter);

musicBtn.addEventListener('click',()=>{
  if(!bgm) return;
  if(bgm.paused){bgm.volume=.5;bgm.play();musicBtn.classList.add('playing');}
  else{bgm.pause();musicBtn.classList.remove('playing');}
});

// ---------- scroll reveal (3D) ----------
const revealEls=[...document.querySelectorAll('.reveal3d')];
const io=new IntersectionObserver((es)=>{
  es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
},{threshold:.12,rootMargin:'0px 0px -8% 0px'});
revealEls.forEach(el=>io.observe(el));
function revealCheck(){const vh=innerHeight;revealEls.forEach(el=>{if(el.getBoundingClientRect().top<vh*.92)el.classList.add('in');});}

// ---------- hero 3D parallax (mouse) ----------
const hero3d=document.getElementById('hero3d');
const layers=[...document.querySelectorAll('.hero-3d .layer')];
layers.forEach(l=>{const d=parseFloat(l.dataset.depth)||0;l.style.setProperty('--z',d+'px');});
const hero=document.getElementById('home');
function heroMove(e){
  const r=hero.getBoundingClientRect();
  const x=((e.clientX-r.left)/r.width-.5);
  const y=((e.clientY-r.top)/r.height-.5);
  hero3d.style.transform=`rotateY(${x*10}deg) rotateX(${ -y*10}deg)`;
  layers.forEach(l=>{const d=parseFloat(l.dataset.depth)||0;
    l.style.transform=`translate(-50%,-50%) translateZ(${d}px) translate(${x*d*-0.6}px,${y*d*-0.6}px)`;});
}
hero.addEventListener('mousemove',heroMove);
hero.addEventListener('mouseleave',()=>{hero3d.style.transform='';layers.forEach(l=>{const d=parseFloat(l.dataset.depth)||0;l.style.transform=`translate(-50%,-50%) translateZ(${d}px)`;});});

// ---------- generic tilt cards (mouse 3D) ----------
document.querySelectorAll('.tilt').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect();
    const x=((e.clientX-r.left)/r.width-.5);
    const y=((e.clientY-r.top)/r.height-.5);
    card.style.transform=`rotateY(${x*12}deg) rotateX(${-y*12}deg) translateZ(14px)`;
  });
  card.addEventListener('mouseleave',()=>card.style.transform='');
});

// ---------- countdown (3D flip) ----------
const target=new Date('2026-12-12T18:00:00+05:30').getTime();
const fmap={d:document.querySelector('#f-d span'),h:document.querySelector('#f-h span'),
            m:document.querySelector('#f-m span'),s:document.querySelector('#f-s span')};
const fbox={d:document.getElementById('f-d'),h:document.getElementById('f-h'),
            m:document.getElementById('f-m'),s:document.getElementById('f-s')};
const pad=n=>String(n).padStart(2,'0');
const last={};
function setFlip(k,val){
  if(last[k]===val) return; last[k]=val;
  const box=fbox[k];
  box.classList.remove('go'); void box.offsetWidth; box.classList.add('go');
  setTimeout(()=>{fmap[k].textContent=val;},150);
}
function tick(){
  const diff=target-Date.now();
  if(diff<=0){['d','h','m','s'].forEach(k=>fmap[k].textContent='00');return;}
  setFlip('d',pad(Math.floor(diff/86400000)));
  setFlip('h',pad(Math.floor(diff%86400000/3600000)));
  setFlip('m',pad(Math.floor(diff%3600000/60000)));
  setFlip('s',pad(Math.floor(diff%60000/1000)));
}
tick();setInterval(tick,1000);

// ---------- save the date flip ----------
const stdCard=document.getElementById('stdCard');
stdCard.addEventListener('click',()=>stdCard.classList.toggle('flipped'));

// ---------- gallery coverflow ----------
(function(){
  const stage=document.getElementById('cfStage');
  if(!stage) return;
  const figs=[...stage.children];
  let idx=Math.floor(figs.length/2);
  function layout(){
    figs.forEach((f,i)=>{
      const off=i-idx;
      const abs=Math.abs(off);
      const tx=off*150;
      const rot=off*-32;
      const z=-abs*220;
      const sc=Math.max(0.7,1-abs*0.12);
      f.style.transform=`translateX(${tx}px) translateZ(${z}px) rotateY(${rot}deg) scale(${sc})`;
      f.style.opacity=abs>2?0:1;
      f.style.zIndex=100-abs;
    });
  }
  figs.forEach((f,i)=>f.addEventListener('click',()=>{idx=i;layout();}));
  document.getElementById('cfPrev').addEventListener('click',()=>{idx=Math.max(0,idx-1);layout();});
  document.getElementById('cfNext').addEventListener('click',()=>{idx=Math.min(figs.length-1,idx+1);layout();});
  layout();
})();

// ---------- guest wishes ----------
const wishForm=document.getElementById('wishForm');
const wall=document.getElementById('wishWall');
const seed=[
  {n:'Priya & family',m:'Wishing you a lifetime of love and laughter!'},
  {n:'Rohan',m:'So happy for you both. Congratulations!'},
  {n:'Aunty Latha',m:'May your home be filled with joy and blessings.'}
];
function addWish(n,m,prepend){
  const el=document.createElement('div');
  el.className='wish-note';
  el.style.setProperty('--r',(Math.random()*5-2.5).toFixed(1)+'deg');
  el.innerHTML=`<p>“${m}”</p><b>— ${n}</b>`;
  if(prepend) wall.prepend(el); else wall.appendChild(el);
}
seed.forEach(w=>addWish(w.n,w.m));
wishForm.addEventListener('submit',e=>{
  e.preventDefault();
  const n=document.getElementById('wishName').value.trim();
  const m=document.getElementById('wishMsg').value.trim();
  if(!n||!m) return;
  addWish(n,m,true);
  wishForm.reset();
});

// ---------- rsvp ----------
const rsvp=document.getElementById('rsvpForm');
rsvp.addEventListener('submit',e=>{
  e.preventDefault();
  document.getElementById('rsvpDone').classList.add('show');
  rsvp.querySelectorAll('input,select,button[type=submit]').forEach(x=>x.disabled=true);
});
