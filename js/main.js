import { initHero } from './hero.js?v=20261213i';
import { initCalc } from './calc.js?v=20261213i';
import { initScope } from './scope.js?v=20261213i';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

const safe = (fn) => { try { fn({ reduced }); } catch (err) { console.error(err); } };
[initHero, initCalc, initSlides, initGelShow, initScope, initMenu, initChrome, initPipe, initLedger, initClose, initRipples, initReveal].forEach(safe);

// phone menu
function initMenu() {
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('primaryNav');
  const bar = document.querySelector('.bar');
  if (!btn || !nav) return;
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    bar.classList.toggle('menu-open', open);
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('menu-open')) { set(false); btn.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.bar')) set(false); });
  window.matchMedia('(min-width: 821px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

// top bar + depth gauge
function initChrome() {
  const bar = document.querySelector('.bar');
  const depth = document.querySelector('.depth');
  const hero = document.getElementById('surface');
  const fill = depth.querySelector('.depth-fill');
  function onScroll() {
    const y = window.scrollY;
    bar.classList.toggle('scrolled', y > 10);
    const deep = y > hero.offsetHeight - 70;
    bar.classList.toggle('deep', deep);
    depth.classList.toggle('deep', y > hero.offsetHeight - window.innerHeight / 2);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.setProperty('--fill', `${Math.min(100, (y / max) * 100)}%`);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const links = depth.querySelectorAll('a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.dataset.section;
      links.forEach((a) => { const on = a.dataset.depth === id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('[data-section]').forEach((s) => io.observe(s));
}

// oil spill cleanup: four-step looping animation
function initGelShow({ reduced }) {
  const box = document.getElementById('gelShow');
  if (!box) return;
  const steps = box.querySelectorAll('.gel-steps li');
  let i = 0, timer = 0, visible = false;
  const show = (k) => {
    i = k;
    box.dataset.step = String(k);
    steps.forEach((s, j) => { s.classList.toggle('run', j === k); s.classList.toggle('done', j < k); });
  };
  const tick = () => { show((i + 1) % 4); };
  const play = () => { clearInterval(timer); if (!reduced && visible) timer = setInterval(tick, 2400); };
  steps.forEach((s, k) => {
    s.tabIndex = 0;
    s.addEventListener('click', () => { show(k); play(); });
    s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(k); play(); } });
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) play(); else clearInterval(timer); }, { threshold: 0.3 }).observe(box);
  show(reduced ? 3 : 0);
}

// project slides
function initSlides({ reduced }) {
  const track = document.getElementById('slides');
  const cards = [...track.querySelectorAll('.slide-card')];
  const dots = document.querySelectorAll('.slide-dots button');
  const go = (i) => {
    i = Math.max(0, Math.min(cards.length - 1, i));
    track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
  };
  const current = () => {
    const x = track.scrollLeft;
    let best = 0;
    cards.forEach((c, k) => { if (Math.abs(c.offsetLeft - track.offsetLeft - x) < Math.abs(cards[best].offsetLeft - track.offsetLeft - x)) best = k; });
    return best;
  };
  const sync = () => {
    const i = current();
    dots.forEach((d, k) => d.toggleAttribute('aria-current', k === i));
    document.getElementById('slidePrev').disabled = i === 0;
    document.getElementById('slideNext').disabled = i === cards.length - 1;
  };
  document.getElementById('slidePrev').addEventListener('click', () => go(current() - 1));
  document.getElementById('slideNext').addEventListener('click', () => go(current() + 1));
  dots.forEach((d) => d.addEventListener('click', () => go(+d.dataset.i)));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
  });
  let raf = 0;
  track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  track.tabIndex = 0;
  sync();
}

// bench to tap pipe
function initPipe() {
  const NODES = [
    ['Advance the science', 'Open-access, peer-reviewed studies with full methods and statistics, so anyone can test, reproduce, and build on the results for free.'],
    ['Give engineers validated tools', 'Performance measured against recognized benchmarks such as UNICEF’s Target Product Profile, and materials characterized across real oil viscosities.'],
    ['Lower the cost of protection', 'Screening that returns results in minutes for under a dollar, and oil spill cleanup made from low-cost plant materials.'],
    ['Put numbers behind decisions', 'Cost and efficacy evidence to weigh: $0.44 per test against $20 to $50, and about $44.85 in raw materials per metric ton of oil against $12,500 for mechanical recovery.'],
    ['Clean water where it has been out of reach', 'The point of all of it. Testing that fits in a phone and cleanup made from plants are built for places that cannot afford the standard tools.'],
  ];
  const tabs = document.querySelectorAll('.pipe-nodes button');
  const drop = document.getElementById('pipeDrop');
  const panel = document.getElementById('pipePanel');
  function select(i, focus) {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; t.classList.toggle('passed', k < i); });
    drop.style.left = tabs[i].style.getPropertyValue('--px');
    document.getElementById('ppTitle').textContent = NODES[i][0];
    document.getElementById('ppBody').textContent = NODES[i][1];
    panel.classList.remove('flash'); void panel.offsetWidth; panel.classList.add('flash');
    if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.id = `pipe-tab-${i}`;
    t.setAttribute('aria-controls', 'pipePanel');
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select((i + tabs.length - 1) % tabs.length, true); }
    });
  });
  select(0);
}

// recognition filter
function initLedger() {
  const btns = document.querySelectorAll('.filter button');
  const rows = document.querySelectorAll('.ledger li');
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.f;
    rows.forEach((r) => r.classList.toggle('off', f !== 'all' && !r.dataset.p.split(' ').includes(f)));
  }));
  const copy = document.getElementById('copyMail');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('s.srin2010@gmail.com'); copy.textContent = 'Copied'; copy.classList.add('ok'); }
    catch { copy.textContent = 'Select the address to copy'; }
    setTimeout(() => { copy.textContent = 'Copy'; copy.classList.remove('ok'); }, 2200);
  });
}

// the sea floor: slow marine snow drifting through the light
function initClose({ reduced }) {
  const c = document.getElementById('closeWater');
  const ctx = c.getContext('2d');
  let W, H, parts = [], visible = false;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({ length: Math.round(W / 14) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.8, v: 0.1 + Math.random() * 0.35, ph: Math.random() * 6 }));
    draw(0);
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.75, -H * 0.2, 10, W * 0.75, -H * 0.2, H * 1.2);
    g.addColorStop(0, 'rgba(95,179,194,0.20)'); g.addColorStop(1, 'rgba(95,179,194,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.v; p.x += Math.sin(now * 0.0006 + p.ph) * 0.2;
      if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(181,214,220,0.35)'; ctx.fill();
    }
  }
  function loop(now) { draw(now); if (visible) requestAnimationFrame(loop); }
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting && !reduced; if (visible && !was) requestAnimationFrame(loop); }).observe(c);
  window.addEventListener('resize', resize);
  resize();
}

// clicking open water leaves a ripple
function initRipples({ reduced }) {
  if (reduced) return;
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, input, label, canvas, output, summary, .bench, svg, .chart, .calc')) return;
    if (!e.target.closest('.impact-calc, .research, .impact, .recognition, .close')) return;
    for (const cls of ['ripple', 'ripple r2']) {
      const r = document.createElement('span');
      r.className = cls; r.style.left = e.pageX + 'px'; r.style.top = e.pageY + 'px';
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 1400);
    }
  });
}

// results table bars fill when shown (inside the researcher panel)
(() => {
  const rt = document.getElementById('resultsTable');
  if (!rt) return;
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { rt.classList.add('in'); o.disconnect(); } }).observe(rt);
})();

// gentle reveal of section heads; content stays visible without JS
function initReveal({ reduced }) {
  if (reduced || !('IntersectionObserver' in window)) return;
  const els = document.querySelectorAll('.section-head, .project-head, .results, .credits, .ledger ul, .research-index');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight) { el.setAttribute('data-reveal', ''); el.classList.add('pre'); io.observe(el); }
  });
}
