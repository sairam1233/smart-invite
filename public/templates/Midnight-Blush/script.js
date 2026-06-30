(function(){
  "use strict";
  var WEDDING_DATE = new Date("2026-12-14T19:30:00+05:30");

  /* ---------- OPENING ---------- */
  var intro = document.getElementById("intro");
  var site = document.getElementById("site");
  var topbar = document.getElementById("topbar");
  var openBtn = document.getElementById("openBtn");
  var opened = false;
  document.body.style.overflow = "hidden";

  function openInvite(){
    if(opened) return; opened = true;
    intro.classList.add("opening");
    topbar.classList.add("show");
    setTimeout(function(){
      intro.style.display = "none";
      document.body.style.overflow = "";
      initReveals();
      window.scrollTo(0,0);
    }, 1100);
  }
  openBtn.addEventListener("click", openInvite);

  /* ---------- SCROLL REVEAL ---------- */
  var io;
  function initReveals(){
    io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
    }, {threshold:0.14});
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
  }

  /* ---------- COUNTDOWN ---------- */
  function pad(n){ return (n<10?"0":"")+n; }
  function set(id,v){ var el=document.getElementById(id); if(el) el.textContent=pad(v); }
  function tick(){
    var diff = WEDDING_DATE.getTime()-Date.now(), d=0,h=0,m=0,s=0;
    if(diff>0){ d=Math.floor(diff/86400000); h=Math.floor((diff%86400000)/3600000);
      m=Math.floor((diff%3600000)/60000); s=Math.floor((diff%60000)/1000); }
    set("cdDays",d); set("cdHours",h); set("cdMins",m); set("cdSecs",s);
  }
  tick(); setInterval(tick,1000);

  /* ---------- SCRATCH CARD ---------- */
  var canvas = document.getElementById("scratchCanvas");
  var hint = document.getElementById("scratchHint");
  var burst = document.getElementById("burst");
  var ctx, revealed=false, drawing=false;

  function fitAndPaint(){
    var card = canvas.parentElement, r = card.getBoundingClientRect();
    var dpr = window.devicePixelRatio||1;
    canvas.width = Math.round(r.width*dpr); canvas.height = Math.round(r.height*dpr);
    ctx = canvas.getContext("2d"); ctx.scale(dpr,dpr);
    var g = ctx.createLinearGradient(0,0,r.width,r.height);
    g.addColorStop(0,"#e0c79a"); g.addColorStop(.5,"#cdab73"); g.addColorStop(1,"#b8965f");
    ctx.fillStyle=g; ctx.fillRect(0,0,r.width,r.height);
    ctx.fillStyle="rgba(255,255,255,.10)";
    for(var i=0;i<140;i++){ ctx.beginPath();
      ctx.ellipse(Math.random()*r.width,Math.random()*r.height,2.5,5,Math.PI/4,0,7); ctx.fill(); }
    ctx.globalCompositeOperation="destination-out";
    revealed=false; canvas.style.opacity="1";
    if(hint) hint.style.display="block";
  }
  function pos(e){
    var r=canvas.getBoundingClientRect();
    var t = e.touches ? e.touches[0] : e;
    return {x:t.clientX-r.left, y:t.clientY-r.top};
  }
  function scratchAt(p){
    if(!ctx) return;
    if(hint) hint.style.display="none";
    ctx.beginPath(); ctx.arc(p.x,p.y,20,0,7); ctx.fill();
  }
  function pct(){
    var img=ctx.getImageData(0,0,canvas.width,canvas.height).data, clear=0;
    for(var i=3;i<img.length;i+=400){ if(img[i]===0) clear++; }
    return clear/(img.length/400);
  }
  function bloom(){
    var cols=["#cdab73","#e0c79a","#c98a86","#f3dcd8","#b8965f"];
    for(var i=0;i<26;i++){ var bp=document.createElement("span"); bp.className="bp";
      var ang=Math.random()*6.28, dist=66+Math.random()*120,
          dx=Math.cos(ang)*dist, dy=Math.sin(ang)*dist-26,
          dur=.9+Math.random()*.8, rot=Math.random()*540;
      bp.style.background=cols[i%cols.length];
      bp.style.animation="petalPop "+dur+"s ease-out forwards";
      bp.style.setProperty("--dx",dx+"px"); bp.style.setProperty("--dy",dy+"px");
      bp.style.setProperty("--rot",rot+"deg");
      burst.appendChild(bp);
    }
    setTimeout(function(){ burst.innerHTML=""; }, 2000);
  }
  function autoReveal(){
    if(revealed) return; revealed=true;
    canvas.style.opacity="0"; bloom();
  }
  function move(e){ if(!drawing) return; e.preventDefault(); scratchAt(pos(e));
    if(pct()>0.5) autoReveal(); }
  if(canvas){
    canvas.addEventListener("mousedown",function(e){ drawing=true; scratchAt(pos(e)); });
    window.addEventListener("mouseup",function(){ drawing=false; });
    canvas.addEventListener("mousemove",move);
    canvas.addEventListener("touchstart",function(e){ drawing=true; scratchAt(pos(e)); },{passive:false});
    canvas.addEventListener("touchmove",move,{passive:false});
    canvas.addEventListener("touchend",function(){ drawing=false; });
    var rs=document.getElementById("resetScratch");
    if(rs) rs.addEventListener("click",function(){ burst.innerHTML=""; fitAndPaint(); });
    window.addEventListener("load",fitAndPaint);
    setTimeout(fitAndPaint,300);
  }

  /* ---------- FILM ---------- */
  var fv=document.getElementById("filmVideo"), fp=document.getElementById("filmPlay");
  if(fp) fp.addEventListener("click",function(){ fv.setAttribute("controls","controls");
    fp.classList.add("hide"); fv.play(); });

  /* ---------- RSVP ---------- */
  var seg=document.getElementById("seg");
  if(seg) seg.addEventListener("click",function(e){
    var b=e.target.closest(".seg-b"); if(!b) return;
    seg.querySelectorAll(".seg-b").forEach(function(x){ x.classList.remove("active"); });
    b.classList.add("active");
  });
  var rf=document.getElementById("rsvpForm");
  if(rf) rf.addEventListener("submit",function(e){ e.preventDefault();
    document.getElementById("rsvpThanks").classList.add("show"); });

  /* ---------- WISHES ---------- */
  var wf=document.getElementById("wishForm");
  if(wf) wf.addEventListener("submit",function(e){ e.preventDefault();
    var n=document.getElementById("wishName").value.trim()||"Guest";
    var t=document.getElementById("wishText").value.trim(); if(!t) return;
    var q=document.createElement("blockquote"); q.className="wish";
    q.innerHTML='<p>"'+t.replace(/</g,"&lt;")+'"</p><cite>— '+n.replace(/</g,"&lt;")+'</cite>';
    document.getElementById("wishWall").prepend(q);
    document.getElementById("wishName").value=""; document.getElementById("wishText").value="";
  });

  /* ---------- BACK TO TOP ---------- */
  var tt=document.getElementById("toTop");
  if(tt) tt.addEventListener("click",function(){ window.scrollTo({top:0,behavior:"smooth"}); });
})();
