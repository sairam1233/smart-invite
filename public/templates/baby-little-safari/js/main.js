// ===== Config =====
const PARTY_DATE = new Date('2026-11-14T10:30:00');

// ===== Opening curtains with realistic Interactive Rope Pull =====
const opening = document.getElementById('opening');
const enterBtn = document.getElementById('enterBtn');
const ropeLine = enterBtn ? enterBtn.querySelector('.rope-line') : null;
const site = document.getElementById('site');
const dots = document.getElementById('dots');
const music = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');

document.body.style.overflowX = 'hidden';
document.body.style.overflowY = 'hidden';

let isOpening = false;
let isDragging = false;
let startY = 0;
let currentPullY = 0;
const BASE_ROPE_HEIGHT = 60;
const PULL_THRESHOLD = 45;
const MAX_PULL = 85;

function triggerOpenSequence() {
  if (isOpening) return;
  isOpening = true;

  if (enterBtn) {
    enterBtn.classList.add('pull-snap');
  }

  setTimeout(() => {
    burstLeaves();
    site.classList.remove('hidden');
    dots.classList.remove('hidden');
    musicBtn.classList.remove('hidden');
    document.body.style.overflowX = 'hidden';
    document.body.style.overflowY = 'auto';
    music.volume = 0.5;
    music.play().catch(() => musicBtn.classList.add('off'));
    opening.classList.add('open');
    setTimeout(() => opening.remove(), 1500);
  }, 350);
}

if (enterBtn) {
  // Pointer Drag / Swipe Engine
  const onStart = (clientY) => {
    if (isOpening) return;
    isDragging = true;
    startY = clientY;
    currentPullY = 0;
    enterBtn.classList.add('dragging');
  };

  const onMove = (clientY) => {
    if (!isDragging || isOpening) return;
    const rawDelta = Math.max(0, clientY - startY);
    currentPullY = Math.min(MAX_PULL, rawDelta * 0.75);

    enterBtn.style.transform = `translateY(${currentPullY}px)`;
    if (ropeLine) {
      ropeLine.style.height = `${BASE_ROPE_HEIGHT + currentPullY * 0.8}px`;
    }

    if (currentPullY >= PULL_THRESHOLD) {
      isDragging = false;
      enterBtn.classList.remove('dragging');
      triggerOpenSequence();
    }
  };

  const onEnd = () => {
    if (!isDragging || isOpening) return;
    isDragging = false;
    enterBtn.classList.remove('dragging');

    if (currentPullY >= PULL_THRESHOLD) {
      triggerOpenSequence();
    } else {
      enterBtn.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      enterBtn.style.transform = 'translateY(0)';
      if (ropeLine) {
        ropeLine.style.transition = 'height 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        ropeLine.style.height = `${BASE_ROPE_HEIGHT}px`;
      }
      setTimeout(() => {
        enterBtn.style.transition = '';
        if (ropeLine) ropeLine.style.transition = '';
      }, 400);
    }
  };

  // Mouse events
  enterBtn.addEventListener('mousedown', (e) => {
    onStart(e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    if (isDragging) onMove(e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (isDragging) onEnd();
  });

  // Touch events (mobile swipe)
  enterBtn.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) onStart(e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches.length > 0) onMove(e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (isDragging) onEnd();
  });

  // Fallback click/tap support
  enterBtn.addEventListener('click', () => {
    if (!isOpening && currentPullY < 10) {
      triggerOpenSequence();
    }
  });

  // Keyboard accessibility
  enterBtn.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !isOpening) {
      e.preventDefault();
      triggerOpenSequence();
    }
  });
}

musicBtn.addEventListener('click', () => {
  if (music.paused) {
    music.play();
    musicBtn.classList.remove('off');
  } else {
    music.pause();
    musicBtn.classList.add('off');
  }
});

// ===== Countdown flip cards =====
const cards = {
  d: document.getElementById('fDays'),
  h: document.getElementById('fHours'),
  m: document.getElementById('fMins'),
  s: document.getElementById('fSecs'),
};

function setCard(card, value) {
  const span = card.querySelector('span');
  if (span.textContent !== String(value)) {
    span.textContent = value;
    card.classList.remove('tick');
    void card.offsetWidth;
    card.classList.add('tick');
  }
}

function tick() {
  const diff = Math.max(0, PARTY_DATE - new Date());
  setCard(cards.d, Math.floor(diff / 86400000));
  setCard(cards.h, Math.floor(diff / 3600000) % 24);
  setCard(cards.m, Math.floor(diff / 60000) % 60);
  setCard(cards.s, Math.floor(diff / 1000) % 60);
}
tick();
setInterval(tick, 1000);

// ===== Scroll reveals =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('on');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('.rv, .rv-left, .rv-right, .rv-tilt').forEach((el) => observer.observe(el));

// ===== Side dot navigation highlighting =====
const dotLinks = document.querySelectorAll('.dots a');
const secObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      dotLinks.forEach((a) => a.classList.toggle('active', a.dataset.sec === entry.target.id));
    }
  });
}, { threshold: 0.4 });

dotLinks.forEach((a) => {
  const sec = document.getElementById(a.dataset.sec);
  if (sec) secObserver.observe(sec);
});

// ===== Wishes leaf wall =====
const wishForm = document.getElementById('wishForm');
const leafWall = document.getElementById('leafWall');
const WISH_KEY = 'safariWishesV4';

function addLeaf(name, text, save) {
  const div = document.createElement('div');
  div.className = 'leaf-note';
  const p = document.createElement('p');
  p.textContent = '"' + text + '"';
  const span = document.createElement('span');
  span.textContent = '— ' + name;
  div.append(p, span);
  leafWall.prepend(div);
  if (save) {
    const arr = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
    arr.push({ name, text });
    localStorage.setItem(WISH_KEY, JSON.stringify(arr));
  }
}

JSON.parse(localStorage.getItem(WISH_KEY) || '[]').forEach((w) => addLeaf(w.name, w.text, false));

wishForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('wishName').value.trim();
  const text = document.getElementById('wishText').value.trim();
  if (!name || !text) return;
  addLeaf(name, text, true);
  wishForm.reset();
  burstLeaves(60);
});

// ===== RSVP =====
const rsvpForm = document.getElementById('rsvpForm');
const rsvpDone = document.getElementById('rsvpDone');
rsvpForm.addEventListener('submit', (e) => {
  e.preventDefault();
  rsvpForm.classList.add('hidden');
  rsvpDone.classList.remove('hidden');
  burstLeaves();
});

// ===== Leaf & petal confetti =====
const canvas = document.getElementById('leafConfetti');
const ctx = canvas.getContext('2d');
let bits = [];
let running = false;

function sizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
sizeCanvas();
window.addEventListener('resize', sizeCanvas);

const BIT_COLORS = ['#6FA05A', '#4E7A3F', '#F2CE4B', '#E36588', '#D9823B'];

function burstLeaves(count = 110) {
  for (let i = 0; i < count; i++) {
    bits.push({
      x: Math.random() * canvas.width,
      y: -30 - Math.random() * canvas.height * 0.4,
      vx: (Math.random() - 0.5) * 1.6,
      vy: 1.4 + Math.random() * 2.6,
      w: 10 + Math.random() * 12,
      h: 6 + Math.random() * 7,
      color: BIT_COLORS[Math.floor(Math.random() * BIT_COLORS.length)],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.12,
      sway: Math.random() * Math.PI * 2,
    });
  }
  if (!running) { running = true; requestAnimationFrame(tickLeaves); }
}

function tickLeaves() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  bits = bits.filter((b) => b.y < canvas.height + 40);
  bits.forEach((b) => {
    b.sway += 0.045;
    b.x += b.vx + Math.sin(b.sway) * 1.3;
    b.y += b.vy;
    b.rot += b.vr;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    ctx.fillStyle = b.color;
    // leaf shape: two arcs
    ctx.beginPath();
    ctx.ellipse(0, 0, b.w / 2, b.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.moveTo(-b.w / 2, 0);
    ctx.lineTo(b.w / 2, 0);
    ctx.stroke();
    ctx.restore();
  });
  if (bits.length > 0) requestAnimationFrame(tickLeaves);
  else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}
