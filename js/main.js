// The page works without this file; it adds the mobile menu and animations.
document.documentElement.classList.add('js');

const menu = document.querySelector('.menu');
const links = document.getElementById('links');

function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Fade cards in as they scroll into view
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('show'); reveal.unobserve(entry.target); }
    });
  }, { threshold: 0.1 });
  items.forEach((el) => reveal.observe(el));

  // Highlight the section being read in the navigation
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.querySelectorAll('a').forEach((a) => {
        if (a.hash === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach((s) => spy.observe(s));
} else {
  items.forEach((el) => el.classList.add('show'));
}

// Light / dark switch, remembered for next visit
const themeButton = document.getElementById('theme');
const root = document.documentElement;
function labelTheme() { themeButton.textContent = root.dataset.theme === 'light' ? 'Dark' : 'Light'; }
themeButton.hidden = false;
labelTheme();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage blocked */ }
  labelTheme();
  draw();
});

// Project filter
const filters = document.querySelector('.filters');
filters.hidden = false;
filters.addEventListener('click', (e) => {
  const chosen = e.target.closest('button');
  if (!chosen) return;
  filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === chosen)));
  document.querySelectorAll('.project').forEach((card) => {
    card.hidden = chosen.dataset.filter !== 'all' && card.dataset.type !== chosen.dataset.filter;
    card.classList.add('show');
  });
});

// Scroll progress bar
const bar = document.querySelector('.progress');
function progress() {
  const max = root.scrollHeight - window.innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}
window.addEventListener('scroll', progress, { passive: true });
progress();

// Animated network background and typing line
const canvas = document.getElementById('net');
const ctx = canvas.getContext('2d');
const typed = document.getElementById('typed');
const phrases = ['Selenium WebDriver', 'TestNG + Maven', 'Manual Testing', 'Core Java', 'SQL & MySQL'];
const motionButton = document.getElementById('motion');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let points = [], frame = 0, timer = 0, paused = false;
let phrase = 0, length = phrases[0].length, deleting = true;

function resize() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  const count = Math.min(70, Math.floor(canvas.width / 18));
  points = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    dx: (Math.random() - 0.5) * 0.4, dy: (Math.random() - 0.5) * 0.4
  }));
  draw();
}

function draw() {
  const colour = getComputedStyle(root).getPropertyValue('--accent').trim();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ctx.strokeStyle = colour;
  points.forEach((p, i) => {
    ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
    for (let j = i + 1; j < points.length; j++) {
      const q = points[j];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 120) {
        ctx.globalAlpha = (1 - d / 120) * 0.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
  });
}

function animate() {
  points.forEach((p) => {
    p.x += p.dx; p.y += p.dy;
    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
  });
  draw();
  frame = requestAnimationFrame(animate);
}

function type() {
  length += deleting ? -1 : 1;
  typed.textContent = phrases[phrase].slice(0, length);
  let wait = deleting ? 40 : 80;
  if (!deleting && length === phrases[phrase].length) { deleting = true; wait = 1600; }
  else if (deleting && length === 0) { deleting = false; phrase = (phrase + 1) % phrases.length; }
  timer = setTimeout(type, wait);
}

function setMotion() {
  cancelAnimationFrame(frame);
  clearTimeout(timer);
  motionButton.hidden = reduced.matches;
  motionButton.textContent = paused ? 'Play' : 'Pause';
  if (reduced.matches) typed.textContent = phrases[0];
  else if (!paused) { animate(); timer = setTimeout(type, 1200); }
}
motionButton.addEventListener('click', () => { paused = !paused; setMotion(); });
reduced.addEventListener('change', setMotion);
let width = window.innerWidth;
window.addEventListener('resize', () => { if (window.innerWidth !== width) { width = window.innerWidth; resize(); } });
resize();
setMotion();

// Contact form: send without leaving the page
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  // FormSubmit rejects pages opened straight from a folder
  if (location.protocol === 'file:') {
    formStatus.textContent = 'Sending works only from a web server. Please email s.nagraj.in@gmail.com instead.';
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  formStatus.textContent = 'Sending...';
  try {
    const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form)
    });
    const result = await response.json();
    if (!response.ok || String(result.success) !== 'true') throw new Error(result.message);
    form.reset();
    formStatus.textContent = 'Thank you, your message has been sent.';
  } catch (error) {
    formStatus.textContent = 'The message could not be sent. Please email s.nagraj.in@gmail.com instead.';
  } finally {
    button.disabled = false;
  }
});
