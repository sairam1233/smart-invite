/* ============================================================
   Marigold & Sage — A Garden Wedding (English)
   ============================================================ */
(function () {
  "use strict";
  var WEDDING_DATE = new Date("2026-12-14T19:30:00+05:30");

  /* ---------- Falling petals (intro) ---------- */
  function spawnPetals(host, n) {
    if (!host) return;
    var cols = ["#ffc94d", "#f4a52a", "#ef7a5a", "#ffd36a"];
    for (var i = 0; i < n; i++) {
      var p = document.createElement("span");
      p.className = "petal";
      var x = Math.random() * 100, dur = 5 + Math.random() * 5, delay = Math.random() * 6,
          sz = 10 + Math.random() * 12, rot = Math.random() * 360;
      p.style.left = x + "%";
      p.style.width = sz + "px"; p.style.height = sz * 1.2 + "px";
      p.style.background = cols[i % cols.length];
      p.style.animation = "fall " + dur + "s linear " + delay + "s infinite";
      p.style.transform = "rotate(" + rot + "deg)";
      host.appendChild(p);
    }
  }
  spawnPetals(document.getElementById("petals"), 16);

  /* ---------- Opening (toran lifts) ---------- */
  var intro = document.getElementById("intro");
  var openBtn = document.getElementById("openBtn");
  var site = document.getElementById("site");
  document.body.style.overflow = "hidden";

  function openInvite() {
    if (!intro || intro.classList.contains("opening")) return;
    intro.classList.add("opening");
    site.classList.add("show");
    site.setAttribute("aria-hidden", "false");
    setTimeout(function () { site.classList.add("lift"); }, 250);
    setTimeout(function () {
      intro.classList.add("done");
      document.body.style.overflow = "auto";
      initReveals();
      window.dispatchEvent(new Event("siteShown"));
    }, 1100);
  }
  if (openBtn) openBtn.addEventListener("click", openInvite);

  /* ---------- Countdown ---------- */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function set(id, v) { var el = document.getElementById(id); if (el) el.textContent = pad(v); }
  function tick() {
    var diff = WEDDING_DATE.getTime() - Date.now(), d = 0, h = 0, m = 0, s = 0;
    if (diff > 0) {
      d = Math.floor(diff / 86400000);
      h = Math.floor((diff % 86400000) / 3600000);
      m = Math.floor((diff % 3600000) / 60000);
      s = Math.floor((diff % 60000) / 1000);
    }
    set("cdDays", d); set("cdHours", h); set("cdMins", m); set("cdSecs", s);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Scroll reveal ---------- */
  var observer;
  function initReveals() {
    var els = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
      els.forEach(function (el) { observer.observe(el); });
    } else { els.forEach(function (el) { el.classList.add("in"); }); }
  }

  /* ---------- Scratch card + flower burst ---------- */
  (function scratch() {
    var canvas = document.getElementById("scratchCanvas");
    var card = document.getElementById("scratchCard");
    var hint = document.getElementById("scratchHint");
    var resetBtn = document.getElementById("resetScratch");
    var burst = document.getElementById("burst");
    if (!canvas || !card) return;
    var ctx = canvas.getContext("2d");
    var isDown = false, revealed = false;

    function fitAndPaint() {
      var rect = card.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      var g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      g.addColorStop(0, "#ffc94d"); g.addColorStop(0.5, "#f4a52a"); g.addColorStop(1, "#e07a17");
      ctx.fillStyle = g; ctx.fillRect(0, 0, rect.width, rect.height);
      // little petal texture
      ctx.fillStyle = "rgba(255,255,255,.18)";
      for (var y = 14; y < rect.height; y += 24)
        for (var x = 14; x < rect.width; x += 24) { ctx.beginPath(); ctx.ellipse(x, y, 3, 5, 0.6, 0, 6.3); ctx.fill(); }
      ctx.fillStyle = "rgba(120,70,10,.5)";
      ctx.font = "600 13px Jost, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("✦ scratch the petals ✦", rect.width / 2, 26);
      ctx.globalCompositeOperation = "destination-out";
      if (hint) hint.style.display = "block";
      revealed = false;
      if (burst) burst.innerHTML = "";
    }
    function pos(e) { var r = canvas.getBoundingClientRect(); var p = e.touches ? e.touches[0] : e; return { x: p.clientX - r.left, y: p.clientY - r.top }; }
    function scratchAt(x, y) { ctx.beginPath(); ctx.arc(x, y, 26, 0, 6.3); ctx.fill(); if (hint) hint.style.display = "none"; }
    function pct() { var img = ctx.getImageData(0, 0, canvas.width, canvas.height), clear = 0, total = img.data.length / 4, step = 200; for (var i = 3; i < img.data.length; i += step) if (img.data[i] === 0) clear++; return clear / (total / 50); }

    function bloom() {
      if (!burst) return;
      var cols = ["#ffc94d", "#f4a52a", "#ef7a5a", "#e2504a", "#ffd36a"];
      for (var i = 0; i < 28; i++) {
        var bp = document.createElement("span");
        bp.className = "bp";
        var ang = Math.random() * 6.28, dist = 70 + Math.random() * 120,
            dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 30,
            dur = 0.9 + Math.random() * 0.8, rot = Math.random() * 540;
        bp.style.background = cols[i % cols.length];
        bp.style.animation = "petalPop " + dur + "s ease-out forwards";
        bp.style.setProperty("--dx", dx + "px");
        bp.style.setProperty("--dy", dy + "px");
        bp.style.setProperty("--rot", rot + "deg");
        burst.appendChild(bp);
      }
      setTimeout(function () { if (burst) burst.innerHTML = ""; }, 2200);
    }
    function autoReveal() {
      if (revealed) return;
      if (pct() > 0.5) {
        revealed = true;
        canvas.style.transition = "opacity .6s ease";
        canvas.style.opacity = "0";
        if (hint) hint.style.display = "none";
        bloom();
      }
    }
    function down(e) { isDown = true; var p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); }
    function move(e) { if (!isDown) return; var p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); }
    function up() { if (!isDown) return; isDown = false; autoReveal(); }
    canvas.addEventListener("mousedown", down); canvas.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    canvas.addEventListener("touchstart", down, { passive: false }); canvas.addEventListener("touchmove", move, { passive: false }); canvas.addEventListener("touchend", up);
    if (resetBtn) resetBtn.addEventListener("click", function () { canvas.style.opacity = "1"; fitAndPaint(); });
    window.addEventListener("resize", function () { if (!revealed) fitAndPaint(); });
    var painted = false;
    function paintWhenVisible() { if (painted) return; if (card.getBoundingClientRect().width > 0) { painted = true; fitAndPaint(); } }
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) paintWhenVisible(); }); }, { threshold: 0.2 }); io.observe(card); }
    window.addEventListener("siteShown", paintWhenVisible);
  })();

  /* ---------- Video ---------- */
  (function () {
    var wrap = document.getElementById("videoWrap");
    var vid = document.getElementById("filmVideo");
    var btn = document.getElementById("playBtn");
    if (!wrap || !vid) return;
    function play() { vid.play(); vid.setAttribute("controls", ""); wrap.classList.add("playing"); }
    if (btn) btn.addEventListener("click", play);
    vid.addEventListener("pause", function () { if (vid.currentTime > 0 && !vid.ended) return; });
  })();

  /* ---------- RSVP ---------- */
  (function () {
    var form = document.getElementById("rsvpForm");
    var thanks = document.getElementById("rsvpThanks");
    var seg = document.getElementById("attendSeg");
    if (seg) seg.addEventListener("click", function (e) {
      var b = e.target.closest(".seg-b"); if (!b) return;
      seg.querySelectorAll(".seg-b").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
    });
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault(); if (thanks) thanks.classList.add("show");
    });
  })();

  /* ---------- Wishes ---------- */
  (function () {
    var form = document.getElementById("wishForm");
    var wall = document.getElementById("wishWall");
    var name = document.getElementById("wishName");
    var text = document.getElementById("wishText");
    if (!form || !wall) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = (text.value || "").trim(); if (!t) return;
      var n = (name.value || "").trim() || "Guest";
      var div = document.createElement("div");
      div.className = "wish";
      div.innerHTML = "<p></p><span></span>";
      div.querySelector("p").textContent = '"' + t + '"';
      div.querySelector("span").textContent = "— " + n;
      wall.insertBefore(div, wall.firstChild);
      text.value = ""; name.value = "";
    });
  })();

})();
