import './style.css';

const TERMINAL_SAMPLES = {
  scan: `<span class="t-cmd">$ cyberhunter scan example.com --ports 80,443</span>

  &gt;&gt;&gt; ISHANT HUNTER — Authorized Security &amp; Recon Scanner v1.0 &lt;&lt;&lt;

=== DNS &amp; EMAIL RECON: example.com ===
  A    : 93.184.215.14
  DMARC: v=DMARC1; p=reject

=== SSL/TLS AUDIT: example.com:443 ===
  Protocol : <span class="t-ok">TLSv1.3</span> | Cipher: TLS_AES_256_GCM_SHA384 (256 bits)
  Expires  : <span class="t-ok">180 days left</span>

=== PORT SCAN: example.com ===
  <span class="t-ok">[OPEN]</span> 80     HTTP
  <span class="t-ok">[OPEN]</span> 443    HTTPS`,

  ssl: `<span class="t-cmd">$ cyberhunter ssl github.com</span>

  &gt;&gt;&gt; ISHANT HUNTER — Authorized Security &amp; Recon Scanner v1.0 &lt;&lt;&lt;

=== SSL/TLS AUDIT: github.com:443 ===
  Protocol : <span class="t-ok">TLSv1.3</span> | Cipher: TLS_AES_128_GCM_SHA256 (128 bits)
  Subject  : github.com
  Issuer   : Sectigo ECC Domain Validation Secure Server CA
  Expires  : <span class="t-ok">Valid &amp; Trusted</span>`,

  headers: `<span class="t-cmd">$ cyberhunter headers https://github.com</span>

  &gt;&gt;&gt; ISHANT HUNTER — Authorized Security &amp; Recon Scanner v1.0 &lt;&lt;&lt;

=== HTTP SECURITY HEADERS: https://github.com ===
  Status: 200 | Grade: <span class="t-ok">A (82/100)</span>
  Present: Strict-Transport-Security, Content-Security-Policy,
           X-Frame-Options, X-Content-Type-Options, Referrer-Policy
  <span class="t-warn">[MISSING]</span> Permissions-Policy`,
};

const terminalOutput = document.getElementById('terminal-output');
const termTabs = document.querySelectorAll('.term-tab');

function renderTerminal(key) {
  if (!terminalOutput) return;
  terminalOutput.innerHTML = TERMINAL_SAMPLES[key] || TERMINAL_SAMPLES.scan;
}

termTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    termTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    renderTerminal(tab.dataset.cmd);
  });
});

renderTerminal('scan');

// Mobile menu toggle
const menuBtn = document.getElementById('mobile-menu-btn');
const navLinks = document.getElementById('nav-links');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// Copy CyberHunter clone command
const copyBtn = document.getElementById('copy-clone-btn');
const copyToast = document.getElementById('copy-toast');
if (copyBtn && copyToast) {
  copyBtn.addEventListener('click', async () => {
    const cmd = 'git clone https://github.com/parjapatuishant-lgtm/cyberhunter.git';
    try {
      await navigator.clipboard.writeText(cmd);
      copyToast.textContent = 'Copied: ' + cmd;
    } catch {
      copyToast.textContent = cmd;
    }
    setTimeout(() => {
      copyToast.textContent = '';
    }, 3500);
  });
}

// Scroll reveal
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Scroll progress bar
const scrollBar = document.getElementById('scroll-progress');
if (scrollBar) {
  window.addEventListener(
    'scroll',
    () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      scrollBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    },
    { passive: true }
  );
}

// Dark / White Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeLabel = document.getElementById('theme-label');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('ishant_theme', theme);
  if (themeIcon && themeLabel) {
    if (theme === 'light') {
      themeIcon.textContent = '🌙';
      themeLabel.textContent = 'Black';
    } else {
      themeIcon.textContent = '☀️';
      themeLabel.textContent = 'White';
    }
  }
}

const savedTheme = localStorage.getItem('ishant_theme') || 'dark';
applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}
