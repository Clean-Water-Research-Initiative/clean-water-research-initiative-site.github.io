// MOF lab bench: instrument walkthrough plus a concept beaker showing the selectivity goal.
const INST = {
  compute: { title: 'Step 1: Predict on a computer', body: 'Before touching a beaker, simulations (density functional theory and molecular dynamics) predict which framework grabs TFA most strongly, even with other ions in the water. This saves months of trial and error.' },
  synth: { title: 'Step 2: Make the best candidate', body: 'The framework that ranks best in simulation is synthesized at the bench, so lab time goes only to the most promising material.' },
  adsorb: { title: 'Step 3: Put it in the water', body: 'The framework is mixed into water containing TFA and other ions, the standard batch adsorption test for how much a material can capture.' },
  measure: { title: 'Step 4: Prove it works', body: 'Measuring what is left in the water shows how much TFA was captured, and how little of everything else. The equipment, including a multiparameter colorimeter, is funded by a $4,500 Hach Water Equipment Grant.' },
};

export function initLab({ reduced }) {
  const bench = document.querySelector('.bench');
  const panel = document.getElementById('instPanel');
  const btns = bench.querySelectorAll('.inst-btn');
  btns.forEach((b) => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      const k = b.dataset.inst, d = INST[k];
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      bench.classList.add('focus');
      bench.querySelectorAll('.inst').forEach((g) => g.classList.toggle('hl', g.dataset.inst === k));
      document.getElementById('ipTitle').textContent = d.title;
      document.getElementById('ipBody').textContent = d.body;
      panel.classList.remove('flash'); void panel.offsetWidth; panel.classList.add('flash');
    });
  });

  // concept beaker (optional)
  const canvas = document.getElementById('beakerCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 420, H = 440, dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const box = { l: 74, r: 346, top: 120, bot: 396 };
  const tfaOut = document.getElementById('bTfa'), ionOut = document.getElementById('bIon');
  const addBtn = document.getElementById('addMof');
  let ions = [], mofs = [], visible = false, t = 0, last = 0, stir = null;

  function reset() {
    ions = []; mofs = [];
    for (let i = 0; i < 60; i++) {
      ions.push({
        tfa: i < 14, x: box.l + 16 + Math.random() * (box.r - box.l - 32), y: box.top + 16 + Math.random() * (box.bot - box.top - 32),
        vx: (Math.random() - 0.5), vy: (Math.random() - 0.5), bound: null,
      });
    }
    addBtn.disabled = false;
    count();
  }
  function count() {
    const tfa = ions.filter((i) => i.tfa && i.bound).length, other = ions.filter((i) => !i.tfa && i.bound).length;
    tfaOut.textContent = `${tfa} / 14`; ionOut.textContent = `${other} / 46`;
  }
  addBtn.addEventListener('click', () => {
    addBtn.disabled = true;
    const cols = 3, rows = 3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const tx = box.l + 50 + c * ((box.r - box.l - 100) / (cols - 1)) + (Math.random() - 0.5) * 20;
      const ty = box.top + 50 + r * ((box.bot - box.top - 100) / (rows - 1)) + (Math.random() - 0.5) * 20;
      mofs.push({ x: tx, y: box.top - 60 - Math.random() * 40, tx, ty, sites: [], rot: Math.random() * 6 });
    }
    if (reduced) { mofs.forEach((m) => (m.y = m.ty)); for (let i = 0; i < 900; i++) step(1); draw(); }
  });
  document.getElementById('beakerReset').addEventListener('click', () => { reset(); if (!visible || reduced) draw(); });

  function step(dt) {
    for (const m of mofs) { m.y += (m.ty - m.y) * 0.04 * dt; m.rot += 0.004 * dt; }
    for (const ion of ions) {
      if (ion.bound) {
        const m = ion.bound.m, a = m.rot + ion.bound.slot * (Math.PI * 2 / 4);
        ion.x = m.x + Math.cos(a) * 17; ion.y = m.y + Math.sin(a) * 17;
        continue;
      }
      ion.vx += (Math.random() - 0.5) * 0.28 * dt; ion.vy += (Math.random() - 0.5) * 0.28 * dt;
      if (stir) {
        const dx = ion.x - stir.x, dy = ion.y - stir.y, d = Math.hypot(dx, dy);
        if (d < 90) { ion.vx += stir.dx * 0.05 * (1 - d / 90); ion.vy += stir.dy * 0.05 * (1 - d / 90); }
      }
      ion.vx *= 0.94; ion.vy *= 0.94;
      ion.x += ion.vx * dt; ion.y += ion.vy * dt;
      if (ion.x < box.l + 8 || ion.x > box.r - 8) { ion.vx *= -1; ion.x = Math.max(box.l + 8, Math.min(box.r - 8, ion.x)); }
      if (ion.y < box.top + 8 || ion.y > box.bot - 8) { ion.vy *= -1; ion.y = Math.max(box.top + 8, Math.min(box.bot - 8, ion.y)); }
      for (const m of mofs) {
        if (m.sites.length >= 4 || Math.abs(m.y - m.ty) > 6) continue;
        if (Math.hypot(ion.x - m.x, ion.y - m.y) < 28) {
          const p = ion.tfa ? 0.14 : 0.00025;
          if (Math.random() < p * dt) {
            const used = m.sites.map((s) => s.slot);
            const slot = [0, 1, 2, 3].find((s) => !used.includes(s));
            ion.bound = { m, slot }; m.sites.push({ slot, ion }); count();
            break;
          }
        }
      }
    }
    if (stir) { stir.dx *= 0.8; stir.dy *= 0.8; }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // water with a moving meniscus
    ctx.beginPath();
    ctx.moveTo(box.l, box.top);
    for (let x = box.l; x <= box.r; x += 8) ctx.lineTo(x, box.top + Math.sin(x * 0.04 + t * 0.002) * 2.5);
    ctx.lineTo(box.r, box.bot); ctx.quadraticCurveTo(box.r, box.bot + 14, box.r - 14, box.bot + 14);
    ctx.lineTo(box.l + 14, box.bot + 14); ctx.quadraticCurveTo(box.l, box.bot + 14, box.l, box.bot);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, box.top, 0, box.bot);
    g.addColorStop(0, 'rgba(95,179,194,0.32)'); g.addColorStop(1, 'rgba(47,142,163,0.5)');
    ctx.fillStyle = g; ctx.fill();
    // glass
    ctx.beginPath();
    ctx.moveTo(box.l - 14, 50); ctx.lineTo(box.l, 62); ctx.lineTo(box.l, box.bot);
    ctx.quadraticCurveTo(box.l, box.bot + 14, box.l + 14, box.bot + 14);
    ctx.lineTo(box.r - 14, box.bot + 14); ctx.quadraticCurveTo(box.r, box.bot + 14, box.r, box.bot);
    ctx.lineTo(box.r, 56);
    ctx.strokeStyle = 'rgba(207,233,236,0.75)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = 'rgba(207,233,236,0.55)'; ctx.font = '500 12px "JetBrains Mono", monospace';
    for (let k = 0; k < 4; k++) { const y = box.bot - 20 - k * 64; ctx.fillRect(box.r - 26, y, 14, 1.5); ctx.fillText(`${(k + 1) * 50}`, box.r - 58, y + 4); }
    // frameworks
    for (const m of mofs) {
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot * 0.3);
      ctx.strokeStyle = '#7fd1dc'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; k ? ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11) : ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); }
      ctx.closePath(); ctx.stroke();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 2.2, 0, Math.PI * 2); ctx.fillStyle = '#7fd1dc'; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.moveTo(-5.5, -9.5); ctx.lineTo(5.5, 9.5); ctx.moveTo(5.5, -9.5); ctx.lineTo(-5.5, 9.5); ctx.globalAlpha = 0.4; ctx.stroke();
      ctx.restore();
    }
    // ions
    for (const ion of ions) {
      ctx.beginPath(); ctx.arc(ion.x, ion.y, ion.tfa ? 5.2 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = ion.tfa ? '#f5b841' : '#8fb3bd'; ctx.fill();
      if (ion.tfa) { ctx.strokeStyle = 'rgba(58,38,0,0.5)'; ctx.lineWidth = 1; ctx.stroke(); }
    }
    if (!mofs.length) {
      ctx.fillStyle = 'rgba(238,248,247,0.75)'; ctx.font = '500 13px Figtree, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Drag inside the beaker to stir', W / 2, 30); ctx.textAlign = 'start';
    }
  }

  function loop(now) {
    const dt = Math.min(2.5, (now - (last || now)) / 16.67); last = now; t = now;
    step(dt); draw();
    if (visible) requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting && !reduced;
    if (visible && !was) { last = 0; requestAnimationFrame(loop); }
  }).observe(canvas);

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && e.buttons !== 1) return;
    const r = canvas.getBoundingClientRect(), s = W / r.width;
    const x = (e.clientX - r.left) * s, y = (e.clientY - r.top) * s;
    stir = { x, y, dx: (e.movementX || 0) * s, dy: (e.movementY || 0) * s };
  });
  canvas.style.touchAction = 'pan-y';
  reset(); draw();
}
