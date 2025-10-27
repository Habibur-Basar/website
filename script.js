/* script.js
   Fixes:
   - Dark/Light toggle reliably working (sets body.dark, aria-pressed and icon)
   - Hero content made larger; hero CTA displayed inline
   - Visual enhancements & interactions remain
   - Resume preview modal, EmailJS placeholder wiring
*/

/* ========= EmailJS configuration =========
   Replace with your values:
   EMAILJS_USER_ID, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID
*/
const EMAILJS_USER_ID = 'YOUR_EMAILJS_USER_ID';
const EMAILJS_SERVICE_ID = 'YOUR_EMAILJS_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_EMAILJS_TEMPLATE_ID';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize EmailJS if available and configured
  if (window.emailjs && EMAILJS_USER_ID && EMAILJS_USER_ID !== 'YOUR_EMAILJS_USER_ID') {
    try { emailjs.init(EMAILJS_USER_ID); } catch (e) { console.warn('EmailJS init failed', e); }
  }

  /* ---------- Dark/Light toggle (fixed & robust) ---------- */
  const toggle = document.getElementById('toggle-mode');

  function applyDarkMode(on) {
    if (on) {
      document.body.classList.add('dark');
      toggle.setAttribute('aria-pressed', 'true');
      toggle.innerHTML = '<i class="fas fa-sun"></i>';
      localStorage.setItem('hb_dark', 'on');
    } else {
      document.body.classList.remove('dark');
      toggle.setAttribute('aria-pressed', 'false');
      toggle.innerHTML = '<i class="fas fa-moon"></i>';
      localStorage.setItem('hb_dark', 'off');
    }
  }

  // click handler
  if (toggle) {
    toggle.addEventListener('click', () => {
      applyDarkMode(!document.body.classList.contains('dark'));
    });
  }

  // initialize from preference (localStorage -> system -> default light)
  (function initTheme() {
    const saved = localStorage.getItem('hb_dark');
    if (saved === 'on') applyDarkMode(true);
    else if (saved === 'off') applyDarkMode(false);
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) applyDarkMode(true);
    else applyDarkMode(false);
  })();

  /* ---------- Typewriter ---------- */
  const nameText = "Hi, I'm Habibur Basar";
  const typeElem = document.getElementById('typewriter');
  let ti = 0;
  (function type() {
    if (!typeElem) return;
    if (ti < nameText.length) {
      typeElem.textContent += nameText.charAt(ti++);
      setTimeout(type, 36);
    }
  })();

  /* ---------- Scroll progress bar ---------- */
  const prog = document.createElement('div');
  prog.id = 'scrollProgress';
  document.body.appendChild(prog);
  function updateProgress() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = docH <= 0 ? '0%' : ((window.scrollY / docH) * 100) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Shrink header ---------- */
  const topnav = document.getElementById('topnav');
  const SHRINK_OFFSET = 72;
  function checkShrink() {
    topnav.classList.toggle('shrink', window.scrollY > SHRINK_OFFSET);
  }
  window.addEventListener('scroll', checkShrink, { passive: true });
  checkShrink();

  /* ---------- Hero canvas particles ---------- */
  (function heroParticles() {
    const hero = document.querySelector('.hero-section');
    const canvas = document.getElementById('heroCanvas');
    if (!hero || !canvas) return;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = hero.clientWidth;
    let H = canvas.height = hero.clientHeight;
    let particles = [];
    function resize() {
      W = canvas.width = hero.clientWidth;
      H = canvas.height = hero.clientHeight;
      init();
    }
    window.addEventListener('resize', resize);
    function init() {
      particles = [];
      const P = Math.round((W * H) / 48000) + 8;
      for (let i = 0; i < P; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 1 + Math.random() * 3,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          hue: 25 + Math.random() * 50
        });
      }
    }
    init();
    function render() {
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10;
        if (p.y > H + 10) p.y = -10;
        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 90%, 60%, 0.10)`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 90) {
            ctx.strokeStyle = `rgba(255,180,90,${(90 - d) / 300})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(render);
    }
    render();
  })();

  /* ---------- Staggered nav entrance ---------- */
  const navLinksEls = document.querySelectorAll('.topnav nav .nav-links li a');
  navLinksEls.forEach((a, i) => {
    a.style.opacity = '0';
    a.style.transform = 'translateY(8px)';
    a.style.transition = `opacity .42s ${0.08 * i}s ease, transform .42s ${0.08 * i}s cubic-bezier(.2,.9,.2,1)`;
    requestAnimationFrame(() => {
      a.style.opacity = '1';
      a.style.transform = 'translateY(0)';
    });
  });

  /* ---------- Intersection Observer: reveal & skill bars ---------- */
  const ioTargets = document.querySelectorAll('.fade-in, .project-card, .education-card');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.matches('.skills-list') || entry.target.closest('.skills-list')) animateSkillBars();
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  ioTargets.forEach(el => io.observe(el));

  /* ---------- Smooth scroll & nav highlight ---------- */
  function headerOffset() { return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 76; }
  function smoothTo(hash) {
    const el = document.querySelector(hash);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset() - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  }
  navLinksEls.forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        smoothTo(href);
        navLinksEls.forEach(x => x.classList.remove('active'));
        a.classList.add('active');
        document.querySelector('.nav-links')?.classList.remove('show');
      }
    });
  });
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  function highlightNav() {
    const offset = window.scrollY + headerOffset() + 20;
    let cur = sections[0];
    for (const s of sections) { if (s.offsetTop <= offset) cur = s; }
    navLinksEls.forEach(x => x.classList.remove('active'));
    const active = document.querySelector(`.topnav nav .nav-links a[href="#${cur.id}"]`);
    if (active) active.classList.add('active');
  }
  window.addEventListener('scroll', highlightNav, { passive: true });
  highlightNav();

  /* ---------- Skills: build & animate ---------- */
  const skillLevels = { 'Python': 90, 'Java': 82, 'C/C++': 78, 'HTML': 95, 'CSS': 92, 'JavaScript': 88, 'MySQL, MongoDB': 80, 'Git': 85 };
  function buildSkillBars() {
    document.querySelectorAll('.skill').forEach(el => {
      if (el.dataset.built === '1') return;
      const name = el.textContent.trim();
      const level = skillLevels[name] || 65;
      el.innerHTML = `
        <div class="skill-row">
          <div class="skill-name">${name}</div>
          <div class="skill-val">${level}%</div>
        </div>
        <div class="skill-bar"><div class="skill-fill" data-target="${level}" style="width:0%"></div></div>
      `;
      el.dataset.built = '1';
    });
  }
  buildSkillBars();
  function animateSkillBars() {
    document.querySelectorAll('.skill-fill').forEach(fill => {
      const target = parseInt(fill.dataset.target || '60', 10);
      setTimeout(() => fill.style.width = target + '%', Math.random() * 500);
    });
  }

  /* ---------- Project modal & tilt ---------- */
  const projectModal = document.getElementById('projectModal');
  projectModal.innerHTML = `<div class="modal"><div class="modal-header"><strong>Project</strong><button class="modal-close" aria-label="Close">✕</button></div><div class="modal-body"></div></div>`;
  projectModal.querySelector('.modal-close').addEventListener('click', () => projectModal.classList.remove('show'));
  projectModal.addEventListener('click', (e) => { if (e.target === projectModal) projectModal.classList.remove('show'); });

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => {
      const title = card.querySelector('h3')?.textContent || 'Project';
      const desc = card.querySelector('p')?.textContent || '';
      const img = card.querySelector('img')?.src || '';
      const body = projectModal.querySelector('.modal-body');
      body.innerHTML = `<div style="display:flex;gap:12px;align-items:flex-start"><img src="${img}" alt="${title}" style="max-width:220px;border-radius:8px" />
        <div><h3 style="margin-top:0">${title}</h3><p style="color:var(--muted)">${desc}</p><p><a href="#" class="btn" target="_blank" rel="noopener">Open Project</a></p></div></div>`;
      projectModal.classList.add('show');
    });

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const tiltX = (+1) * (dy / r.height) * 6;
      const tiltY = (-1) * (dx / r.width) * 6;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });

  /* ---------- Ripple effect ---------- */
  function initRipples() {
    document.querySelectorAll('.ripple').forEach(btn => {
      if (btn.dataset.ripple) return;
      btn.addEventListener('click', function (e) {
        const rect = btn.getBoundingClientRect();
        const circle = document.createElement('span');
        circle.className = 'ripple-effect';
        const size = Math.max(rect.width, rect.height);
        circle.style.width = circle.style.height = size + 'px';
        circle.style.left = (e.clientX - rect.left - size / 2) + 'px';
        circle.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(circle);
        setTimeout(() => circle.remove(), 650);
      });
      btn.dataset.ripple = '1';
    });
  }
  initRipples();

  /* ---------- Resume preview modal ---------- */
  const resumeModal = document.getElementById('resumeModal');
  const resumeIframe = document.getElementById('resumeIframe');
  const resumePreviewBtn = document.getElementById('resumePreviewBtn');
  const resumePreviewBtnInline = document.getElementById('resumePreviewBtnInline');
  function openResume() {
    resumeIframe.src = 'Resume_Habibur_Basar.pdf';
    resumeModal.classList.add('show');
    resumeModal.setAttribute('aria-hidden','false');
  }
  function closeResume() {
    resumeIframe.src = '';
    resumeModal.classList.remove('show');
    resumeModal.setAttribute('aria-hidden','true');
  }
  resumePreviewBtn?.addEventListener('click', openResume);
  resumePreviewBtnInline?.addEventListener('click', openResume);
  resumeModal.querySelectorAll('.modal-close').forEach(btn => btn.addEventListener('click', closeResume));
  resumeModal.addEventListener('click', (e) => { if (e.target === resumeModal) closeResume(); });

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('nav-toggle');
  const navList = document.getElementById('navLinks');
  if (navToggle && navList) navToggle.addEventListener('click', () => navList.classList.toggle('show'));
  document.addEventListener('click', (e) => {
    if (!window.matchMedia('(max-width:720px)').matches) return;
    if (!navList || !navList.classList.contains('show')) return;
    const inside = e.target.closest('.topnav');
    if (!inside) navList.classList.remove('show');
  });

  /* ---------- Contact form via EmailJS (client-side) ---------- */
  const form = document.getElementById('contactForm');
  const formMsg = document.getElementById('formMessage');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      formMsg.textContent = '';
      const name = form.querySelector('[name="from_name"]').value.trim();
      const email = form.querySelector('[name="reply_to"]').value.trim();
      const message = form.querySelector('[name="message"]').value.trim();
      if (!name || !email || !message) {
        formMsg.textContent = 'Please fill in all fields.';
        formMsg.style.color = 'crimson';
        return;
      }
      if (window.emailjs && EMAILJS_SERVICE_ID !== 'YOUR_EMAILJS_SERVICE_ID' && EMAILJS_TEMPLATE_ID !== 'YOUR_EMAILJS_TEMPLATE_ID') {
        emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
          .then(() => {
            formMsg.textContent = `Thanks ${name}! I'll get back to you soon.`;
            formMsg.style.color = '';
            form.reset();
          }, (err) => {
            console.error('EmailJS error:', err);
            formMsg.textContent = 'Message failed to send. Please try again later.';
            formMsg.style.color = 'crimson';
          });
        return;
      }
      formMsg.textContent = 'Demo: message not sent. Configure EmailJS in script.js to enable sending.';
      formMsg.style.color = '#444';
      form.reset();
    });
  }

  /* small polish */
  document.querySelectorAll('img').forEach(img => { if (!img.getAttribute('alt')) img.setAttribute('alt','image'); });
  setTimeout(() => document.querySelector('.topnav nav .nav-links li a')?.classList.add('active'), 400);
});