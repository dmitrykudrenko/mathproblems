
(() => {
  const root = document.getElementById('tz-jevons-paradox');
  const en = () => document.documentElement.dataset.lang === 'en';
  const L = (uk, e) => en() ? e : uk;
  const cv = root.querySelector('canvas'), msg = root.querySelector('.tz-msg'), btn = root.querySelector('.tz-btn');
  const sig = () => getComputedStyle(document.documentElement).getPropertyValue('--signal').trim() || '#D9318F';
  let go = false;
  // installing the new engine shows the answer, so it also opens the card's answer; hiding it again puts the old engine back
  const card = root.closest('[data-spoil][id]');
  const solved = () => !card || card.classList.contains('solved');
  const solve = () => { if (!solved()) { const r = card.querySelector('[data-solve]'); if (r) r.click(); } };
  function draw() {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const cw = W / 15, ch = (H - 44) / 6;
    for (let i = 0; i < 90; i++) {
      const g = i < 10 ? 0 : i < 30 ? 1 : 2, on = g === 0 || (go && g === 1), k = [.86, .7, .54][g];
      const w = cw * k, h = ch * .84 * k, x = (i % 15) * cw + (cw - w) / 2, y = Math.floor(i / 15) * ch + ch - h;
      ctx.fillStyle = on ? ['#D9762B', '#2A6FD1'][g] : '#fff'; ctx.strokeStyle = on ? ctx.fillStyle : '#C9CEDC';
      ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * .4); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w, y + h * .4); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#EFEFF2'; ctx.fillRect(0, H - 30, W, 20);
    ctx.fillStyle = go ? sig() : '#3B4256'; ctx.fillRect(0, H - 30, W * (go ? 150 : 100) / 200, 20);
    ctx.fillStyle = '#fff'; ctx.font = '700 13px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.fillText((go ? 150 : 100) + L(' т', ' t'), 8, H - 19.5);
  }
  function text() {
    msg.textContent = go ? L('Двигун бере 5 тонн, і тепер він вигідний ще 20 майстерням: 30 · 5 = 150 тонн.', 'The engine takes 5 tonnes, and now it pays off for 20 more workshops: 30 · 5 = 150 tonnes.')
      : L('Двигун бере 10 тонн і вигідний лише 10 великим фабрикам. 20 середнім майстерням потрібен двигун до 6 тонн, 60 малим до 3.', 'The engine takes 10 tonnes and pays off only for the 10 big mills. 20 middling workshops need one under 6 tonnes, 60 small ones under 3.');
    btn.textContent = go ? L('Повернути старий двигун', 'Bring back the old engine') : L('Поставити новий, на 5 тонн', 'Install the new one, 5 tonnes');
  }
  btn.addEventListener('click', () => { go = !go; if (go) solve(); draw(); text(); });
  if (card) new MutationObserver(() => { if (!solved() && go) { go = false; draw(); text(); } }).observe(card, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('langchange', () => { draw(); text(); });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(draw, 100); });
  draw(); text();
})();
