// Hero: a live water surface. Pointer movement disturbs it; project drops fall in and lead onward.
export function initHero({ reduced }) {
  const hero = document.getElementById('surface');
  const canvas = document.getElementById('heroWater');
  const soundings = hero.querySelector('.soundings');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, waterY = 0, N = 0, SP = 8;
  let h = [], v = [];
  const spray = [], falling = [], bubbles = [];
  let running = false, visible = true, t = 0, last = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    waterY = soundings.offsetTop - 26;
    N = Math.ceil(W / SP) + 2;
    h = new Array(N).fill(0); v = new Array(N).fill(0);
    if (!running) draw();
  }

  function disturb(x, amount, width = 3) {
    const i = Math.round(x / SP);
    for (let k = -width; k <= width; k++) {
      const j = i + k;
      if (j > 0 && j < N - 1) v[j] += amount * (1 - Math.abs(k) / (width + 1));
    }
  }

  function step(dt) {
    const k = 0.022, damp = 0.985, spread = 0.24;
    for (let i = 0; i < N; i++) {
      const ambient = Math.sin(t * 0.0012 + i * 0.22) * 0.35 + Math.sin(t * 0.0007 - i * 0.09) * 0.5;
      v[i] += (-k * (h[i] - ambient)) * dt;
      v[i] *= Math.pow(damp, dt);
      h[i] += v[i] * dt;
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < N - 1; i++) {
        const l = spread * (h[i] - h[i - 1]), r = spread * (h[i] - h[i + 1]);
        v[i - 1] += l * 0.5 * dt; v[i + 1] += r * 0.5 * dt;
      }
    }
    // falling project drops
    for (let i = falling.length - 1; i >= 0; i--) {
      const d = falling[i];
      d.vy += 0.38 * dt; d.y += d.vy * dt; d.stretch = Math.min(1.35, 1 + d.vy * 0.025);
      if (d.y + 20 >= surfaceAt(d.x)) {
        disturb(d.x, 22, 5);
        for (let s = 0; s < 22; s++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
          const sp = 2 + Math.random() * 4.5;
          spray.push({ x: d.x, y: surfaceAt(d.x), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 1.5 + Math.random() * 2.5, life: 1 });
        }
        falling.splice(i, 1);
        d.done && d.done();
      }
    }
    for (let i = spray.length - 1; i >= 0; i--) {
      const p = spray[i];
      p.vy += 0.16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.012 * dt;
      if (p.life <= 0 || (p.vy > 0 && p.y > surfaceAt(p.x))) { spray.splice(i, 1); }
    }
    if (bubbles.length < 26 && Math.random() < 0.06 * dt) {
      bubbles.push({ x: Math.random() * W, y: H + 10, r: 1 + Math.random() * 3, vy: 0.3 + Math.random() * 0.6, ph: Math.random() * 6 });
    }
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y -= b.vy * dt; b.x += Math.sin(t * 0.003 + b.ph) * 0.25;
      if (b.y < surfaceAt(b.x) + 4) { disturb(b.x, -1.2, 1); bubbles.splice(i, 1); }
    }
  }

  function surfaceAt(x) {
    const i = Math.max(0, Math.min(N - 1, Math.round(x / SP)));
    return waterY + h[i];
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // water body
    const g = ctx.createLinearGradient(0, waterY - 20, 0, H);
    g.addColorStop(0, '#4aa6b8');
    g.addColorStop(0.08, '#237d96');
    g.addColorStop(1, '#146a85');
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, waterY + h[0]);
    for (let i = 1; i < N; i++) {
      const x0 = (i - 1) * SP, x1 = i * SP;
      const mx = (x0 + x1) / 2, my = (waterY + h[i - 1] + waterY + h[i]) / 2;
      ctx.quadraticCurveTo(x0, waterY + h[i - 1], mx, my);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();

    // light rays under the surface
    ctx.save();
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (let r = 0; r < 7; r++) {
      const x = ((r * 211 + t * 0.012 * (r % 2 ? 1 : -0.7)) % (W + 300)) - 150;
      const grad = ctx.createLinearGradient(0, waterY, 0, waterY + 260);
      grad.addColorStop(0, 'rgba(190,240,245,0.10)');
      grad.addColorStop(1, 'rgba(190,240,245,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, waterY); ctx.lineTo(x + 40 + r * 4, waterY); ctx.lineTo(x + 130 + r * 8, waterY + 280); ctx.lineTo(x + 70, waterY + 280);
      ctx.fill();
    }
    ctx.restore();

    // surface line
    ctx.beginPath();
    ctx.moveTo(0, waterY + h[0]);
    for (let i = 1; i < N; i++) {
      const x0 = (i - 1) * SP, x1 = i * SP;
      ctx.quadraticCurveTo(x0, waterY + h[i - 1], (x0 + x1) / 2, (waterY + h[i - 1] + waterY + h[i]) / 2);
    }
    ctx.strokeStyle = 'rgba(240,252,252,0.85)'; ctx.lineWidth = 2; ctx.stroke();

    // bubbles
    for (const b of bubbles) {
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(220,245,248,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // spray
    for (const p of spray) {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(95,179,194,${0.85 * p.life})`; ctx.fill();
    }
    // falling drops
    for (const d of falling) drawDrop(d.x, d.y, d.size, d.stretch);
  }

  function drawDrop(x, y, s, stretch = 1) {
    ctx.save();
    ctx.translate(x - s / 2, y); ctx.scale(s / 60, (s / 60) * stretch);
    ctx.beginPath();
    ctx.moveTo(30, 3 - 52);
    ctx.bezierCurveTo(30, 3 - 52, 5, 36 - 52, 5, 52 - 52);
    ctx.arc(30, 0, 25, Math.PI, 0, true);
    ctx.bezierCurveTo(55, 36 - 52, 30, 3 - 52, 30, 3 - 52);
    ctx.fillStyle = 'rgba(95,179,194,0.9)'; ctx.fill();
    ctx.strokeStyle = 'rgba(13,42,56,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }

  function loop(now) {
    if (!visible) { running = false; return; }
    running = true;
    const dt = Math.min(2.5, (now - (last || now)) / 16.67); last = now; t = now;
    step(dt); draw();
    requestAnimationFrame(loop);
  }
  function start() { if (!running && !reduced) { last = 0; requestAnimationFrame(loop); } }

  // pointer stirs the surface
  let lastY = null;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (lastY !== null && Math.abs(y - waterY) < 70) disturb(x, Math.max(-6, Math.min(6, (y - lastY) * 0.5)), 2);
    lastY = y;
  });
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (y > waterY - 40) disturb(x, 14, 4);
  });

  // project drops
  hero.querySelectorAll('.drop').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (reduced) { target.scrollIntoView(); return; }
      const svg = btn.querySelector('svg').getBoundingClientRect();
      const r = hero.getBoundingClientRect();
      btn.classList.add('falling');
      falling.push({
        x: svg.left - r.left + svg.width / 2,
        y: svg.top - r.top + svg.height * 0.65,
        vy: 0, size: svg.width, stretch: 1,
        done: () => {
          setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 420);
          setTimeout(() => btn.classList.remove('falling'), 1800);
        },
      });
      start();
    });
  });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(hero);
  window.addEventListener('resize', resize);
  if (document.fonts) document.fonts.ready.then(resize);
  resize(); start();
}
