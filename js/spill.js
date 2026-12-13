// Oil spill simulation: hydrogels absorb oil at the measured mean uptake for each hydrogel/oil pairing.
export const DATA = {
  guar:    { name: 'Guar gum', color: '#f5b841', water: 0.07917, mineral: [0.6062, 0.0409], soybean: [0.7368, 0.0514], castor: [2.8782, 0.2389] },
  pectin:  { name: 'Pectin',   color: '#5fb3c2', water: 0.02684, mineral: [0.4352, 0.0210], soybean: [0.5117, 0.0326], castor: [1.7839, 0.1433] },
  agarose: { name: 'Agarose',  color: '#cfe9ec', water: 0.06100, mineral: [0.2291, 0.0248], soybean: [0.4019, 0.0348], castor: [1.3852, 0.0790] },
};
const OILS = {
  castor:  { name: 'Castor', cp: 650, rgb: [34, 22, 10] },
  soybean: { name: 'Soybean', cp: 50, rgb: [86, 60, 16] },
  mineral: { name: 'Mineral', cp: 35, rgb: [112, 96, 66] },
};
const CELL = 4;

export function initSpill({ reduced }) {
  const canvas = document.getElementById('spillCanvas');
  const ctx = canvas.getContext('2d');
  const hint = document.getElementById('spillHint');
  const out = {
    uptake: document.getElementById('srUptake'), water: document.getElementById('srWater'),
    beads: document.getElementById('srBeads'), rec: document.getElementById('srRecovered'),
  };
  const oilCanvas = document.createElement('canvas');
  const octx = oilCanvas.getContext('2d');
  const film = document.createElement('canvas');
  const fctx = film.getContext('2d');
  let W = 0, H = 0, dpr = 1, GX = 0, GY = 0, oil = null, total0 = 1, recovered = 0;
  let gel = 'guar', oilType = 'castor';
  let beads = [], rings = [], visible = false, t = 0, last = 0;
  let slick = { cx: 0, cy: 0, R: 0 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    film.width = canvas.width; film.height = canvas.height;
    reset();
  }

  function reset() {
    GX = Math.ceil(W / CELL); GY = Math.ceil(H / CELL);
    oil = new Float32Array(GX * GY);
    oilCanvas.width = GX; oilCanvas.height = GY;
    slick = { cx: W * 0.52, cy: H * 0.5, R: Math.min(W, H) * 0.34 };
    const a1 = Math.random() * 6, a2 = Math.random() * 6;
    total0 = 0;
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const x = i * CELL - slick.cx, y = (j * CELL - slick.cy) * 1.35;
      const ang = Math.atan2(y, x), d = Math.hypot(x, y);
      const R = slick.R * (1 + 0.22 * Math.sin(3 * ang + a1) + 0.12 * Math.sin(5 * ang + a2));
      const v = d < R ? Math.min(1, (R - d) / (R * 0.07)) : 0;
      oil[j * GX + i] = v; total0 += v;
    }
    beads = []; rings = []; recovered = 0;
    readouts();
    if (!visible) draw();
  }

  const uptake = () => DATA[gel][oilType][0];
  const capacity = () => (uptake() / 2.88) * 0.045 * total0;

  function readouts() {
    out.uptake.textContent = uptake().toFixed(2) + '×';
    out.beads.textContent = beads.length;
    let left = 0; for (let k = 0; k < oil.length; k++) left += oil[k];
    const pct = Math.max(0, Math.min(100, (1 - left / total0) * 100));
    out.rec.textContent = (pct > 99.5 ? 100 : pct.toFixed(pct < 10 ? 1 : 0)) + '%';
  }

  function addBead(x, y, vx = 0, vy = 0) {
    if (beads.length >= 400) return;
    beads.push({ x, y, vx: vx + (Math.random() - 0.5) * 0.2, vy: vy + (Math.random() - 0.5) * 0.2, held: 0, cap: capacity(), squish: 0, born: t });
    rings.push({ x, y, r: 4, a: 0.9 });
    hint.classList.add('gone');
    readouts();
  }

  function step(dt) {
    const rate = 0.12 * dt * (0.6 + uptake() / 2.88);
    for (const b of beads) {
      // gentle current plus pull toward the slick centre
      const dx = slick.cx - b.x, dy = slick.cy - b.y, d = Math.hypot(dx, dy) || 1;
      const pull = b.held < b.cap ? 0.006 : -0.002;
      b.vx += (dx / d) * pull * dt + Math.sin(t * 0.001 + b.born) * 0.006;
      b.vy += (dy / d) * pull * dt + Math.cos(t * 0.0013 + b.born) * 0.006;
      b.vx *= 0.985; b.vy *= 0.985;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 10 || b.x > W - 10) b.vx *= -1;
      if (b.y < 10 || b.y > H - 10) b.vy *= -1;
      b.x = Math.max(10, Math.min(W - 10, b.x)); b.y = Math.max(10, Math.min(H - 10, b.y));
      if (b.squish > 0) b.squish = Math.max(0, b.squish - 0.03 * dt);
      if (b.held >= b.cap) continue;
      const ci = Math.floor(b.x / CELL), cj = Math.floor(b.y / CELL);
      for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) {
        if (i < 0 || j < 0 || i >= GX || j >= GY) continue;
        const k = j * GX + i;
        if (oil[k] <= 0) continue;
        const take = Math.min(oil[k], rate * 0.06, b.cap - b.held);
        oil[k] -= take; b.held += take;
        if (b.held >= b.cap) break;
      }
    }
    // beads repel slightly so they spread through the slick
    for (let i = 0; i < beads.length; i++) for (let j = i + 1; j < beads.length; j++) {
      const a = beads[i], c = beads[j], dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
      if (d2 < 400 && d2 > 0.01) { const d = Math.sqrt(d2), f = (20 - d) * 0.01; a.vx -= dx / d * f; a.vy -= dy / d * f; c.vx += dx / d * f; c.vy += dy / d * f; }
    }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.r += 1.4 * dt; r.a -= 0.025 * dt; if (r.a <= 0) rings.splice(i, 1); }
  }

  function draw() {
    // water
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#11607a'); g.addColorStop(1, '#0a3e56');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(160,220,230,0.09)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 18; k++) {
      ctx.beginPath();
      const y0 = (k / 18) * (H + 40) - 20;
      for (let x = 0; x <= W; x += 24) {
        const y = y0 + Math.sin(x * 0.018 + t * 0.0012 + k) * 5 + Math.sin(x * 0.007 - t * 0.0006 + k * 2) * 7;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // oil film: thickness grid -> crisp glossy layer with an iridescent rim
    const img = octx.createImageData(GX, GY);
    const [r, gg, b] = OILS[oilType].rgb;
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const k = j * GX + i, v = oil[k];
      if (v <= 0.01) continue;
      const p = k * 4;
      // thin film near the edge shows interference colour
      const rim = v < 0.4 ? 1 - v / 0.4 : 0;
      const hue = (i * 9 + j * 5 + t * 0.04) * 0.0174;
      const ir = 150 + 100 * Math.sin(hue), ig = 150 + 100 * Math.sin(hue + 2.1), ib = 160 + 90 * Math.sin(hue + 4.2);
      img.data[p] = r + (ir - r) * rim * 0.45;
      img.data[p + 1] = gg + (ig - gg) * rim * 0.45;
      img.data[p + 2] = b + (ib - b) * rim * 0.45;
      img.data[p + 3] = 255 * Math.min(1, v * 2.2);
    }
    octx.putImageData(img, 0, 0);
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, film.width, film.height);
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.imageSmoothingEnabled = true;
    fctx.globalCompositeOperation = 'source-over';
    fctx.filter = `blur(${(1.4 * dpr).toFixed(1)}px)`;
    fctx.drawImage(oilCanvas, 0, 0, GX * CELL, GY * CELL);
    fctx.filter = 'none';
    // gloss: soft specular streaks that only land on the oil
    fctx.globalCompositeOperation = 'source-atop';
    const gl = fctx.createLinearGradient(slick.cx - slick.R, slick.cy - slick.R, slick.cx + slick.R, slick.cy + slick.R);
    const sh = (Math.sin(t * 0.0006) + 1) * 0.1;
    gl.addColorStop(0, 'rgba(255,255,255,0)');
    gl.addColorStop(0.3 + sh, 'rgba(255,255,255,0.22)');
    gl.addColorStop(0.42 + sh, 'rgba(255,255,255,0)');
    gl.addColorStop(0.7, 'rgba(255,255,255,0.05)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    fctx.fillStyle = gl; fctx.fillRect(0, 0, W, H);
    fctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 10 * dpr; ctx.shadowOffsetY = 3 * dpr;
    ctx.drawImage(film, 0, 0);
    ctx.restore();
    // rings
    for (const rg of rings) { ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.strokeStyle = `rgba(220,245,248,${rg.a})`; ctx.lineWidth = 1.5; ctx.stroke(); }
    // hydrogels
    for (const bd of beads) {
      const fill = Math.min(1, bd.held / bd.cap);
      const rad = 8.5 * (1 + fill * 0.25) * (1 - bd.squish * 0.45);
      const grd = ctx.createRadialGradient(bd.x - 3, bd.y - 3, 1, bd.x, bd.y, rad);
      const mix = (a, c) => Math.round(a + (c - a) * fill);
      grd.addColorStop(0, `rgba(${mix(245, r + 60)},${mix(252, gg + 50)},${mix(250, b + 30)},0.98)`);
      grd.addColorStop(1, `rgba(${mix(170, r)},${mix(215, gg)},${mix(220, b)},0.92)`);
      ctx.beginPath(); ctx.ellipse(bd.x, bd.y, rad * (1 + bd.squish * 0.5), rad, 0, 0, Math.PI * 2);
      ctx.fillStyle = grd; ctx.fill();
      ctx.lineWidth = fill >= 1 ? 2 : 1.2;
      ctx.strokeStyle = fill >= 1 ? 'rgba(245,184,65,0.95)' : 'rgba(255,255,255,0.7)';
      ctx.stroke();
    }
  }

  let frame = 0;
  function loop(now) {
    const dt = Math.min(2.5, (now - (last || now)) / 16.67); last = now; t = now;
    step(dt); draw();
    if (++frame % 10 === 0) readouts();
    if (visible) requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was) { last = 0; requestAnimationFrame(loop); }
  }).observe(canvas);

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    addBead(e.clientX - r.left, e.clientY - r.top);
    if (reduced) { for (let i = 0; i < 400; i++) step(1); draw(); readouts(); }
  });
  document.getElementById('deployRing').addEventListener('click', () => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x = slick.cx + Math.cos(a) * slick.R * 1.25, y = slick.cy + Math.sin(a) * slick.R * 0.95;
      addBead(Math.max(12, Math.min(W - 12, x)), Math.max(12, Math.min(H - 12, y)), -Math.cos(a) * 0.9, -Math.sin(a) * 0.7);
    }
    if (reduced) { for (let i = 0; i < 400; i++) step(1); draw(); readouts(); }
  });
  document.getElementById('compress').addEventListener('click', () => {
    let n = 0;
    for (const b of beads) if (b.held > 0) { recovered += b.held; b.held = 0; b.squish = 1; n++; }
    hint.textContent = n ? `Squeezed ${n} hydrogel${n > 1 ? 's' : ''}: oil recovered, ready to reuse` : 'Deploy hydrogels first, then squeeze them';
    hint.classList.remove('gone');
    clearTimeout(hint._t); hint._t = setTimeout(() => hint.classList.add('gone'), 2600);
    if (!visible) draw();
  });
  document.getElementById('spillReset').addEventListener('click', () => { reset(); hint.textContent = 'Click the water to drop a hydrogel into the slick'; hint.classList.remove('gone'); });

  const onChange = () => {
    gel = document.querySelector('input[name=gel]:checked').value;
    oilType = document.querySelector('input[name=oil]:checked').value;
    reset();
    document.dispatchEvent(new CustomEvent('gelpair', { detail: { gel, oil: oilType } }));
  };
  document.querySelectorAll('input[name=gel], input[name=oil]').forEach((el) => el.addEventListener('change', onChange));

  window.addEventListener('resize', () => { if (Math.abs(canvas.clientWidth - W) > 2) resize(); });
  resize();
  initChart();
}

function initChart() {
  const host = document.getElementById('gelChart');
  const gels = ['guar', 'pectin', 'agarose'], oils = ['castor', 'soybean', 'mineral'];
  const Wd = 520, Hd = 270, pl = 34, pb = 40, pt = 14;
  const max = 3.2, y = (v) => pt + (Hd - pt - pb) * (1 - v / max);
  const gw = (Wd - pl) / 3, bw = 30;
  let svg = `<div class="chart-legend">${gels.map((g) => `<span><i style="background:${DATA[g].color}"></i>${DATA[g].name}</span>`).join('')}</div>`;
  svg += `<svg viewBox="0 0 ${Wd} ${Hd}" role="img" aria-label="Bar chart of mean oil absorption: guar gum 2.88, pectin 1.78, agarose 1.39 g/g in castor oil; guar 0.74, pectin 0.51, agarose 0.40 in soybean oil; guar 0.61, pectin 0.44, agarose 0.23 in mineral oil.">`;
  for (const v of [0, 1, 2, 3]) svg += `<line class="axis" x1="${pl}" x2="${Wd}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  oils.forEach((o, oi) => {
    const gx = pl + oi * gw + (gw - bw * 3 - 8) / 2;
    gels.forEach((g, gi) => {
      const [m, se] = DATA[g][o];
      const x = gx + gi * (bw + 4);
      svg += `<g class="bar" data-gel="${g}" data-oil="${o}" tabindex="0" role="button" aria-label="${DATA[g].name} in ${OILS[o].name.toLowerCase()} oil: ${m.toFixed(2)} grams per gram">`;
      svg += `<rect x="${x}" y="${y(m)}" width="${bw}" height="${y(0) - y(m)}" rx="3" fill="${DATA[g].color}"/>`;
      svg += `<line x1="${x + bw / 2}" x2="${x + bw / 2}" y1="${y(m + se)}" y2="${y(Math.max(0, m - se))}" stroke="#eef8f7" stroke-width="1.4"/>`;
      svg += `<line x1="${x + bw / 2 - 5}" x2="${x + bw / 2 + 5}" y1="${y(m + se)}" y2="${y(m + se)}" stroke="#eef8f7" stroke-width="1.4"/>`;
      svg += `<text class="chart-tip" x="${x + bw / 2}" y="${y(m + se) - 7}" text-anchor="middle">${m.toFixed(2)}</text>`;
      svg += `</g>`;
    });
    svg += `<text x="${pl + oi * gw + gw / 2}" y="${Hd - 18}" text-anchor="middle" style="font-weight:600;fill:#eef8f7">${OILS[o].name}</text>`;
    svg += `<text x="${pl + oi * gw + gw / 2}" y="${Hd - 3}" text-anchor="middle">${OILS[o].cp} cP</text>`;
  });
  svg += `</svg>`;
  host.innerHTML = svg;
  const bars = host.querySelectorAll('.bar');
  function mark(gel, oil) { bars.forEach((b) => b.classList.toggle('dim', !(b.dataset.gel === gel && b.dataset.oil === oil))); }
  function pick(b) {
    document.querySelector(`input[name=gel][value=${b.dataset.gel}]`).checked = true;
    const o = document.querySelector(`input[name=oil][value=${b.dataset.oil}]`); o.checked = true;
    o.dispatchEvent(new Event('change'));
  }
  bars.forEach((b) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(b); } });
    b.addEventListener('mouseenter', () => mark(b.dataset.gel, b.dataset.oil));
    b.addEventListener('mouseleave', () => { const g = document.querySelector('input[name=gel]:checked').value, o = document.querySelector('input[name=oil]:checked').value; mark(g, o); });
  });
  document.addEventListener('gelpair', (e) => mark(e.detail.gel, e.detail.oil));
  mark('guar', 'castor');
}
