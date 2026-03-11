/* ============================================
   ECONOMIC CONSULTORIA — main.js
   Restrained · Premium · Precise
   @dev: Dex
   ============================================ */

'use strict';

// ─── Motion preference ────────────────────────
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── Custom Cursor ───────────────────────────
const cursor = document.getElementById('cursor');
let mx = window.innerWidth / 2;
let my = window.innerHeight / 2;

// Only activate cursor on true pointer devices (not touch/hybrid tablets)
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

if (cursor && hasFinePointer && window.innerWidth > 768) {
  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
  });

  document.addEventListener('mousedown', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(0.6)';
  });
  document.addEventListener('mouseup', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
  });

  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '30px';
      cursor.style.height = '30px';
      cursor.style.opacity = '0.5';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '8px';
      cursor.style.height = '8px';
      cursor.style.opacity = '1';
    });
  });
}

// ─── Navbar ──────────────────────────────────
const navbar = document.getElementById('navbar');
const scrollProgress = document.getElementById('scroll-progress');
const scrollOrb      = document.getElementById('scroll-orb');

// All text elements that should get the parallax zoom-through
const zoomEls = document.querySelectorAll(
  '.section-title, .eyebrow, .hero-title, .hero-sub, .hero-meta, ' +
  '.about-right p, .nova-sub, .ceo-name, .ceo-role, .ceo-spec, ' +
  '.services-intro, .service-card h3, .service-card p, .service-list li, ' +
  '.step-content h3, .step-content p, .diff-item h3, .diff-item p, ' +
  '.help-card span, .help-card p, .cta-title, .cta-sub, ' +
  '.flow-header .section-title, .ceo-item span'
);

// Give each element will-change for GPU compositing
zoomEls.forEach(el => {
  el.style.willChange = 'transform';
  el.style.transition = 'transform 0.15s linear';
});

window.addEventListener('scroll', () => {
  const scrollY  = window.scrollY;
  const docH     = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docH > 0 ? scrollY / docH : 0;
  const viewH    = window.innerHeight;

  // 1 · Navbar
  navbar.classList.toggle('scrolled', scrollY > 50);

  // 2 · Progress bar
  if (scrollProgress) {
    scrollProgress.style.width = (progress * 100).toFixed(2) + '%';
  }

  // 3 · Ambient orb
  if (scrollOrb) {
    scrollOrb.style.top = (15 + progress * 70) + 'vh';
  }

  // 4 · Parallax zoom-through on all text elements
  // As element travels from bottom → center → top of viewport, scale grows
  // scale = 0.82 when entering from bottom, 1.0 at center, ~1.25 as it exits top
  zoomEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    // t: 0 = element at very bottom of screen, 1 = element at very top
    const t = Math.max(0, Math.min(1.4, 1 - (rect.top / viewH)));
    const scale = 0.82 + t * 0.34;  // 0.82 → 1.30
    el.style.transform = `scale(${scale.toFixed(4)})`;
  });

}, { passive: true });


// ─── Hamburger ───────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

hamburger?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  hamburger.classList.toggle('active');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
    document.body.style.overflow = '';
  });
});

// ─── Hero Canvas — Minimal Grid Field ────────
const canvas = document.getElementById('hero-canvas');
if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext('2d');
  let W, H, dots = [];
  let raf;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildDots();
  }

  class Dot {
    constructor() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 0.8 + 0.2;
      this.vx = (Math.random() - 0.5) * 0.18;
      this.vy = (Math.random() - 0.5) * 0.18;
      this.opacity = Math.random() * 0.3 + 0.05;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function buildDots() {
    const count = Math.floor((W * H) / 18000);
    dots = Array.from({ length: Math.min(count, 60) }, () => new Dot());
  }

  function drawLines() {
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140) {
          ctx.globalAlpha = (1 - d / 140) * 0.08;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    drawLines();
    dots.forEach(d => { d.update(); d.draw(); });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  tick();
}

// ─── Hero background slideshow ────────────────
const heroSlides = document.querySelectorAll('.hero-bg-slide');
if (heroSlides.length && !prefersReducedMotion) {
  let heroSlideIdx = 0;
  let heroSlideTimer;

  function nextSlide() {
    heroSlides[heroSlideIdx].classList.remove('active');
    heroSlideIdx = (heroSlideIdx + 1) % heroSlides.length;
    heroSlides[heroSlideIdx].classList.add('active');
  }

  function startSlideshow() {
    heroSlideTimer = setInterval(nextSlide, 5000);
  }

  // Pause when tab is hidden to avoid drift
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(heroSlideTimer);
    else startSlideshow();
  });

  startSlideshow();
}

// ─── Scroll Reveal ───────────────────────────
const revealEls = document.querySelectorAll('.reveal-up');
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const delay = entry.target.dataset.delay || 0;
    setTimeout(() => entry.target.classList.add('in'), +delay);
    revealObs.unobserve(entry.target);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

revealEls.forEach(el => revealObs.observe(el));

// ─── Counters ────────────────────────────────
const counterEls = document.querySelectorAll('.stat-num[data-target]');

function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

function startCounter(el) {
  const target = +el.dataset.target;
  const prefix = el.dataset.prefix || '';
  const dur = 2200;
  const start = performance.now();

  function frame(now) {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = prefix + Math.floor(easeOutQuart(t) * target);
    if (t < 1) requestAnimationFrame(frame);
    else el.textContent = prefix + target;
  }
  requestAnimationFrame(frame);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    startCounter(entry.target);
    counterObs.unobserve(entry.target);
  });
}, { threshold: 0.6 });

counterEls.forEach(el => counterObs.observe(el));

// ─── Smooth anchor scroll ────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  });
});

// ─── Active nav highlight ────────────────────
const sections = document.querySelectorAll('section[id]');
const navAs = document.querySelectorAll('.nav-link[href^="#"]');

const secObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
  });
}, { threshold: 0.35 });

sections.forEach(s => secObs.observe(s));

// ─── Service card subtle hover line ──────────
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.transform = 'translateY(-2px)';
    card.style.transition = 'background 0.3s, transform 0.3s';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ─── Auto-scroll carousels ────────────────────
function makeCarousel(strip, speed = 0.5) {
  if (!strip) return;

  let paused   = false;
  let isDragging = false;
  let startX, startScroll;
  let resumeTimer;

  function pause() {
    paused = true;
    clearTimeout(resumeTimer);
  }

  function resume(delay = 1500) {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { paused = false; }, delay);
  }

  // ── auto-scroll via rAF ──
  function tick() {
    if (!paused) {
      strip.scrollLeft += speed;
      // seamless loop: when we reach the halfway mark (duplicated content),
      // jump back silently. Since we're NOT duplicating content, just reset
      // to 0 when we reach the end so it loops.
      const maxScroll = strip.scrollWidth - strip.clientWidth;
      if (strip.scrollLeft >= maxScroll - 1) {
        strip.scrollLeft = 0;
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ── mouse drag ──
  strip.addEventListener('mousedown', e => {
    isDragging = true;
    strip.classList.add('dragging');
    startX = e.pageX - strip.offsetLeft;
    startScroll = strip.scrollLeft;
    pause();
  });

  document.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    strip.classList.remove('dragging');
    resume();
  });

  strip.addEventListener('mousemove', e => {
    if (!isDragging) return;
    e.preventDefault();
    strip.scrollLeft = startScroll - (e.pageX - strip.offsetLeft - startX) * 1.4;
  });

  // ── touch drag ──
  strip.addEventListener('touchstart', e => {
    startX = e.touches[0].pageX - strip.offsetLeft;
    startScroll = strip.scrollLeft;
    pause();
  }, { passive: true });

  strip.addEventListener('touchend', () => resume(), { passive: true });

  strip.addEventListener('touchmove', e => {
    strip.scrollLeft = startScroll - (e.touches[0].pageX - strip.offsetLeft - startX) * 1.4;
  }, { passive: true });
}

// initialise both strips (nova sede scrolls a bit faster)
const galleryStrip = document.querySelector('.gallery-strip:not(.nova-strip)');
const novaStrip    = document.getElementById('nova-strip');
makeCarousel(galleryStrip, 0.5);
makeCarousel(novaStrip, 0.6);


// ─── Lightbox ─────────────────────────────────
const galleryImages = [
  { src: 'images/office-1.jpg', alt: 'Escritório Economic — Salão principal' },
  { src: 'images/office-2.jpg', alt: 'Escritório Economic — Recepção' },
  { src: 'images/office-3.jpg', alt: 'Escritório Economic — Sala de reunião' },
  { src: 'images/office-4.jpg', alt: 'Escritório Economic — Área de trabalho' },
  { src: 'images/office-5.jpg', alt: 'Escritório Economic — Corredor' },
  { src: 'images/office-6.jpg', alt: 'Escritório Economic — Lounge' },
  { src: 'images/office-7.jpg', alt: 'Escritório Economic — Vista externa' },
];

const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCounter = document.getElementById('lb-counter');
const lbClose = document.getElementById('lb-close');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');
let lbIndex = 0;

function lbShow(index) {
  lbIndex = (index + galleryImages.length) % galleryImages.length;
  lbImg.classList.add('fade');
  setTimeout(() => {
    lbImg.src = galleryImages[lbIndex].src;
    lbImg.alt = galleryImages[lbIndex].alt;
    lbCounter.textContent = `${lbIndex + 1} / ${galleryImages.length}`;
    lbImg.classList.remove('fade');
  }, 200);
}

function lbOpen(index) {
  lbShow(index);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function lbClose_fn() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const idx = parseInt(item.dataset.index || 0, 10);
    lbOpen(idx);
  });
});

lbClose?.addEventListener('click', lbClose_fn);
lbPrev?.addEventListener('click', () => lbShow(lbIndex - 1));
lbNext?.addEventListener('click', () => lbShow(lbIndex + 1));

lightbox?.addEventListener('click', e => {
  if (e.target === lightbox) lbClose_fn();
});



// ─── Nova Sede Lightbox ───────────────────────
const novaImages = Array.from({ length: 13 }, (_, i) => ({
  src: `images/nova/nova-${i + 1}.png`,
  alt: `Nova sede Economic — Projeto ${i + 1}`,
}));

const novaLightbox = document.getElementById('nova-lightbox');
const novaLbImg   = document.getElementById('nova-lb-img');
const novaCounter = document.getElementById('nova-lb-counter');
const novaClose   = document.getElementById('nova-lb-close');
const novaPrev    = document.getElementById('nova-lb-prev');
const novaNext    = document.getElementById('nova-lb-next');
let novaIdx = 0;

function novaShow(index) {
  novaIdx = (index + novaImages.length) % novaImages.length;
  novaLbImg.classList.add('fade');
  setTimeout(() => {
    novaLbImg.src = novaImages[novaIdx].src;
    novaLbImg.alt = novaImages[novaIdx].alt;
    novaCounter.textContent = `${novaIdx + 1} / ${novaImages.length}`;
    novaLbImg.classList.remove('fade');
  }, 200);
}

function novaOpen(index) {
  novaShow(index);
  novaLightbox.classList.add('open');
  novaLightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function novaCloseFn() {
  novaLightbox.classList.remove('open');
  novaLightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelectorAll('.nova-item').forEach(item => {
  item.addEventListener('click', () => {
    novaOpen(parseInt(item.dataset.nova || 0, 10));
  });
});

novaClose?.addEventListener('click', novaCloseFn);
novaPrev?.addEventListener('click', () => novaShow(novaIdx - 1));
novaNext?.addEventListener('click', () => novaShow(novaIdx + 1));
novaLightbox?.addEventListener('click', e => {
  if (e.target === novaLightbox) novaCloseFn();
});

// ─── Unified keyboard handler ─────────────────
document.addEventListener('keydown', e => {
  if (lightbox?.classList.contains('open')) {
    if (e.key === 'Escape') lbClose_fn();
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
  }
  if (novaLightbox?.classList.contains('open')) {
    if (e.key === 'Escape') novaCloseFn();
    if (e.key === 'ArrowLeft') novaShow(novaIdx - 1);
    if (e.key === 'ArrowRight') novaShow(novaIdx + 1);
  }
  if (e.key === 'Escape') {
    const modal = document.getElementById('service-modal');
    if (modal?.classList.contains('is-open')) closeServiceModal();
  }
});

// ─── Articles — render from articles.json ────
function renderArticles(articles) {
  const grid = document.getElementById('articles-grid');
  if (!grid || !articles?.length) return;

  const delays = ['', 'd1', 'd2', 'd3', 'd4', 'd5'];

  grid.innerHTML = articles.slice(0, 6).map((a, i) => {
    const date = new Date(a.date).toLocaleDateString('pt-BR', {
      day: '2-digit', month: 'long', year: 'numeric'
    });
    return `
      <article class="article-card reveal-up ${delays[i] || ''}">
        <a href="${a.url}" target="_blank" rel="noopener" class="article-link">
          <div class="article-meta">
            <span class="article-category">${a.category}</span>
            <span class="article-date">${date}</span>
          </div>
          <h3 class="article-title">${a.title}</h3>
          <p class="article-excerpt">${a.excerpt}</p>
          <div class="article-read">
            <span>${a.readTime} de leitura</span>
            <span class="article-arrow">↗</span>
          </div>
        </a>
      </article>`;
  }).join('');

  // Register new cards with the existing reveal observer
  grid.querySelectorAll('.reveal-up').forEach(el => revealObs.observe(el));

  // Register new links with cursor hover effect
  if (cursor && hasFinePointer) {
    grid.querySelectorAll('a').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.width = '30px';
        cursor.style.height = '30px';
        cursor.style.opacity = '0.5';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.width = '8px';
        cursor.style.height = '8px';
        cursor.style.opacity = '1';
      });
    });
  }
}

async function loadArticles() {
  try {
    const res = await fetch('articles.json');
    if (!res.ok) return;
    const data = await res.json();
    renderArticles(data.articles);
  } catch (_) {
    // articles.json não encontrado — seção permanece vazia silenciosamente
  }
}

loadArticles();

// ─── Services ─────────────────────────────────
let servicesData = [];

function buildServiceHTML(s) {
  const introParagraphs = s.intro.split('\n\n').map(p => `<p>${p.trim()}</p>`).join('');
  const strategiesHTML = s.strategies.map((st, i) =>
    `<div class="sm-strategy-item">
      <span class="sm-strategy-num">${String(i + 1).padStart(2, '0')}</span>
      <span class="sm-strategy-text">${st}</span>
    </div>`
  ).join('');
  const factsHTML = s.didYouKnow.map(f =>
    `<div class="sm-fact-card">
      <div class="sm-fact-title">${f.title}</div>
      <div class="sm-fact-text">${f.text}</div>
    </div>`
  ).join('');
  const todoHTML = s.whatToDo.map(t =>
    `<div class="sm-todo-item">${t}</div>`
  ).join('');
  const whatWeDoHTML = s.whatWeDo.split('\n\n').map(p => `<p>${p.trim()}</p>`).join('');
  const stepsHTML = s.steps.map((st, i) =>
    `<div class="sm-step">
      <div class="sm-step-num">${String(i + 1).padStart(2, '0')}</div>
      <div class="sm-step-content">
        <div class="sm-step-title">${st.title}</div>
        <div class="sm-step-desc">${st.description}</div>
      </div>
    </div>`
  ).join('');
  const waMsg = encodeURIComponent(`Olá! Vim pelo site da Economic Consultoria e gostaria de saber mais sobre ${s.group}.`);

  return `
    <div class="sm-hero">
      <div class="sm-service-num">${s.number}</div>
      <h2 class="sm-service-title">${s.group}</h2>
      <p class="sm-tagline">${s.tagline}</p>
    </div>

    <div class="sm-block">
      <div class="sm-block-title">Sobre</div>
      <div class="sm-intro">${introParagraphs}</div>
    </div>

    <div class="sm-block">
      <div class="sm-block-title">Estratégias e ferramentas</div>
      <div class="sm-strategies">${strategiesHTML}</div>
    </div>

    <div class="sm-block">
      <div class="sm-block-title">Você Sabia?</div>
      <div class="sm-facts">${factsHTML}</div>
    </div>

    <div class="sm-block">
      <div class="sm-block-title">O que sua empresa deve fazer</div>
      <div class="sm-todo-list">${todoHTML}</div>
    </div>

    <div class="sm-block">
      <div class="sm-block-title">O que nós fazemos por você</div>
      <div class="sm-what-we-do">${whatWeDoHTML}</div>
    </div>

    <div class="sm-block">
      <div class="sm-block-title">Etapas de adequação</div>
      <div class="sm-steps">${stepsHTML}</div>
    </div>

    <div class="sm-cta">
      <div class="sm-cta-title">Pronto para avançar?</div>
      <p class="sm-cta-sub">Nossos especialistas em ${s.group} estão disponíveis para uma análise preliminar gratuita.</p>
      <a class="sm-cta-btn" href="https://wa.me/554430242020?text=${waMsg}" target="_blank" rel="noopener">
        Falar no WhatsApp
      </a>
    </div>
  `;
}

function openServiceModal(id) {
  const s = servicesData.find(sv => sv.id === id);
  if (!s) return;

  const modal = document.getElementById('service-modal');
  const content = document.getElementById('sm-content');
  const labelEl = modal.querySelector('.sm-topbar-label');

  content.innerHTML = buildServiceHTML(s);
  if (labelEl) labelEl.textContent = s.group;

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Register cursor hover on new interactive elements if cursor active
  if (cursor && hasFinePointer && window.innerWidth > 768) {
    content.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.width = '30px';
        cursor.style.height = '30px';
        cursor.style.opacity = '0.5';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.width = '8px';
        cursor.style.height = '8px';
        cursor.style.opacity = '1';
      });
    });
  }
}

function closeServiceModal() {
  const modal = document.getElementById('service-modal');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderServicesCompact(services) {
  const container = document.getElementById('services-rows');
  if (!container) return;

  container.innerHTML = services.map(s => `
    <button class="service-row reveal-up" data-id="${s.id}" aria-label="Ver detalhes de ${s.group}">
      <span class="service-row-num">${s.number}</span>
      <span class="service-row-body">
        <span class="service-row-title">${s.group}</span>
        <span class="service-row-summary">${s.summary}</span>
      </span>
      <span class="service-row-arrow">→</span>
    </button>
  `).join('');

  // Bind click events
  container.querySelectorAll('.service-row').forEach(btn => {
    btn.addEventListener('click', () => openServiceModal(btn.dataset.id));
  });

  // Register cursor hover
  if (cursor && hasFinePointer && window.innerWidth > 768) {
    container.querySelectorAll('.service-row').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.width = '30px';
        cursor.style.height = '30px';
        cursor.style.opacity = '0.5';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.width = '8px';
        cursor.style.height = '8px';
        cursor.style.opacity = '1';
      });
    });
  }

  // Trigger IntersectionObserver for .reveal-up if observer exists
  if (typeof revealObs !== 'undefined') {
    container.querySelectorAll('.reveal-up').forEach(el => revealObs.observe(el));
  }
}

async function loadServices() {
  try {
    const res = await fetch('services.json');
    if (!res.ok) return;
    const data = await res.json();
    servicesData = data.services;
    renderServicesCompact(servicesData);
  } catch (_) {
    // services.json não encontrado — seção permanece vazia silenciosamente
  }
}

// Modal close handlers
document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('sm-overlay');
  const closeBtn = document.getElementById('sm-close');
  if (overlay) overlay.addEventListener('click', closeServiceModal);
  if (closeBtn) closeBtn.addEventListener('click', closeServiceModal);
});

loadServices();

// ─── Console ────────────────────────────────
console.log('%c Economic Consultoria ', 'background:#fff;color:#000;font-weight:bold;padding:4px 10px;font-size:12px');
console.log('%c Squad: Orion 👑 · Aria 🎨 · Dex 💻', 'color:#666;font-size:11px');
