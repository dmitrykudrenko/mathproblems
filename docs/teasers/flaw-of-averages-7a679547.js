
(() => {
  const root = document.getElementById('tz-flaw-of-averages');
  const en = () => document.documentElement.dataset.lang === 'en';
  const L = (uk, e) => en() ? e : uk;
  const cv = root.querySelector('canvas'), msg = root.querySelector('.tz-msg'), btn = root.querySelector('.tz-btn');
  let durs = null, runs = 0, on = 0;
  // running projects shows how rarely all five make it, so the first run also opens the card's answer; hiding it again resets the log
  const card = root.closest('[data-spoil][id]');
  const solved = () => !card || card.classList.contains('solved');
  const solve = () => { if (!solved()) { const r = card.querySelector('[data-solve]'); if (r) r.click(); } };
  const dec = x => en() ? x : String(x).replace('.', ',');
  function draw() {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const l = 8, r = 8, top = 22, rh = (H - top - 8) / 5, x = w => l + w / 15 * (W - l - r);
    for (let i = 0; i < 5; i++) {
      const cy = top + rh * i + rh / 2;
      ctx.fillStyle = '#E7EAF3'; ctx.fillRect(x(6), cy - 9, x(14) - x(6), 18);
      if (durs) { ctx.fillStyle = durs[i] <= 10 ? '#157F51' : '#BF3E28'; ctx.globalAlpha = .85; ctx.fillRect(x(0), cy - 6, x(durs[i]) - x(0), 12); ctx.globalAlpha = 1; }
    }
    ctx.setLineDash([5, 4]); ctx.strokeStyle = '#141A30'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x(10), top - 6); ctx.lineTo(x(10), H - 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '600 11px ui-monospace, monospace'; ctx.fillStyle = '#141A30'; ctx.textAlign = 'right'; ctx.fillText(L('план 10', 'plan 10'), x(10) - 4, 12);
    if (durs) {
      const m = Math.max(...durs);
      ctx.strokeStyle = '#DB9500'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x(m), top - 6); ctx.lineTo(x(m), H - 4); ctx.stroke();
      ctx.fillStyle = '#DB9500'; ctx.textAlign = 'left'; ctx.fillText(L('запуск ', 'launch ') + dec(m.toFixed(1)), Math.min(x(m) + 4, W - 70), 12);
    }
  }
  function text() {
    if (!runs) { msg.textContent = L('Сірі смуги — строки п\'яти команд, від 6 до 14 тижнів. Вирішіть, як часто всі встигнуть за 10, а потім запускайте проєкти.', 'The grey bands are five teams\' durations, 6 to 14 weeks. Decide how often all of them finish within 10, then run projects.'); btn.textContent = L('Запустити проєкт', 'Run a project'); return; }
    msg.textContent = L('Вчасно ' + on + ' з ' + runs + '. Запуск чекає на найповільнішу команду.', 'On time: ' + on + ' of ' + runs + '. The launch waits for the slowest team.');
    btn.textContent = L('Ще проєкт', 'Another project');
  }
  btn.addEventListener('click', () => {
    durs = Array.from({ length: 5 }, () => 6 + 8 * Math.random());
    runs++; if (Math.max(...durs) <= 10) on++;
    solve(); draw(); text();
  });
  if (card) new MutationObserver(() => { if (!solved() && runs) { durs = null; runs = on = 0; draw(); text(); } }).observe(card, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('langchange', () => { draw(); text(); });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(draw, 100); });
  draw(); text();
})();
