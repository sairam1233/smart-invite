/* ============================================================
   ఆదిత్య & శ్రావణి — interactions (clean)
   ============================================================ */
(function () {
  "use strict";

  /* ---------- CONFIG ---------- */
  var WEDDING_DATE = new Date("2026-12-14T19:30:00+05:30");

  /* ---------- Door opening ---------- */
  var doorScreen = document.getElementById("doorScreen");
  var openBtn = document.getElementById("openDoorBtn");
  var site = document.getElementById("site");

  function openDoors() {
    if (!doorScreen || doorScreen.classList.contains("opening")) return;
    doorScreen.classList.add("opening");
    site.classList.add("show");
    site.setAttribute("aria-hidden", "false");
    setTimeout(function () {
      doorScreen.classList.add("opened");
      document.body.style.overflow = "auto";
      initReveals();
      window.dispatchEvent(new Event("weddingSiteShown"));
    }, 1500);
  }
  document.body.style.overflow = "hidden";
  if (openBtn) openBtn.addEventListener("click", openDoors);

  /* ---------- Countdown ---------- */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function set(id, v) { var el = document.getElementById(id); if (el) el.textContent = pad(v); }
  function tick() {
    var diff = WEDDING_DATE.getTime() - Date.now();
    var d, h, m, s;
    if (diff <= 0) { d = h = m = s = 0; } else {
      d = Math.floor(diff / 86400000);
      h = Math.floor((diff % 86400000) / 3600000);
      m = Math.floor((diff % 3600000) / 60000);
      s = Math.floor((diff % 60000) / 1000);
    }
    set("cdDays", d); set("cdHours", h); set("cdMins", m); set("cdSecs", s);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Scroll reveal ---------- */
  var observer;
  function initReveals() {
    var els = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); }
        });
      }, { threshold: 0.16 });
      els.forEach(function (el) { observer.observe(el); });
    } else {
      els.forEach(function (el) { el.classList.add("in"); });
    }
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
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      g.addColorStop(0, "#e6c97a");
      g.addColorStop(0.45, "#c8a24a");
      g.addColorStop(0.55, "#d9b85f");
      g.addColorStop(1, "#a8842f");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.fillStyle = "rgba(255,255,255,.14)";
      for (var y = 10; y < rect.height; y += 22) {
        for (var x = 10; x < rect.width; x += 22) {
          ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalCompositeOperation = "destination-out";
      if (hint) hint.style.display = "block";
      revealed = false;
    }

    function pos(e) {
      var rect = canvas.getBoundingClientRect();
      var p = e.touches ? e.touches[0] : e;
      return { x: p.clientX - rect.left, y: p.clientY - rect.top };
    }
    function scratchAt(x, y) {
      ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
      if (hint) hint.style.display = "none";
    }
    function percentCleared() {
      var img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      var clear = 0, total = img.data.length / 4, step = 4 * 50;
      for (var i = 3; i < img.data.length; i += step) { if (img.data[i] === 0) clear++; }
      return clear / (total / 50);
    }
    function maybeAutoReveal() {
      if (revealed) return;
      if (percentCleared() > 0.55) {
        revealed = true;
        canvas.style.transition = "opacity .7s ease";
        canvas.style.opacity = "0";
        if (hint) hint.style.display = "none";
      }
    }
    function down(e) { isDown = true; var p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); }
    function move(e) { if (!isDown) return; var p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); }
    function up() { if (!isDown) return; isDown = false; maybeAutoReveal(); }

    canvas.addEventListener("mousedown", down);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    canvas.addEventListener("touchstart", down, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    canvas.addEventListener("touchend", up);

    if (resetBtn) resetBtn.addEventListener("click", function () {
      canvas.style.opacity = "1";
      ctx.globalCompositeOperation = "source-over";
      fitAndPaint();
    });
    window.addEventListener("resize", function () { if (!revealed) fitAndPaint(); });

    var painted = false;
    function paintWhenVisible() {
      if (painted) return;
      if (card.getBoundingClientRect().width > 0) { painted = true; fitAndPaint(); }
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) paintWhenVisible(); });
      }, { threshold: 0.2 });
      io.observe(card);
    }
    window.addEventListener("weddingSiteShown", paintWhenVisible);
  })();

  /* ---------- RSVP ---------- */
  (function rsvp() {
    var form = document.getElementById("rsvpForm");
    var thanks = document.getElementById("rsvpThanks");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (thanks) thanks.classList.add("show");
    });
  })();

})();
