// Impact calculator: what one budget buys with standard methods versus the initiative's work.
const BUDGETS = [100, 500, 1000, 5000, 10000, 50000, 100000];
const money = (n) => '$' + n.toLocaleString('en-US');
const MODES = {
  test: {
    a: { label: 'Standard lab tests', unit: 'tests, results in 1 to 3 days' },
    b: { label: 'Rapid Water Safety Tests', unit: 'tests, results in minutes' },
    calc: (x) => ({ aMin: Math.floor(x / 50), aMax: Math.floor(x / 20), b: Math.floor(x / 0.44) }),
    units: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000],
    noun: (u) => `Each drop is ${u === 1 ? 'one test' : u.toLocaleString('en-US') + ' tests'}.`,
    fmt: (n) => Math.floor(n).toLocaleString('en-US'),
    note: 'Standard coliform tests cost $20 to $50 each. Our rapid test costs an estimated $0.44.',
    why: 'At 44 cents a test, a community can afford to test its water far more often, and catch contamination before people get sick.',
  },
  spill: {
    a: { label: 'Booms and skimmers', unit: 'tons of oil, full recovery cost' },
    b: { label: 'Gel raw materials', unit: 'tons of oil, raw-material cost only' },
    calc: (x) => ({ aMin: x / 12500, aMax: x / 12500, b: x / 44.85 }),
    units: [0.1, 0.2, 0.5, 1, 2, 5, 10, 20],
    noun: (u) => `Each drop is ${u < 1 ? u + ' ton' : u + (u === 1 ? ' ton' : ' tons')} of oil.`,
    fmt: (n) => (n < 1 ? n.toFixed(2) : n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString('en-US')),
    note: 'Not a like-for-like total: mechanical recovery costs about $12,500 per metric ton of oil all-in, while $44.85 per ton is only the raw materials for guar gum gels, before containment booms, labor, and deployment. Source: the hydrogel preprint.',
    why: 'Low-cost, reusable materials could let responders treat more of a spill, and recover the oil instead of leaving it in the sea.',
  },
};

export function initCalc({ reduced }) {
  const $ = (id) => document.getElementById(id);
  const range = $('budget'), out = $('budgetOut');
  const tabs = document.querySelectorAll('.calc-tabs [role=tab]');
  let mode = 'test';

  function drops(host, count, cls, prev) {
    const whole = Math.floor(count + 1e-9), frac = count - whole;
    const n = whole + (frac > 0.02 ? 1 : 0);
    let html = '';
    for (let i = 0; i < n; i++) {
      const f = i === whole ? Math.max(0.25, Math.sqrt(frac)) : 1;
      const delay = reduced || i < prev ? 0 : Math.min(i - prev, 120) * 6;
      html += `<i class="${cls}${i >= prev ? ' new' : ''}" style="--f:${f.toFixed(2)};--dl:${delay}ms"></i>`;
    }
    host.innerHTML = html;
    return n;
  }
  let prevA = 0, prevB = 0;
  function render(fresh) {
    const M = MODES[mode], x = BUDGETS[+range.value];
    out.textContent = money(x); range.setAttribute('aria-valuetext', money(x));
    range.style.setProperty('--p', (+range.value / 6) * 100 + '%');
    const r = M.calc(x);
    const unit = M.units.find((u) => r.b / u <= 220) || M.units[M.units.length - 1];
    $('cLabelA').textContent = M.a.label; $('cUnitA').textContent = M.a.unit;
    $('cLabelB').textContent = M.b.label; $('cUnitB').textContent = M.b.unit;
    $('cNumA').textContent = r.aMin === r.aMax ? M.fmt(r.aMin) : `${M.fmt(r.aMin)}–${M.fmt(r.aMax)}`;
    $('cNumB').textContent = M.fmt(r.b);
    if (fresh) { prevA = 0; prevB = 0; }
    prevA = drops($('cDropsA'), r.aMax / unit, 'd-a', prevA);
    prevB = drops($('cDropsB'), r.b / unit, 'd-b', prevB);
    $('cKey').textContent = M.noun(unit);
    $('cNote').textContent = M.note;
    $('calcWhy').textContent = M.why;
    const times = r.b / Math.max(r.aMax, 1e-9);
    $('calcPanel').dataset.mode = mode;
    $('calcPanel').setAttribute('aria-label', `${money(x)} buys ${$('cNumA').textContent} ${M.a.unit} with ${M.a.label.toLowerCase()}, or ${M.fmt(r.b)} ${M.b.unit} with ${M.b.label}, about ${Math.round(times)} times more.`);
  }
  range.addEventListener('input', () => render(false));
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      mode = t.dataset.mode;
      tabs.forEach((x) => { x.setAttribute('aria-selected', String(x === t)); x.tabIndex = x === t ? 0 : -1; });
      render(true);
    });
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + 1) % tabs.length]; n.focus(); n.click(); }
    });
  });
  tabs[1].tabIndex = -1;
  render(true);
}
