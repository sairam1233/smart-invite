(function(){
  "use strict";
  var WEDDING_DATE = new Date("2026-12-14T19:30:00+05:30");

  var intro=document.getElementById("intro");
  var frame=document.getElementById("frame");
  var openBtn=document.getElementById("openBtn");
  var music=document.getElementById("music");
  var musicToggle=document.getElementById("musicToggle");
  var opened=false, musicOn=false;
  document.body.style.overflow="hidden";

  /* ---------- MUSIC ---------- */
  function startMusic(){
    if(!music) return;
    music.volume=0; music.muted=false;
    var pr=music.play();
    if(pr&&pr.then){ pr.then(function(){ fade(0,0.6,800); musicOn=true; setEq(); })
      .catch(function(){ musicOn=false; setEq(); }); }
  }
  function fade(from,to,ms){
    var steps=24,i=0; music.volume=from;
    var t=setInterval(function(){ i++; music.volume=Math.max(0,Math.min(1,from+(to-from)*i/steps));
      if(i>=steps) clearInterval(t); },ms/24);
  }
  function setEq(){
    if(musicOn && !music.paused){ musicToggle.classList.remove("muted"); }
    else { musicToggle.classList.add("muted"); }
  }
  if(musicToggle) musicToggle.addEventListener("click",function(){
    if(music.paused){ music.play(); musicOn=true; } else { music.pause(); musicOn=false; }
    setEq();
  });

  /* ---------- OPEN ---------- */
  function openInvite(){
    if(opened) return; opened=true;
    startMusic();
    intro.classList.add("opening");
    frame.classList.add("show");
    musicToggle.classList.add("show");
    setTimeout(function(){
      intro.style.display="none";
      document.body.style.overflow="";
      initReveals(); window.scrollTo(0,0);
    },1350);
  }
  openBtn.addEventListener("click",openInvite);

  /* ---------- REVEAL ---------- */
  var io;
  function initReveals(){
    io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },{threshold:0.08});
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
    // Trigger hero hanging diyas immediately
    var hero=document.getElementById("hero");
    if(hero){
      setTimeout(function(){
        var diyas=hero.querySelector(".hero-diyas");
        if(diyas) diyas.classList.add("band-in");
        // Start hero frame and names reveals
        hero.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
      }, 80);
    }
  }

  /* ---------- COUNTDOWN ---------- */
  function pad(n){ return (n<10?"0":"")+n; }
  function set(id,v){ var el=document.getElementById(id); if(el) el.textContent=pad(v); }
  function tick(){
    var diff=WEDDING_DATE.getTime()-Date.now(),d=0,h=0,m=0,s=0;
    if(diff>0){ d=Math.floor(diff/86400000); h=Math.floor((diff%86400000)/3600000);
      m=Math.floor((diff%3600000)/60000); s=Math.floor((diff%60000)/1000); }
    set("cdDays",d); set("cdHours",h); set("cdMins",m); set("cdSecs",s);
  }
  tick(); setInterval(tick,1000);

  /* ---------- SCRATCH ---------- */
  var canvas=document.getElementById("scratchCanvas");
  var hint=document.getElementById("scratchHint");
  var burst=document.getElementById("burst");
  var ctx,revealed=false,drawing=false;
  function fitAndPaint(){
    var r=canvas.parentElement.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
    canvas.width=Math.round(r.width*dpr); canvas.height=Math.round(r.height*dpr);
    ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.setTransform(1,0,0,1,0,0); ctx.scale(dpr,dpr);
    ctx.globalCompositeOperation="source-over";
    var g=ctx.createLinearGradient(0,0,r.width,r.height);
    g.addColorStop(0,"#e0b953"); g.addColorStop(.5,"#c99e32"); g.addColorStop(1,"#a37a1f");
    ctx.fillStyle=g; ctx.fillRect(0,0,r.width,r.height);
    ctx.fillStyle="rgba(255,255,255,.10)";
    for(var i=0;i<140;i++){ ctx.beginPath();
      ctx.ellipse(Math.random()*r.width,Math.random()*r.height,2.5,5,Math.PI/4,0,7); ctx.fill(); }
    ctx.globalCompositeOperation="destination-out";
    ctx.fillStyle="rgba(0,0,0,1)";   // opaque source so strokes fully clear alpha
    revealed=false; canvas.style.opacity="1"; if(hint) hint.style.display="block";
  }
  function pos(e){ var r=canvas.getBoundingClientRect(), t=e.touches?e.touches[0]:e;
    return {x:t.clientX-r.left,y:t.clientY-r.top}; }
  function scratchAt(p){ if(!ctx) return; if(hint) hint.style.display="none";
    ctx.beginPath(); ctx.arc(p.x,p.y,20,0,7); ctx.fill(); }
  function pct(){ var d=ctx.getImageData(0,0,canvas.width,canvas.height).data,c=0,t=0;
    for(var i=3;i<d.length;i+=400){ t++; if(d[i]<40) c++; } return t?c/t:0; }
  function bloom(){
    var cols=["#c99e32","#e0b953","#e67e22","#a05d2c","#faeacc"];
    for(var i=0;i<26;i++){ var b=document.createElement("span"); b.className="bp";
      var a=Math.random()*6.28,dist=66+Math.random()*120,dx=Math.cos(a)*dist,dy=Math.sin(a)*dist-26,
        dur=.9+Math.random()*.8,rot=Math.random()*540;
      b.style.background=cols[i%cols.length]; b.style.animation="petalPop "+dur+"s ease-out forwards";
      b.style.setProperty("--dx",dx+"px"); b.style.setProperty("--dy",dy+"px"); b.style.setProperty("--rot",rot+"deg");
      burst.appendChild(b);
    }
    setTimeout(function(){ burst.innerHTML=""; },2000);
  }
  function autoReveal(){ if(revealed) return; revealed=true; canvas.style.opacity="0"; bloom(); }
  var moveCount=0;
  function move(e){ if(!drawing) return; e.preventDefault(); scratchAt(pos(e));
    if(!revealed && (++moveCount%6===0) && pct()>0.5) autoReveal(); }
  if(canvas){
    canvas.addEventListener("mousedown",function(e){ drawing=true; scratchAt(pos(e)); });
    window.addEventListener("mouseup",function(){ drawing=false; });
    canvas.addEventListener("mousemove",move);
    canvas.addEventListener("touchstart",function(e){ drawing=true; scratchAt(pos(e)); },{passive:false});
    canvas.addEventListener("touchmove",move,{passive:false});
    canvas.addEventListener("touchend",function(){ drawing=false; });
    var rs=document.getElementById("resetScratch");
    if(rs) rs.addEventListener("click",function(){ burst.innerHTML=""; fitAndPaint(); });
    window.addEventListener("load",fitAndPaint); setTimeout(fitAndPaint,300);
  }

  /* ---------- FILM (duck music) ---------- */
  var fv=document.getElementById("filmVideo"),fp=document.getElementById("filmPlay");
  if(fp) fp.addEventListener("click",function(){
    fv.setAttribute("controls","controls"); fp.classList.add("hide");
    if(music && !music.paused) fade(music.volume,0.12,500);
    fv.play();
  });
  if(fv){
    fv.addEventListener("play",function(){ if(music && !music.paused) fade(music.volume,0.12,400); });
    fv.addEventListener("pause",function(){ if(music && !music.paused) fade(music.volume,0.6,600); });
    fv.addEventListener("ended",function(){ if(music && !music.paused) fade(music.volume,0.6,600); });
  }

  /* ---------- RSVP ---------- */
  var seg=document.getElementById("seg");
  if(seg) seg.addEventListener("click",function(e){ var b=e.target.closest(".seg-b"); if(!b) return;
    seg.querySelectorAll(".seg-b").forEach(function(x){ x.classList.remove("active"); }); b.classList.add("active"); });
  var rf=document.getElementById("rsvpForm");
  if(rf) rf.addEventListener("submit",function(e){ e.preventDefault();
    document.getElementById("rsvpThanks").classList.add("show"); });

  /* ---------- BACK TO TOP ---------- */
  var tt=document.getElementById("toTop");
  if(tt) tt.addEventListener("click",function(){ window.scrollTo({top:0,behavior:"smooth"}); });

  /* ---------- INITIAL LOAD ---------- */
  window.addEventListener("load", function(){
    setTimeout(function(){
      if(intro) intro.classList.add("loaded");
    }, 150);
  });
})();
