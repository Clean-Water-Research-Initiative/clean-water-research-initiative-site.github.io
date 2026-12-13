// Rapid Water Safety Test demo: pick a sample, then watch drop, photo, AI read, and result.
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const INFO = [
  { name: 'Sample A', src: 'Municipal tap', type: 'Drinking water', tint: '#bfe3ec' },
  { name: 'Sample B', src: 'Lake, shoreline', type: 'Surface water', tint: '#a9cfa4' },
  { name: 'Sample C', src: 'Creek, after rain', type: 'Stormwater runoff', tint: '#c2a873' },
  { name: 'Sample D', src: 'Stormwater pond', type: 'Stormwater', tint: '#8f7b4e' },
];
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
  const screen = document.getElementById('phoneScreen');
  const status = document.getElementById('psStatus');
  const verdict = document.getElementById('scopeVerdict');
  const runBtn = document.getElementById('classify');
  const steps = document.querySelectorAll('#scopePipe li');
  const slides = document.querySelectorAll('.slide');
  const fields = SLIDES.map(() => null);
  let cur = 0, running = false, runId = 0;
  const ox = (FIELD - VIEW) / 2, oy = (FIELD - VIEW) / 2;
  const field = () => (fields[cur] ||= renderField(SLIDES[cur]));

  function draw() {
    ctx.clearRect(0, 0, VIEW, VIEW);
    ctx.drawImage(field(), ox, oy, VIEW, VIEW, 0, 0, VIEW, VIEW);
  }
  function reset(msg) {
    runId++; running = false; runBtn.disabled = false;
    screen.className = 'phone-screen';
    verdict.hidden = true; verdict.className = 'ps-result';
    steps.forEach((s) => s.classList.remove('run', 'done'));
    status.textContent = msg || 'Ready. Press Run the test.';
    const inf = INFO[cur];
    document.getElementById('psName').textContent = inf.name;
    document.getElementById('psSrc').textContent = inf.src;
    document.getElementById('psType').textContent = inf.type;
    screen.style.setProperty('--tint', inf.tint);
    canvas.style.filter = '';
  }
  function choose(i) {
    cur = i;
    slides.forEach((s, k) => s.setAttribute('aria-checked', String(k === i)));
    draw(); reset(`${INFO[i].name} loaded. Press Run the test.`);
  }
  slides.forEach((s, i) => {
    s.addEventListener('click', () => choose(i));
    s.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault(); const n = (i + d + slides.length) % slides.length; slides[n].focus(); choose(n);
    });
  });

  const WARN = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 5 45 42H3Z"/><path d="M24 19v10M24 35.5v.5"/></svg>';
  const OK = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="20"/><path d="m15 24.5 6.5 6.5L34 18"/></svg>';

  runBtn.addEventListener('click', async () => {
    if (running) return;
    reset(); running = true; runBtn.disabled = true;
    const id = runId;
    const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
    const alive = () => id === runId;
    const step = async (k, cls, msg, ms) => {
      if (!alive()) return false;
      steps.forEach((s, j) => { s.classList.toggle('done', j < k); s.classList.toggle('run', j === k); });
      screen.classList.add(cls); status.textContent = msg;
      await wait(ms);
      return alive();
    };
    draw();
    if (!(await step(0, 'is-drop', 'Placing a drop on the slide…', 1100))) return;
    canvas.style.filter = 'blur(10px)';
    if (!(await step(1, 'is-photo', 'Focusing the microscope…', 80))) return;
    canvas.style.filter = 'blur(0px)';
    await wait(900); if (!alive()) return;
    screen.classList.add('is-flash'); status.textContent = 'Photo taken';
    await wait(450);
    if (!(await step(2, 'is-scan', 'AI is reading the image…', 1500))) return;
    steps.forEach((s) => { s.classList.remove('run'); s.classList.add('done'); });
    const cfg = SLIDES[cur];
    const unsafe = cfg.rods + cfg.clusters * 26 > 40;
    verdict.innerHTML = unsafe
      ? `${WARN}<strong>Unsafe</strong><span>Signs of fecal contamination. Do not drink.</span><em>${INFO[cur].name} · ${INFO[cur].src}<br>Result in minutes · about $0.44 · simulated</em>`
      : `${OK}<strong>Safe</strong><span>No signs of contamination.</span><em>${INFO[cur].name} · ${INFO[cur].src}<br>Result in minutes · about $0.44 · simulated</em>`;
    verdict.classList.add(unsafe ? 'unsafe' : 'safe');
    verdict.hidden = false;
    screen.classList.add('is-done');
    status.textContent = unsafe ? 'Result: unsafe to drink' : 'Result: safe to drink';
    running = false; runBtn.disabled = false; runBtn.querySelector('span').textContent = 'Run it again';
  });

  draw();
}
