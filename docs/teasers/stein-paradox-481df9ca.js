
(() => {
  const root = document.getElementById('tz-stein-paradox');
  const en = () => document.documentElement.dataset.lang === 'en';
  const L = (uk, e) => en() ? e : uk;
  const cv = root.querySelector('canvas'), msg = root.querySelector('.tz-msg'), btn = root.querySelector('.tz-btn');
  const T = [27, 19, 33, 23, 15, 29, 25, 21, 35, 17, 31, 25];
  let x = null, est = null, m = 0, weeks = 0, wins = 0;
  // running weeks compares the two forecasts, so the first run also opens the card's answer; hiding it again resets the log
  const card = root.closest('[data-spoil][id]');
  const solved = () => !card || card.classList.contains('solved');
  const solve = () => { if (!solved()) { const r = card.querySelector('[data-solve]'); if (r) r.click(); } };
  const g = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  const err = a => a.reduce((s, v, i) => s + (v - T[i]) ** 2, 0);
  function draw() {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const l = 8, r = 8, top = 8, rh = (H - top - 18) / 12, X = v => l + Math.max(0, Math.min(50, v)) / 50 * (W - l - r);
    ctx.strokeStyle = '#E7EAF3'; ctx.lineWidth = 1;
    for (let v = 0; v <= 50; v += 10) { ctx.beginPath(); ctx.moveTo(X(v), top); ctx.lineTo(X(v), H - 16); ctx.stroke(); }
    ctx.font = '10px ui-monospace, monospace'; ctx.fillStyle = '#586079'; ctx.textAlign = 'center';
    for (let v = 0; v <= 50; v += 10) ctx.fillText(v + '%', X(v), H - 4);
    for (let i = 0; i < 12; i++) {
      const cy = top + rh * i + rh / 2;
      ctx.fillStyle = '#141A30'; ctx.fillRect(X(T[i]) - 1, cy - rh * .4, 2, rh * .8);
      if (x) {
        ctx.strokeStyle = '#0E8A7B'; ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(X(x[i]), cy); ctx.lineTo(X(est[i]), cy); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = '#5B6FD6'; ctx.beginPath(); ctx.arc(X(x[i]), cy, 3.5, 0, 7); ctx.fill();
        ctx.fillStyle = '#0E8A7B'; ctx.beginPath(); ctx.arc(X(est[i]), cy, 3.5, 0, 7); ctx.fill();
      }
    }
  }
  function text() {
    if (!weeks) { msg.textContent = L('Чорні риски — справжні конверсії 12 менеджерів. Вирішіть, що точніше: синій результат тижня чи бірюзовий, підтягнутий до середнього, а потім проженіть тижні.', 'The black ticks are the 12 reps\' true conversions. Decide which is closer: the blue weekly result or the teal one pulled toward the average, then run some weeks.'); btn.textContent = L('Новий тиждень', 'A new week'); return; }
    msg.textContent = L('Підтягнутий прогноз точніший у ' + wins + ' з ' + weeks + ' тижнів.', 'The pulled forecast was closer in ' + wins + ' of ' + weeks + ' weeks.');
    btn.textContent = L('Ще тиждень', 'Another week');
  }
  btn.addEventListener('click', () => {
    x = T.map(t => t + 6 * g()); m = x.reduce((a, b) => a + b, 0) / 12;
    const S = x.reduce((s, v) => s + (v - m) ** 2, 0), B = Math.min(1, 9 * 36 / S);
    est = x.map(v => m + (1 - B) * (v - m));
    weeks++; if (err(est) < err(x)) wins++;
    solve(); draw(); text();
  });
  if (card) new MutationObserver(() => { if (!solved() && weeks) { x = est = null; weeks = wins = 0; draw(); text(); } }).observe(card, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('langchange', () => { draw(); text(); });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(draw, 100); });
  draw(); text();
})();
