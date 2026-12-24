
(() => {
  const root = document.getElementById('tz-small-world'), N = 1000;
  const L = (uk, e) => document.documentElement.dataset.lang === 'en' ? e : uk;
  const cv = root.querySelector('canvas'), msg = root.querySelector('.tz-msg'), btn = root.querySelector('.tz-btn');
  const sig = () => getComputedStyle(document.documentElement).getPropertyValue('--signal').trim() || '#D9318F';
  const rnd = () => Math.floor(Math.random() * N);
  let go = false, ties = [], way = [], from = 60, to = 560;
  // sending the two to the fair shows the answer, so it also opens the card's answer; hiding it again undoes the fair
  const card = root.closest('[data-spoil][id]');
  const solved = () => !card || card.classList.contains('solved');
  const solve = () => { if (!solved()) { const r = card.querySelector('[data-solve]'); if (r) r.click(); } };
  function build() {
    const g = Array.from({ length: N }, () => []);
    for (let i = 0; i < N; i++) for (let j = 1; j <= 5; j++) { g[i].push((i + j) % N); g[(i + j) % N].push(i); }
    ties = [];
    if (go) for (let k = 0; k < 2; k++) { const u = rnd(); for (let t = 0; t < 10; t++) { const v = rnd(); ties.push([u, v]); g[u].push(v); g[v].push(u); } }
    const p = new Array(N).fill(-1), q = [from]; p[from] = from;
    for (const u of q) for (const v of g[u]) if (p[v] < 0) { p[v] = u; q.push(v); }
    way = [to]; while (way[0] !== from) way.unshift(p[way[0]]);
  }
  function draw() {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const r = Math.min(W, H) / 2 - 14, at = i => { const a = i / N * 2 * Math.PI - Math.PI / 2; return [W / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a)]; };
    c.fillStyle = '#E8F1F8'; c.strokeStyle = '#AEB9CC'; c.lineWidth = 5; c.beginPath(); c.arc(W / 2, H / 2, r, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(122,63,194,.4)'; c.lineWidth = 1.2; ties.forEach(([a, b]) => { c.beginPath(); c.moveTo(...at(a)); c.lineTo(...at(b)); c.stroke(); });
    c.strokeStyle = '#DB7A00'; c.lineWidth = 3.5; c.beginPath(); way.forEach((i, k) => k ? c.lineTo(...at(i)) : c.moveTo(...at(i))); c.stroke();
    c.fillStyle = '#7A3FC2'; new Set(ties.map(t => t[0])).forEach(u => { c.beginPath(); c.arc(...at(u), 5, 0, 7); c.fill(); });
    c.fillStyle = '#111'; [from, to].forEach(i => { c.beginPath(); c.arc(...at(i), 5, 0, 7); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,.82)'; c.beginPath(); c.arc(W / 2, H / 2, 34, 0, 7); c.fill();
    c.fillStyle = go ? sig() : '#111'; c.font = '800 28px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(way.length - 1, W / 2, H / 2 + 1);
  }
  function text() {
    const k = way.length - 1;
    msg.textContent = go ? L('Двоє мають по 10 далеких знайомих. Цьому листові досить кроків: ' + k + '. Натисніть ще раз, і зв\'язки будуть інші.', 'Two people have 10 distant acquaintances each. Steps this letter needs: ' + k + '. Click again for different ties.')
      : L('Лист між двома чорними точками йде берегом від сусіда до сусіда. Кроків: ' + k + '.', 'A letter between the two black dots goes along the shore, neighbour to neighbour. Steps: ' + k + '.');
    btn.textContent = go ? L('Інші далекі знайомі', 'Other distant ties') : L('Познайомити двох із далекими людьми', 'Give two people distant ties');
  }
  const show = () => { build(); draw(); text(); };
  btn.addEventListener('click', () => { if (go) { from = rnd(); to = (from + 300 + Math.floor(Math.random() * 400)) % N; } go = true; solve(); show(); });
  if (card) new MutationObserver(() => { if (!solved() && go) { go = false; show(); } }).observe(card, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('langchange', () => { draw(); text(); });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(draw, 100); });
  show();
})();
