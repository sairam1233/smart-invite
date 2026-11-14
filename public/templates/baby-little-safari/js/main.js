// ===== Config =====
const PARTY_DATE = new Date('2026-09-06T18:00:00');

// ===== Opening curtains with realistic Interactive Rope Pull =====
const opening = document.getElementById('opening');
const enterBtn = document.getElementById('enterBtn');
const ropeLine = enterBtn ? enterBtn.querySelector('.rope-line') : null;
const site = document.getElementById('site');
const dots = document.getElementById('dots');
const music = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');

// ===== Dev & Refresh State Persistence =====
const urlParams = new URLSearchParams(window.location.search);
const forceCurtain = urlParams.has('curtain') || urlParams.has('reset');
const alreadyOpened = !forceCurtain && sessionStorage.getItem('safari_curtains_opened') === '1';

if (alreadyOpened && opening) {
  opening.style.display = 'none';
  site.classList.remove('hidden');
  dots.classList.remove('hidden');
  musicBtn.classList.remove('hidden');
  document.body.style.overflowX = 'hidden';
  document.body.style.overflowY = 'auto';

  // Restore previous scroll position on hot refresh
  const savedScroll = sessionStorage.getItem('safari_scroll_pos');
  if (savedScroll) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: parseInt(savedScroll, 10), behavior: 'instant' });
    });
  }
} else {
  document.body.style.overflowX = 'hidden';
  document.body.style.overflowY = 'hidden';
}

// Track scroll position
window.addEventListener('scroll', () => {
  sessionStorage.setItem('safari_scroll_pos', window.scrollY.toString());
}, { passive: true });

let isOpening = alreadyOpened;
let isDragging = false;
let startY = 0;
let currentPullY = 0;
const BASE_ROPE_HEIGHT = 60;
const PULL_THRESHOLD = 45;
const MAX_PULL = 85;

function triggerOpenSequence() {
  if (isOpening) return;
  isOpening = true;
  sessionStorage.setItem('safari_curtains_opened', '1');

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

// ===== Live Hot Reloading in Dev (localhost) =====
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
  let lastTimestamp = null;
  setInterval(async () => {
    try {
      const res = await fetch('/api/dev-timestamp', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (lastTimestamp === null) {
          lastTimestamp = data.timestamp;
        } else if (data.timestamp > lastTimestamp) {
          console.log('[Dev Auto-Reload] Code changes detected, hot reloading page...');
          window.location.reload();
        }
      }
    } catch {
      // Ignore network errors in polling
    }
  }, 1200);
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

// ===== Wishes Leaf Wall (Infinite Safari Stream with Dual-Track Marquee) =====
const wishForm = document.getElementById('wishForm');
const leafWall = document.getElementById('leafWall');

const wishUrlParams = new URLSearchParams(window.location.search);
const currentClientSlug = wishUrlParams.get('slug') || (window.TEMPLATE_DATA && window.TEMPLATE_DATA.slug) || 'tara';

let activeWishes = [];

function createCardEl(w) {
  const card = document.createElement('div');
  card.className = 'stream-wish-card';

  const stamp = document.createElement('span');
  stamp.className = 'wish-stamp-badge';
  stamp.textContent = 'ROYAL BLESSING';

  const msg = document.createElement('p');
  msg.className = 'wish-msg';
  msg.textContent = '“' + (w.message || w.text) + '”';

  const foot = document.createElement('div');
  foot.className = 'wish-foot';

  const author = document.createElement('span');
  author.className = 'wish-author';
  author.textContent = '— ' + (w.name || w.guestName || 'Explorer');

  const loc = document.createElement('span');
  loc.className = 'wish-loc';
  loc.innerHTML = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#2F5233" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> ${escapeHtml(w.location || 'Tanuku, AP')}`;

  foot.append(author, loc);
  card.append(stamp, msg, foot);
  return card;
}

// Guest-typed text (names, cities) must never be parsed as HTML.
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showWishToast(msgText) {
  let toast = document.getElementById('wishToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'wishToast';
    toast.className = 'wish-toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span>🎉</span> <span>${escapeHtml(msgText)}</span>`;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

function renderWishesStream() {
  if (!leafWall) return;

  if (activeWishes.length === 0) {
    leafWall.innerHTML = `
      <div class="stream-empty-pill" id="leafEmptyState">
        <span class="stream-pulse-dot"></span>
        <span class="stream-empty-text"><strong>Savanna Guestbook Active:</strong> Plant the very first blessing above to start the live stream!</span>
      </div>
    `;
    return;
  }

  // Always render smooth continuous dual-track infinite marquee stream
  leafWall.innerHTML = '';
  const container = document.createElement('div');
  container.className = 'jungle-stream-container';

  const row1 = document.createElement('div');
  row1.className = 'jungle-stream-row scroll-left';

  const row2 = document.createElement('div');
  row2.className = 'jungle-stream-row scroll-right';

  const half = Math.ceil(activeWishes.length / 2);
  const list1 = activeWishes.slice(0, half);
  const list2 = activeWishes.slice(half).length > 0 ? activeWishes.slice(half) : activeWishes;

  // Duplicate items for 100% gapless infinite conveyor scrolling (min 6-10 items per row)
  const repeatCount1 = Math.max(3, Math.ceil(8 / list1.length));
  for (let r = 0; r < repeatCount1; r++) {
    list1.forEach((w) => row1.appendChild(createCardEl(w)));
  }

  const repeatCount2 = Math.max(3, Math.ceil(8 / list2.length));
  for (let r = 0; r < repeatCount2; r++) {
    list2.forEach((w) => row2.appendChild(createCardEl(w)));
  }

  container.appendChild(row1);
  if (activeWishes.length >= 2) {
    container.appendChild(row2);
  }
  leafWall.appendChild(container);
}

// Fetch live wishes from Firebase Firestore
async function loadLiveWishes() {
  try {
    const res = await fetch(`/api/wishes?slug=${encodeURIComponent(currentClientSlug)}`);
    if (res.ok) {
      const data = await res.json();
      activeWishes = data.wishes || [];
      renderWishesStream();
    }
  } catch (err) {
    console.warn('[Wishes Live Fetch]', err);
  }
}

loadLiveWishes();

// High-precision client location resolution
let resolvedGuestLocation = '';

async function detectPreciseLocation() {
  try {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
            if (res.ok) {
              const data = await res.json();
              const locality = data.locality || data.city || data.principalSubdivision;
              const region = data.principalSubdivision === 'Andhra Pradesh' ? 'AP' : (data.principalSubdivision || '');
              if (locality) {
                resolvedGuestLocation = region ? `${locality}, ${region}` : locality;
              }
            }
          } catch (e) {}
        },
        () => {},
        { timeout: 3500, maximumAge: 300000 }
      );
    }
  } catch (e) {}
}

detectPreciseLocation();

// Quick-pick inspiration chip buttons
document.querySelectorAll('.wish-chip').forEach(btn => {
  btn.addEventListener('click', () => {
    const textInput = document.getElementById('wishText');
    const charCount = document.getElementById('wishCharCount');
    if (textInput) {
      textInput.value = btn.getAttribute('data-text') || '';
      textInput.focus();
      if (charCount) {
        charCount.textContent = `${textInput.value.length} / 140`;
      }
    }
  });
});

const wishTextEl = document.getElementById('wishText');
const wishCharCountEl = document.getElementById('wishCharCount');
if (wishTextEl && wishCharCountEl) {
  wishTextEl.addEventListener('input', () => {
    wishCharCountEl.textContent = `${wishTextEl.value.length} / 140`;
  });
}

if (wishForm) {
  wishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('wishName');
    const textInput = document.getElementById('wishText');
    const submitBtn = document.getElementById('wishSubmitBtn');

    const name = (nameInput ? nameInput.value : '').trim();
    const text = (textInput ? textInput.value : '').trim();
    if (!name || !text) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Planting Blessing...</span>`;
    }

    const newWish = {
      id: `local-${Date.now()}`,
      name,
      message: text,
      location: resolvedGuestLocation || 'Tanuku, AP',
      submittedAt: new Date().toISOString(),
    };

    activeWishes.unshift(newWish);
    renderWishesStream();
    wishForm.reset();
    if (wishCharCountEl) wishCharCountEl.textContent = '0 / 140';
    burstLeaves(80);
    showWishToast(`Thank you, ${name}! Your blessing is now live on Tara's wall.`);

    try {
      await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: currentClientSlug,
          name,
          message: text,
          clientLocation: resolvedGuestLocation || undefined,
        }),
      });
    } catch (err) {
      console.warn('[Wish Post Error]', err);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <svg class="wish-btn-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#FFFDF8"/>
          </svg>
          <span class="wish-btn-text">Plant Your Blessing</span>
          <svg class="wish-arrow-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        `;
      }
    }
  });
}

// ===== RSVP Passport Permit Submission =====
const rsvpForm = document.getElementById('rsvpForm');
const rsvpDone = document.getElementById('rsvpDone');

if (rsvpForm) {
  rsvpForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = rsvpForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = 'Stamping Permit...';
    }

    const formData = new FormData(rsvpForm);
    const guestName = (formData.get('name') || '').trim();
    const phone = (formData.get('phone') || '').trim();
    const attending = formData.get('attending') === 'yes';
    const guestCount = parseInt(formData.get('guests') || formData.get('count') || '1', 10) || 1;
    const note = (formData.get('note') || '').trim();

    // Dynamic slug from URL query params or data config
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('slug') || (window.TEMPLATE_DATA && window.TEMPLATE_DATA.slug) || 'tara';

    try {
      await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          guestName,
          attending,
          guestCount: attending ? guestCount : 0,
          message: note,
          clientLocation: resolvedGuestLocation || undefined,
          customFieldValues: {
            phone: phone || undefined,
          },
        }),
      });
    } catch (err) {
      console.warn('[RSVP Post Error]', err);
    }

    rsvpForm.classList.add('hidden');
    if (rsvpDone) {
      rsvpDone.classList.remove('hidden');
      rsvpDone.innerHTML = `
        <div style="background: linear-gradient(145deg, #FFFDF8 0%, #FAF0DD 100%); border: 2.5px solid #5B8E46; border-radius: 24px; padding: 32px 24px; max-width: 480px; margin: 0 auto; box-shadow: 0 12px 30px rgba(45,25,10,0.12), 0 4px 0 #3D6B2C; text-align: center;">
          <div style="width: 52px; height: 52px; margin: 0 auto 12px; background: #2F5233; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 16px rgba(47,82,51,0.3);">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#F2CE4B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
          <h3 style="font-family: 'Lilita One', cursive; color: #2F5233; font-size: 1.6rem; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.8px;">Passport Stamped!</h3>
          <p style="color: #5C4A38; font-size: 1.02rem; margin: 0; line-height: 1.5;">Thank you, <strong>${escapeHtml(guestName)}</strong>! Your expedition entry permit is confirmed. See you in the safari on <strong>6 September</strong>!</p>
        </div>
      `;
    }
    burstLeaves(90);
  });
}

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
