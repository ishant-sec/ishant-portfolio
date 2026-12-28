import './style.css';
import { initCosmicScene } from './scene-cosmic.js';
import { initStudioScene } from './scene-studio.js';

// --- Initialize 3D Scenes ---
const cosmic = initCosmicScene(document.getElementById('cosmic-canvas'));
const studio = initStudioScene(document.getElementById('studio-canvas'));

// --- Scroll Progress Needle & Act 1 Morph ---
const needle = document.getElementById('scroll-needle');
const hudCaption = document.getElementById('hud-caption');
const actCosmic = document.getElementById('act-cosmic');
const actStudio = document.getElementById('act-studio');

window.addEventListener(
  'scroll',
  () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    if (needle) needle.style.height = `${Math.min(100, Math.max(0, pct))}%`;

    if (cosmic && actCosmic) {
      const cosmicRect = actCosmic.getBoundingClientRect();
      const cosmicProg = Math.min(1, Math.max(0, -cosmicRect.top / (actCosmic.offsetHeight - window.innerHeight || 1)));
      cosmic.setScrollProgress(cosmicProg);
    }

    if (hudCaption && actStudio) {
      const studioTop = actStudio.getBoundingClientRect().top;
      if (studioTop > window.innerHeight * 0.5) {
        hudCaption.textContent = 'Act I • Cosmic Recon';
      } else if (studioTop > -actStudio.offsetHeight * 0.6) {
        hudCaption.textContent = 'Act II • 3D Studio Tour';
      } else {
        hudCaption.textContent = 'Act III • Editorial Bento';
      }
    }
  },
  { passive: true }
);

// --- Act 2 Studio Camera Stepper ---
const STUDIO_CONTENT = {
  overview: {
    tag: 'STUDIO OVERVIEW',
    title: "Inside Ishant's Workspace",
    desc: 'Click any station below to move the 3D camera around the room and inspect my live projects, tools, and engineering stack.',
    link: '',
  },
  cyberhunter: {
    tag: 'DESK STATION • PYTHON CLI',
    title: 'CyberHunter (Ishant Hunter)',
    desc: 'Zero-dependency Python CLI security & recon scanner with port scanning, SSL/TLS audit, HTTP header grading, DNS/RDAP, and HTML reports.',
    link: '<a href="https://github.com/parjapatuishant-lgtm/cyberhunter" target="_blank" rel="noopener noreferrer" class="studio-link-btn">Open Repo &rarr;</a>',
  },
  games: {
    tag: 'TROPHY SHELF • THREE.JS',
    title: 'Apex Horizon 3D',
    desc: 'Golden-hour 3D street and circuit racing game with 3 cars, drift physics, procedural Web Audio RPM engine, and AI rivals.',
    link: '<a href="https://parjapatuishant-lgtm.github.io/apex-horizon-3d/" target="_blank" rel="noopener noreferrer" class="studio-link-btn">Play Live &rarr;</a>',
  },
  web: {
    tag: 'BOOKSHELF • OSINT WORKBENCH',
    title: 'CyberHunter Web App',
    desc: 'Browser-based Bug Bounty & OSINT workbench featuring live Cloudflare DoH DNS recon, OSV.dev CVE lookup, and local JWT/Secret auditing.',
    link: '<a href="https://parjapatuishant-lgtm.github.io/cyberhunter-web/" target="_blank" rel="noopener noreferrer" class="studio-link-btn">Launch App &rarr;</a>',
  },
  about: {
    tag: 'LOUNGE • ABOUT ISHANT',
    title: 'Security-First Builder',
    desc: 'Based in India. Focused on Python security tooling, Linux automation, and interactive 3D WebGL applications.',
    link: '<a href="https://github.com/parjapatuishant-lgtm" target="_blank" rel="noopener noreferrer" class="studio-link-btn">GitHub Profile &rarr;</a>',
  },
};

document.querySelectorAll('.step-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.step-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    if (studio) studio.setView(view);
    const info = STUDIO_CONTENT[view] || STUDIO_CONTENT.overview;
    document.getElementById('studio-prop-tag').textContent = info.tag;
    document.getElementById('studio-prop-title').textContent = info.title;
    document.getElementById('studio-prop-desc').textContent = info.desc;
    document.getElementById('studio-prop-action').innerHTML = info.link;
  });
});

// Day / Night Studio Light Toggle
const lightBtn = document.getElementById('studio-light-btn');
if (lightBtn && studio) {
  lightBtn.addEventListener('click', () => {
    const isDay = studio.toggleDaylight();
    lightBtn.textContent = isDay ? '🌙 Night Lamp' : '☀️ Daylight';
  });
}

// --- Act 3: 3D Playing Card Flip ---
const playingCard = document.getElementById('playing-card');
if (playingCard) {
  const toggleFlip = () => playingCard.classList.toggle('flipped');
  playingCard.addEventListener('click', toggleFlip);
  playingCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  });
}

// --- Act 3: Bento Category Filter ---
document.querySelectorAll('.filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.bento-tile').forEach((tile) => {
      const cats = (tile.dataset.cats || '').split(' ');
      if (filter === 'all' || cats.includes(filter)) {
        tile.classList.remove('hidden-tile');
      } else {
        tile.classList.add('hidden-tile');
      }
    });
  });
});

// --- Theme Toggle (Editorial White / Black) ---
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeLabel = document.getElementById('theme-label');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('ishant_theme', theme);
  if (themeIcon && themeLabel) {
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    themeLabel.textContent = theme === 'dark' ? 'White' : 'Black';
  }
}
applyTheme(localStorage.getItem('ishant_theme') || 'light');
themeToggle?.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(cur === 'light' ? 'dark' : 'light');
});

// --- Copy Clone Command ---
const copyBtn = document.getElementById('copy-clone-btn');
const copyToast = document.getElementById('copy-toast');
copyBtn?.addEventListener('click', async () => {
  const cmd = 'git clone https://github.com/parjapatuishant-lgtm/cyberhunter.git';
  try {
    await navigator.clipboard.writeText(cmd);
    if (copyToast) copyToast.textContent = 'Copied!';
  } catch {
    if (copyToast) copyToast.textContent = cmd;
  }
  setTimeout(() => {
    if (copyToast) copyToast.textContent = '';
  }, 2500);
});

// --- Scroll Cue & Scroll Needle Click ---
document.getElementById('scroll-enter-btn')?.addEventListener('click', () => {
  document.getElementById('why-me')?.scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('.scroll-needle-wrap')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// --- Constellation Nodes Click ---
const constellationDetail = document.getElementById('constellation-detail');
document.querySelectorAll('.c-node').forEach((node) => {
  node.addEventListener('click', () => {
    const wasActive = node.classList.contains('active');
    document.querySelectorAll('.c-node').forEach((n) => n.classList.remove('active'));
    node.classList.add('active');
    if (constellationDetail) {
      constellationDetail.textContent = node.dataset.info || '';
    }
    if (wasActive && node.dataset.target) {
      document.querySelector(node.dataset.target)?.scrollIntoView({ behavior: 'smooth' });
      if (node.dataset.view) {
        document.getElementById(`step-${node.dataset.view}`)?.click();
      }
    }
  });
});

// --- Day / Night Split Clicks -> Jump to Studio Station ---
document.querySelectorAll('[data-studio-view]').forEach((el) => {
  el.addEventListener('click', () => {
    const view = el.getAttribute('data-studio-view');
    if (view) {
      document.getElementById(`step-${view}`)?.click();
    }
  });
});

// --- Progressive Bit-by-Bit Hero Photo Reveal ---
function startHeroPhotoReveal() {
  const canvas = document.getElementById('hero-reveal-canvas');
  const badge = document.getElementById('hero-reveal-badge');
  const card = document.getElementById('hero-photo-card');
  const img = document.getElementById('hero-photo-img');
  if (!canvas || !badge || !img) return;

  img.style.opacity = '1';
  img.style.visibility = 'visible';

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.style.display = 'none';
    badge.classList.add('done');
    return;
  }

  const w = (canvas.width = 300);
  const h = (canvas.height = 400);
  const cols = 12;
  const rows = 16;
  const cw = w / cols;
  const ch = h / rows;

  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({ r, c, order: r * cols + (Math.random() * 14 - 7) });
    }
  }
  tiles.sort((a, b) => a.order - b.order);

  canvas.style.display = 'block';
  canvas.style.opacity = '1';
  badge.classList.remove('done');
  badge.textContent = 'LOADING 0%';

  const duration = 2600;
  let startTs = null;
  let rafId = null;

  function finishReveal() {
    ctx.clearRect(0, 0, w, h);
    canvas.style.opacity = '0';
    canvas.style.display = 'none';
    img.style.opacity = '1';
    img.style.visibility = 'visible';
    badge.textContent = 'READY 100%';
    setTimeout(() => badge.classList.add('done'), 550);
  }

  function frame(ts) {
    if (!startTs) startTs = ts;
    const t = Math.min(1, (ts - startTs) / duration);
    const revealedCount = Math.floor(t * tiles.length);

    ctx.clearRect(0, 0, w, h);
    for (let i = revealedCount; i < tiles.length; i++) {
      const tile = tiles[i];
      ctx.fillStyle = '#020617';
      ctx.fillRect(tile.c * cw, tile.r * ch, cw + 0.6, ch + 0.6);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeRect(tile.c * cw, tile.r * ch, cw, ch);
    }

    if (t < 1) {
      const scanY = t * h;
      const grad = ctx.createLinearGradient(0, scanY - 14, 0, scanY + 4);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.45)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 14, w, 18);
      badge.textContent = `LOADING ${Math.round(t * 100)}%`;
      rafId = requestAnimationFrame(frame);
    } else {
      finishReveal();
    }
  }

  function runAnimation() {
    if (rafId) cancelAnimationFrame(rafId);
    startTs = null;
    rafId = requestAnimationFrame(frame);
  }

  if (img.complete && img.naturalWidth > 0) {
    runAnimation();
  } else {
    img.addEventListener('load', runAnimation, { once: true });
    img.addEventListener('error', finishReveal, { once: true });
    setTimeout(runAnimation, 900);
  }

  if (card && !card.dataset.revealBound) {
    card.dataset.revealBound = '1';
    card.addEventListener('click', startHeroPhotoReveal);
  }
}

startHeroPhotoReveal();
