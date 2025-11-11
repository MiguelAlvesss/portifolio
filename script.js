/* ========== Tema (persistente) ========== */
const body = document.body;
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  if (theme === 'light') {
    body.classList.add('light');
    themeToggle.textContent = '🌞';
  } else {
    body.classList.remove('light');
    themeToggle.textContent = '🌙';
  }
  localStorage.setItem('theme', theme);
}
const saved = localStorage.getItem('theme') || 'dark';
applyTheme(saved);

/* Tema com rotação suave no clique */
themeToggle.addEventListener('click', () => {
  // anima botão
  themeToggle.classList.add('rotate');
  setTimeout(() => themeToggle.classList.remove('rotate'), 500);
  // alterna tema
  applyTheme(body.classList.contains('light') ? 'dark' : 'light');
});

/* ========== Atualiza ano do footer ========== */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ========== Mouse-follow interactive gradient ========== */
const updateMousePos = (x, y) => {
  const xp = (x / window.innerWidth) * 100;
  const yp = (y / window.innerHeight) * 100;
  document.documentElement.style.setProperty('--mouse-x', xp + '%');
  document.documentElement.style.setProperty('--mouse-y', yp + '%');
};

let mouseTimer;
window.addEventListener('mousemove', (e) => {
  if (mouseTimer) cancelAnimationFrame(mouseTimer);
  mouseTimer = requestAnimationFrame(() => updateMousePos(e.clientX, e.clientY));
});
window.addEventListener('touchmove', (e) => {
  const t = e.touches[0];
  if (t) updateMousePos(t.clientX, t.clientY);
});

/* ========== Tilt / parallax for elements with data-tilt ========== */
const tiltElems = document.querySelectorAll('[data-tilt]');
function handleTilt(e){
  const rect = this.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  const cx = rect.width/2;
  const cy = rect.height/2;
  const dx = (mouseX - cx) / cx;
  const dy = (mouseY - cy) / cy;
  const maxRot = 8; // degrees
  const rx = (-dy * maxRot).toFixed(2);
  const ry = (dx * maxRot).toFixed(2);
  this.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
  this.style.boxShadow = `${-ry*2}px ${rx*2}px 30px rgba(0,0,0,0.45)`;
}
function resetTilt(){
  this.style.transform = '';
  this.style.boxShadow = '';
}
tiltElems.forEach(el => {
  el.addEventListener('mousemove', handleTilt);
  el.addEventListener('mouseleave', resetTilt);
});

/* ========== Floating cards slight reactive push (hero) ========== */
const floatCards = document.querySelectorAll('[data-float]');
window.addEventListener('mousemove', (e) => {
  floatCards.forEach((card, i) => {
    const speed = 0.02 + (i * 0.01);
    const rect = card.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width/2)) * speed;
    const dy = (e.clientY - (rect.top + rect.height/2)) * speed;
    card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    card.style.transition = 'transform .12s linear';
    clearTimeout(card._t);
    card._t = setTimeout(()=> {
      card.style.transform = '';
      card.style.transition = '';
    }, 80);
  });
});

/* ========== Scroll reveal via IntersectionObserver ========== */
const reveals = document.querySelectorAll('.reveal');
const obs = new IntersectionObserver((entries) => {
  entries.forEach(ent => {
    if (ent.isIntersecting) {
      ent.target.classList.add('visible');
      obs.unobserve(ent.target);
    }
  });
}, {threshold:0.15});
reveals.forEach(r => obs.observe(r));

/* ========== Smooth anchor scrolling (safe) ========== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (ev) => {
    const href = a.getAttribute('href');
    if (href === '#' || href === '') return;
    const target = document.querySelector(href);
    if (target) {
      ev.preventDefault();
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
      // fecha nav mobile se necessário
      if (window.innerWidth <= 880) {
        const nav = document.querySelector('.nav');
        const burger = document.querySelector('.burger');
        if (nav) nav.style.display = 'none';
        if (burger) burger.setAttribute('aria-expanded', 'false');
      }
    }
  });
});

/* ========== Smooth nav behavior on small screens (burger) ========= */
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');
burger?.addEventListener('click', () => {
  const open = nav.style.display !== 'flex';
  nav.style.display = open ? 'flex' : 'none';
  nav.style.flexDirection = 'column';
  nav.style.gap = '12px';
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
});

/* ========== Subtle floating particles that follow mouse (lightweight) ========== */
(function spawnParticles(){
  const pool = [];
  const max = 18;
  for(let i=0;i<max;i++){
    const el = document.createElement('div');
    el.className = 'p-dot';
    el.style.position = 'fixed';
    el.style.pointerEvents = 'none';
    el.style.width = el.style.height = (6 + Math.random()*10) + 'px';
    el.style.borderRadius = '50%';
    el.style.zIndex = 1;
    el.style.opacity = 0;
    el.style.transition = 'transform .25s linear, opacity .4s linear';
    document.body.appendChild(el);
    pool.push(el);
  }
  let idx = 0;
  window.addEventListener('mousemove', (e) => {
    const el = pool[idx % pool.length];
    idx++;
    el.style.left = (e.clientX + (Math.random()*40-20)) + 'px';
    el.style.top = (e.clientY + (Math.random()*40-20)) + 'px';
    el.style.background = `radial-gradient(circle at 30% 30%, rgba(255,216,77,0.95), rgba(255,110,199,0.6))`;
    el.style.transform = `translate3d(0, -6px, 0) scale(${0.6 + Math.random()*1.2})`;
    el.style.opacity = 1;
    setTimeout(()=> {
      el.style.opacity = 0;
      el.style.transform = 'translate3d(0, 0, 0) scale(0.4)';
    }, 480);
  });
})();

/* ========== Tiny performance improvement: reduce animation when tab inactive ========== */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    document.documentElement.style.setProperty('--mouse-x','50%');
    document.documentElement.style.setProperty('--mouse-y','50%');
  }
});
