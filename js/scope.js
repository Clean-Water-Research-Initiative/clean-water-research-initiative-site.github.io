// DeepScope microscope: slide tray, focus knob, draggable stage, tile-swap augmentation, simulated classify.
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SLIDES = [
  { seed: 11, debris: 26, rods: 0, cocci: 4, clusters: 0, focus: 58, tint: '#e9e4d6' },
  { seed: 23, debris: 80, rods: 5, cocci: 10, clusters: 0, focus: 66, tint: '#e6e0cd' },
  { seed: 37, debris: 110, rods: 70, cocci: 26, clusters: 5, focus: 50, tint: '#e2dac4' },
  { seed: 51, debris: 170, rods: 150, cocci: 40, clusters: 9, focus: 72, tint: '#ddd3b8' },
];
const FIELD = 1100, VIEW = 560;

function renderField(cfg) {
  const c = document.createElement('canvas');
  c.width = c.height = FIELD;
  const x = c.getContext('2d');
  const r = rng(cfg.seed);
  x.fillStyle = cfg.tint; x.fillRect(0, 0, FIELD, FIELD);
  const glow = x.createRadialGradient(FIELD / 2, FIELD / 2, 50, FIELD / 2, FIELD / 2, FIELD * 0.7);
  glow.addColorStop(0, 'rgba(255,253,245,0.55)'); glow.addColorStop(1, 'rgba(180,170,140,0.25)');
  x.fillStyle = glow; x.fillRect(0, 0, FIELD, FIELD);
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = `rgba(90,80,60,${0.03 + r() * 0.05})`;
    x.fillRect(r() * FIELD, r() * FIELD, 1 + r() * 2, 1 + r() * 2);
  }
  // debris: irregular translucent blobs
  for (let i = 0; i < cfg.debris; i++) {
    const cx = r() * FIELD, cy = r() * FIELD, rad = 4 + Math.pow(r(), 2.2) * 34;
    const pts = 9, ph = r() * 6;
    x.beginPath();
    for (let k = 0; k <= pts; k++) {
      const a = (k / pts) * Math.PI * 2;
      const rr = rad * (0.7 + 0.3 * Math.sin(a * 3 + ph) + r() * 0.15);
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.8;
      k ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath();
    x.fillStyle = `rgba(${120 + r() * 40},${105 + r() * 30},${70 + r() * 30},${0.18 + r() * 0.3})`;
    x.fill();
    x.strokeStyle = 'rgba(70,60,40,0.25)'; x.lineWidth = 1; x.stroke();
  }
  const rod = (px, py, a, len) => {
    x.save(); x.translate(px, py); x.rotate(a);
    x.beginPath(); x.roundRect(-len / 2, -3, len, 6, 3);
    x.fillStyle = 'rgba(78,62,96,0.82)'; x.fill();
    x.beginPath(); x.moveTo(-len / 2 + 3, -0.6); x.lineTo(len / 2 - 3, -0.6);
    x.strokeStyle = 'rgba(200,185,220,0.35)'; x.lineWidth = 1; x.stroke();
    x.restore();
  };
  // scattered rods (bacilli)
  for (let i = 0; i < cfg.rods; i++) rod(r() * FIELD, r() * FIELD, r() * Math.PI, 12 + r() * 10);
  // dense clusters
  for (let k = 0; k < cfg.clusters; k++) {
    const cx = 120 + r() * (FIELD - 240), cy = 120 + r() * (FIELD - 240);
    for (let i = 0; i < 26; i++) rod(cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 60, r() * Math.PI, 11 + r() * 8);
  }
  // cocci
  for (let i = 0; i < cfg.cocci; i++) {
    let cx = r() * FIELD, cy = r() * FIELD;
    const chain = 2 + Math.floor(r() * 4), a = r() * Math.PI;
    for (let k = 0; k < chain; k++) {
      x.beginPath(); x.arc(cx, cy, 3.6, 0, Math.PI * 2);
      x.fillStyle = 'rgba(70,58,92,0.78)'; x.fill();
      cx += Math.cos(a) * 7.4; cy += Math.sin(a) * 7.4;
    }
  }
  return c;
}

export function initScope({ reduced }) {
  const canvas = document.getElementById('scopeCanvas');
  const ctx = canvas.getContext('2d');
  const focus = document.getElementById('focus');
  const focusRead = document.getElementById('focusHint');
  const verdict = document.getElementById('scopeVerdict');
  const classifyBtn = document.getElementById('classify');
  const swapBtn = document.getElementById('swap');
  const swapN = document.getElementById('swapN');
  const steps = document.querySelectorAll('#scopePipe li');
  const slides = document.querySelectorAll('.slide');
  const fields = SLIDES.map(() => null);

  let cur = 0, ox = (FIELD - VIEW) / 2, oy = (FIELD - VIEW) / 2;
  let tiles = null, anim = null, variants = 0;
  const snap = document.createElement('canvas'); snap.width = snap.height = VIEW;
  const sctx = snap.getContext('2d');

  const field = () => (fields[cur] ||= renderField(SLIDES[cur]));
  const blurAmount = () => Math.min(9, Math.abs(+focus.value - SLIDES[cur].focus) / 4.5);

  function applyFocus() {
    const b = blurAmount();
    canvas.style.filter = b < 0.4 ? 'none' : `blur(${b.toFixed(2)}px)`;
    focusRead.textContent = b < 0.9 ? 'Sharp' : b < 3 ? 'Almost sharp' : 'Out of focus';
    focus.style.setProperty('--p', focus.value + '%');
  }

  function draw(now = 0) {
    ctx.clearRect(0, 0, VIEW, VIEW);
    if (!tiles) {
      const jx = reduced ? 0 : Math.sin(now * 0.0011) * 0.8, jy = reduced ? 0 : Math.cos(now * 0.0009) * 0.8;
      ctx.drawImage(field(), ox + jx, oy + jy, VIEW, VIEW, 0, 0, VIEW, VIEW);
      return;
    }
    const T = VIEW / 4;
    let p = 1;
    if (anim) { p = Math.min(1, (now - anim.t0) / 650); p = 1 - Math.pow(1 - p, 3); }
    // draw non-moving tiles, then moving ones on top
    const moving = new Map();
    if (anim) for (const [a, b] of anim.pairs) { moving.set(a, b); moving.set(b, a); }
    for (let i = 0; i < 16; i++) {
      if (moving.has(i)) continue;
      const src = tiles[i];
      ctx.drawImage(snap, (src % 4) * T, Math.floor(src / 4) * T, T, T, (i % 4) * T, Math.floor(i / 4) * T, T, T);
    }
    for (const [i, from] of moving) {
      // tile now at slot i came from slot `from`
      const src = tiles[i];
      const fx = (from % 4) * T, fy = Math.floor(from / 4) * T, tx = (i % 4) * T, ty = Math.floor(i / 4) * T;
      ctx.drawImage(snap, (src % 4) * T, Math.floor(src / 4) * T, T, T, fx + (tx - fx) * p, fy + (ty - fy) * p, T, T);
      ctx.strokeStyle = 'rgba(245,184,65,0.95)'; ctx.lineWidth = 3;
      ctx.strokeRect(fx + (tx - fx) * p + 1.5, fy + (ty - fy) * p + 1.5, T - 3, T - 3);
    }
    ctx.strokeStyle = 'rgba(13,42,56,0.35)'; ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath(); ctx.moveTo(k * T, 0); ctx.lineTo(k * T, VIEW); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, k * T); ctx.lineTo(VIEW, k * T); ctx.stroke();
    }
    if (anim && p >= 1) anim = null;
  }

  let visible = false;
  function loop(now) { draw(now); if (visible) requestAnimationFrame(loop); }
  let focused = false, touched = false;
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was) requestAnimationFrame(loop);
    if (visible && !focused) {
      focused = true;
      const from = +focus.value, to = SLIDES[cur].focus - 4, t0 = performance.now(), dur = reduced ? 1 : 1600;
      const ease = (k) => 1 - Math.pow(1 - k, 3);
      (function tick(now) {
        const k = Math.min(1, (now - t0) / dur);
        if (touched) return;
        focus.value = Math.round(from + (to - from) * ease(k)); applyFocus();
        if (k < 1 && !touched) requestAnimationFrame(tick);
      })(t0);
    }
  }, { threshold: 0.35 }).observe(canvas);

  function choose(i) {
    touched = true;
    cur = i; tiles = null; anim = null;
    ox = (FIELD - VIEW) / 2; oy = (FIELD - VIEW) / 2;
    slides.forEach((s, k) => s.setAttribute('aria-checked', String(k === i)));
    verdict.hidden = true;
    steps.forEach((s) => s.classList.remove('run', 'done'));
    applyFocus(); draw();
  }
  slides.forEach((s, i) => {
    s.addEventListener('click', () => choose(i));
    s.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); const n = (i + 1) % slides.length; slides[n].focus(); choose(n); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (i + slides.length - 1) % slides.length; slides[n].focus(); choose(n); }
    });
  });
  focus.addEventListener('input', (e) => { if (e.isTrusted) touched = true; applyFocus(); });

  // drag the stage
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const scale = VIEW / canvas.getBoundingClientRect().width;
    drag = { x: e.clientX, y: e.clientY, ox, oy, scale };
    if (tiles) { tiles = null; anim = null; }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    ox = Math.max(0, Math.min(FIELD - VIEW, drag.ox - (e.clientX - drag.x) * drag.scale));
    oy = Math.max(0, Math.min(FIELD - VIEW, drag.oy - (e.clientY - drag.y) * drag.scale));
    if (!visible) draw();
  });
  const end = () => { drag = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  swapBtn.addEventListener('click', () => {
    if (!tiles) {
      sctx.drawImage(field(), ox, oy, VIEW, VIEW, 0, 0, VIEW, VIEW);
      tiles = [...Array(16).keys()];
    }
    const pairs = [];
    const used = new Set();
    const k = 2 + Math.floor(Math.random() * 3);
    while (pairs.length < k) {
      const a = Math.floor(Math.random() * 16), b = Math.floor(Math.random() * 16);
      if (a === b || used.has(a) || used.has(b)) continue;
      used.add(a); used.add(b); pairs.push([a, b]);
      [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
    }
    anim = { pairs, t0: performance.now() };
    variants += 1; swapN.textContent = variants.toLocaleString();
    if (reduced) { anim = null; draw(); }
  });

  classifyBtn.addEventListener('click', async () => {
    classifyBtn.disabled = true; verdict.hidden = true;
    steps.forEach((s) => s.classList.remove('run', 'done'));
    const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
    for (const s of steps) { s.classList.add('run'); await wait(520); s.classList.remove('run'); s.classList.add('done'); }
    const cfg = SLIDES[cur];
    verdict.hidden = false;
    verdict.className = 'scope-verdict';
    if (blurAmount() >= 3) {
      verdict.textContent = 'Too blurry to read. Adjust the focus.';
    } else if (cfg.rods + cfg.clusters * 26 > 40) {
      verdict.classList.add('unsafe'); verdict.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5 18.5 17h-17Z"/><path d="M10 8v4M10 14.6v.1"/></svg><span>Unsafe to drink (simulated)</span>';
    } else {
      verdict.classList.add('safe'); verdict.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="8"/><path d="m6.5 10.2 2.4 2.4 4.6-5"/></svg><span>Safe to drink (simulated)</span>';
    }
    classifyBtn.disabled = false;
  });

  applyFocus(); draw();

  // race: incubation vs DeepScope
  const go = document.getElementById('raceGo');
  const slow = document.getElementById('raceSlow'), fast = document.getElementById('raceFast');
  const slowR = document.getElementById('raceSlowR'), fastR = document.getElementById('raceFastR');
  if (go) go.addEventListener('click', () => {
    go.disabled = true;
    const dur = reduced ? 1 : 4200, t0 = performance.now();
    const fastShare = (20 / 60) / 48; // 20 minutes of a 48-hour incubation
    function tick(now) {
      const p = Math.min(1, (now - t0) / dur);
      slow.style.width = (p * 100).toFixed(2) + '%';
      const fp = Math.min(1, p / fastShare);
      fast.style.width = `max(8px, ${(Math.min(p, fastShare) * 100).toFixed(2)}%)`;
      fastR.textContent = fp >= 1 ? 'Done · < 20 min' : `${Math.round(fp * 20)} min`;
      slowR.textContent = p >= 1 ? 'Done · 24–72 h' : `hour ${Math.floor(p * 48)}`;
      if (p < 1) requestAnimationFrame(tick); else { go.disabled = false; go.textContent = 'Run again'; }
    }
    requestAnimationFrame(tick);
  });

  // false-negative gauge fill on view
  const fn = document.getElementById('resultsTable');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { fn.classList.add('in'); o.disconnect(); } }, { threshold: 0.4 }).observe(fn);
}
