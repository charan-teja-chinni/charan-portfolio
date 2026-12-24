const root = document.documentElement;
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
const themeButton = document.querySelector('.theme-toggle');

menuButton?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  });
});

const savedTheme = (() => { try { return localStorage.getItem('charan-portfolio-theme'); } catch { return null; } })();
if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
function updateThemeButton() {
  const light = root.dataset.theme === 'light';
  themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  themeButton.querySelector('.theme-icon').textContent = light ? '☾' : '☼';
}
updateThemeButton();
themeButton?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('charan-portfolio-theme', root.dataset.theme); } catch {}
  updateThemeButton();
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealItems.forEach(item => observer.observe(item));
} else revealItems.forEach(item => item.classList.add('visible'));

const sections = [...document.querySelectorAll('main section[id]')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

document.querySelector('#year').textContent = new Date().getFullYear();


// Ambient particle field, scroll progress and gentle pointer lighting.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  let scrollTicking = false;
  const updateScrollEffects = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
    header?.classList.toggle('scrolled', window.scrollY > 24);
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollEffects);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollEffects();

  if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    const aura = document.createElement('div');
    aura.className = 'cursor-aura';
    aura.setAttribute('aria-hidden', 'true');
    document.body.appendChild(aura);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let hue = 190;
    let auraFrame = 0;

    const moveAura = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      aura.style.setProperty('--cursor-x', `${currentX}px`);
      aura.style.setProperty('--cursor-y', `${currentY}px`);
      aura.style.setProperty('--cursor-hue', hue);
      if (Math.abs(targetX - currentX) > 0.35 || Math.abs(targetY - currentY) > 0.35) {
        auraFrame = window.requestAnimationFrame(moveAura);
      } else {
        auraFrame = 0;
      }
    };

    window.addEventListener('pointermove', event => {
      targetX = event.clientX;
      targetY = event.clientY;
      hue = (hue + 13) % 360;
      root.classList.add('cursor-active');
      if (!auraFrame) auraFrame = window.requestAnimationFrame(moveAura);
    }, { passive: true });
    window.addEventListener('pointerleave', () => root.classList.remove('cursor-active'));
    window.addEventListener('pointerenter', () => root.classList.add('cursor-active'));
  }

  if (reduceMotion) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'motion-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  let width = 0, height = 0, particles = [], frame = 0;
  const spacing = window.innerWidth < 700 ? 115 : 145;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(68, Math.max(24, Math.floor((width * height) / 23000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
      radius: Math.random() * 1.4 + .5
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10 || p.x > width + 10) p.vx *= -1;
      if (p.y < -10 || p.y > height + 10) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(119,190,255,.62)';
      ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
        const distance = Math.hypot(dx, dy);
        if (distance < spacing) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(91,163,255,${(1 - distance / spacing) * .13})`;
          ctx.lineWidth = .7;
          ctx.stroke();
        }
      }
    }
    frame = window.requestAnimationFrame(draw);
  };
  resize();
  draw();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) draw();
  });
})();

// Small stagger between elements entering the viewport.
document.querySelectorAll('.skill-grid .reveal, .education-grid .reveal, .contact-grid .reveal').forEach((item, index) => {
  item.style.setProperty('--reveal-delay', `${(index % 4) * 90}ms`);
});


// Smooth multi-colour cursor trail. It only runs on fine-pointer devices.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (reduced || !finePointer) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-trail-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) { canvas.remove(); return; }

  let width = 0, height = 0, dpr = 1, frame = 0;
  let hue = 190;
  const points = [];
  const maxPoints = 52;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addPoint(x, y) {
    points.push({ x, y, life: 1, hue });
    if (points.length > maxPoints) points.shift();
    hue = (hue + 8) % 360;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (let i = points.length - 1; i >= 0; i--) {
      const p = points[i];
      p.life -= 0.012;
      if (p.life <= 0) points.splice(i, 1);
    }

    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const life = Math.min(a.life, b.life);
      if (life <= 0) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineWidth = 4 + life * 13;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = `hsla(${b.hue}, 100%, 68%, ${life * 0.78})`;
      ctx.shadowBlur = 18;
      ctx.shadowColor = `hsla(${b.hue}, 100%, 65%, ${life * 1.2})`;
      ctx.stroke();
    }

    const tip = points[points.length - 1];
    if (tip) {
      const glow = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 48);
      glow.addColorStop(0, `hsla(${tip.hue}, 100%, 72%, .24)`);
      glow.addColorStop(1, `hsla(${tip.hue}, 100%, 60%, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    frame = window.requestAnimationFrame(draw);
  }

  window.addEventListener('pointermove', event => {
    addPoint(event.clientX, event.clientY);
    if (!frame) draw();
  }, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      points.length = 0;
      ctx.clearRect(0, 0, width, height);
    } else if (points.length && !frame) draw();
  });
  resize();
})();
