// ===== Config =====
const PARTY_DATE = new Date('2026-08-22T16:00:00');

// ===== Opening screen =====
const openingScreen = document.getElementById('openingScreen');
const openBtn = document.getElementById('openInviteBtn');
const site = document.getElementById('site');

openBtn.addEventListener('click', () => {
  launchConfetti();
  openingScreen.classList.add('closing');
  site.classList.remove('hidden');
  document.body.style.overflow = 'auto';
  setTimeout(() => openingScreen.remove(), 900);
});

document.body.style.overflow = 'hidden';

// ===== Countdown timer =====
const els = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds'),
};

function pad(n) { return String(n).padStart(2, '0'); }

function updateTimer() {
  const diff = PARTY_DATE - new Date();
  if (diff <= 0) {
    els.days.textContent = els.hours.textContent = els.minutes.textContent = els.seconds.textContent = '00';
    return;
  }
  els.days.textContent = pad(Math.floor(diff / 86400000));
  els.hours.textContent = pad(Math.floor(diff / 3600000) % 24);
  els.minutes.textContent = pad(Math.floor(diff / 60000) % 60);
  els.seconds.textContent = pad(Math.floor(diff / 1000) % 60);
}

updateTimer();
setInterval(updateTimer, 1000);

// ===== Scroll-triggered reveal animations =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ===== RSVP form =====
const rsvpForm = document.getElementById('rsvpForm');
const rsvpThanks = document.getElementById('rsvpThanks');

rsvpForm.addEventListener('submit', (e) => {
  e.preventDefault();
  rsvpForm.classList.add('hidden');
  rsvpThanks.classList.remove('hidden');
  launchConfetti();
});

// ===== Confetti =====
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
let confetti = [];
let confettiRunning = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const COLORS = ['#FF6B8A', '#FFD93D', '#5BB8F5', '#7ED957', '#A56BE8', '#FF9F45'];

function launchConfetti() {
  for (let i = 0; i < 160; i++) {
    confetti.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      w: 6 + Math.random() * 8,
      h: 8 + Math.random() * 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vy: 2 + Math.random() * 3.5,
      vx: -1.5 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      vrot: -0.1 + Math.random() * 0.2,
    });
  }
  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(tickConfetti);
  }
}

function tickConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confetti = confetti.filter((p) => p.y < canvas.height + 30);
  confetti.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vrot;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  if (confetti.length > 0) {
    requestAnimationFrame(tickConfetti);
  } else {
    confettiRunning = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}
