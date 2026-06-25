// ── EmailJS ───────────────────────────────────────────────────────────────
emailjs.init("ER6VjjztnDtX4qUCR");

// ── Smooth nav scroll ─────────────────────────────────────────────────────
document.querySelectorAll('nav a').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const id = link.getAttribute('href').substring(1);
    scrollToSection(id);
  });
});

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const offset = 80;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
}

// ── Theme toggle ──────────────────────────────────────────────────────────
const themeSwitch = document.getElementById('theme-switch');

(function initTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  if (saved === 'dark') {
    document.body.classList.add('dark');
    themeSwitch.checked = true;
  }
})();

themeSwitch?.addEventListener('change', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// ── Contact form ──────────────────────────────────────────────────────────
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const btn = this.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

    const notification = document.getElementById('notification');

    emailjs.sendForm('service_th3c82o', 'template_0sw6lvi', this)
      .then(() => {
        contactForm.reset();
        if (notification) {
          notification.classList.add('show');
          setTimeout(() => notification.classList.remove('show'), 3000);
        }
        if (btn) { btn.disabled = false; btn.textContent = 'Send Message'; }
      })
      .catch(err => {
        console.error('EmailJS error:', err);
        alert('Failed to send. Please try again.');
        if (btn) { btn.disabled = false; btn.textContent = 'Send Message'; }
      });
  });
}

// ── Footer year ───────────────────────────────────────────────────────────
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ── Typewriter ────────────────────────────────────────────────────────────
const typewriterEl = document.getElementById('typewriter');
const typeText = "More exciting projects are in development. Stay tuned!";
let isTyping = false;

function typeWriter(text, el, speed = 45) {
  let i = 0;
  el.textContent = '';
  isTyping = true;
  (function type() {
    if (i < text.length) {
      el.textContent += text.charAt(i++);
      setTimeout(type, speed);
    } else {
      isTyping = false;
    }
  })();
}

const projectsSection = document.getElementById('projects');
if (typewriterEl && projectsSection) {
  new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !isTyping) {
        typeWriter(typeText, typewriterEl);
      } else if (!entry.isIntersecting && !isTyping) {
        typewriterEl.textContent = '';
      }
    });
  }, { threshold: 0.1 }).observe(projectsSection);
}

// ── Network particle canvas ───────────────────────────────────────────────
const canvas = document.getElementById('networkCanvas');
const ctx = canvas?.getContext('2d');
let W, H, particles = [];

function resizeCanvas() {
  if (!canvas) return;
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

if (canvas) {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const COUNT = Math.min(28, Math.floor(window.innerWidth / 45));
  const MAX_D = 160;

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 1.2;
      this.vy = (Math.random() - 0.5) * 1.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw(r, g, b) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    const t = (Date.now() % 10000) / 10000;
    const dark = document.body.classList.contains('dark');

    // teal palette oscillation
    let r, g, b;
    if (dark) {
      // teal #2DD4BF → cyan-ish #67E8F9
      r = Math.round(45  + (103 - 45)  * t);
      g = Math.round(212 + (232 - 212) * t);
      b = Math.round(191 + (249 - 191) * t);
    } else {
      // teal #0EA5A0 → muted blue #94A3B8
      r = Math.round(14  + (148 - 14)  * t);
      g = Math.round(165 + (163 - 165) * t);
      b = Math.round(160 + (184 - 160) * t);
    }

    particles.forEach(p => { p.update(); p.draw(r, g, b); });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_D) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${r},${g},${b},${(1 - d / MAX_D) * 0.6})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
}