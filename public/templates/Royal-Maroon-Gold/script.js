/* ============================================================
   Royal Maroon & Gold — bilingual (Telugu/English) wedding invite
   ============================================================ */
(function () {
  "use strict";

  var WEDDING_DATE = new Date("2026-12-14T19:30:00+05:30");

  /* ---------- Language toggle ---------- */
  function applyLang(lang) {
    document.body.classList.toggle("lang-te", lang === "te");
    document.body.classList.toggle("lang-en", lang === "en");
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach(function (el) {
      var v = el.getAttribute("data-" + lang);
      if (v === null) return;
      var tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") el.placeholder = v;
      else if (v.indexOf("||") >= 0) el.innerHTML = v.split("||").join("<br>");
      else el.textContent = v;
    });
    document.querySelectorAll(".lang-seg").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-lang") === lang);
    });
    try { localStorage.setItem("wlang", lang); } catch (e) {}
  }
  var saved = "te";
  try { saved = localStorage.getItem("wlang") || "te"; } catch (e) {}
  document.querySelectorAll(".lang-seg").forEach(function (b) {
    b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang")); });
  });
  applyLang(saved);

  /* ---------- Envelope intro ---------- */
  var intro = document.getElementById("intro");
  var openBtn = document.getElementById("openBtn");
  var site = document.getElementById("site");

  function openEnvelope() {
    if (!intro || intro.classList.contains("opening")) return;
    intro.classList.add("opening");
    site.classList.add("show");
    site.setAttribute("aria-hidden", "false");
    setTimeout(function () { site.classList.add("lift"); }, 700);
    setTimeout(function () {
      intro.classList.add("done");
      document.body.style.overflow = "auto";
      initReveals();
      window.dispatchEvent(new Event("siteShown"));
    }, 1900);
  }
  document.body.style.overflow = "hidden";
  if (openBtn) openBtn.addEventListener("click", openEnvelope);

  /* ---------- Countdown ---------- */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function set(id, v) { var el = document.getElementById(id); if (el) el.textContent = pad(v); }
  function tick() {
    var diff = WEDDING_DATE.getTime() - Date.now(), d, h, m, s;
    if (diff <= 0) { d = h = m = s = 0; } else {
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
      }, { threshold: 0.14 });
      els.forEach(function (el) { observer.observe(el); });
    } else { els.forEach(function (el) { el.classList.add("in"); }); }
  }

  /* ---------- Scratch card ---------- */
  (function scratch() {
    var canvas = document.getElementById("scratchCanvas");
    var card = document.getElementById("scratchCard");
    var hint = document.getElementById("scratchHint");
    var resetBtn = document.getElementById("resetScratch");
    if (!canvas || !card) return;
    var ctx = canvas.getContext("2d");
    var isDown = false, revealed = false;

    function fitAndPaint() {
      var rect = card.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      g.addColorStop(0, "#e7c873"); g.addColorStop(0.5, "#caa24a"); g.addColorStop(1, "#9a7424");
      ctx.fillStyle = g; ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.fillStyle = "rgba(94,15,31,.18)";
      for (var y = 12; y < rect.height; y += 22)
        for (var x = 12; x < rect.width; x += 22) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.3); ctx.fill(); }
      ctx.globalCompositeOperation = "destination-out";
      if (hint) hint.style.display = "block";
      revealed = false;
    }
    function pos(e) { var r = canvas.getBoundingClientRect(); var p = e.touches ? e.touches[0] : e; return { x: p.clientX - r.left, y: p.clientY - r.top }; }
    function scratchAt(x, y) { ctx.beginPath(); ctx.arc(x, y, 26, 0, 6.3); ctx.fill(); if (hint) hint.style.display = "none"; }
    function pct() { var img = ctx.getImageData(0, 0, canvas.width, canvas.height), clear = 0, total = img.data.length / 4, step = 200; for (var i = 3; i < img.data.length; i += step) if (img.data[i] === 0) clear++; return clear / (total / 50); }
    function autoReveal() { if (revealed) return; if (pct() > 0.5) { revealed = true; canvas.style.transition = "opacity .7s ease"; canvas.style.opacity = "0"; if (hint) hint.style.display = "none"; } }
    function down(e) { isDown = true; var p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); }
    function move(e) { if (!isDown) return; var p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); }
    function up() { if (!isDown) return; isDown = false; autoReveal(); }
    canvas.addEventListener("mousedown", down); canvas.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    canvas.addEventListener("touchstart", down, { passive: false }); canvas.addEventListener("touchmove", move, { passive: false }); canvas.addEventListener("touchend", up);
    if (resetBtn) resetBtn.addEventListener("click", function () { canvas.style.opacity = "1"; ctx.globalCompositeOperation = "source-over"; fitAndPaint(); });
    window.addEventListener("resize", function () { if (!revealed) fitAndPaint(); });
    var painted = false;
    function paintWhenVisible() { if (painted) return; if (card.getBoundingClientRect().width > 0) { painted = true; fitAndPaint(); } }
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) paintWhenVisible(); }); }, { threshold: 0.2 }); io.observe(card); }
    window.addEventListener("siteShown", paintWhenVisible);
  })();

  /* ---------- RSVP ---------- */
  (function () {
    var form = document.getElementById("rsvpForm");
    var thanks = document.getElementById("rsvpThanks");
    if (!form) return;
    form.addEventListener("submit", function (e) { e.preventDefault(); if (thanks) thanks.classList.add("show"); });
  })();

})();
