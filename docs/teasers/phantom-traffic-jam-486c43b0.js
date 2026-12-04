
(() => {
  const root = document.getElementById('tz-phantom-traffic-jam');
  const en = () => document.documentElement.dataset.lang === 'en';
  const L = (uk, e) => en() ? e : uk;
  const box = root.querySelector('div[style]'), msg = root.querySelector('.tz-msg'), [b1, b2] = root.querySelectorAll('.tz-btn');
  // the same model as the page: 22 IDM drivers who react 0.2 s late and wobble a little; car 0 can turn calm (FollowerStopper)
  const RING = 230, CAR = 4, N = 22, DT = 0.1;
  const human = (v, va, g) => 1.2 * (1 - (v / 13.9) ** 4 - ((1.5 + Math.max(0, 0.56 * v + v * (v - va) / 3.1)) / Math.max(g, 0.1)) ** 2);
  function calm(v, va, g, cr) {
    const c = Math.min(va - v, 0), x1 = 4.5 + c * c / 3, x2 = 5.25 + c * c / 2, x3 = 6 + c * c, w = Math.min(Math.max(va, 0), cr);
    const aim = g <= x1 ? 0 : g <= x2 ? w * (g - x1) / (x2 - x1) : g <= x3 ? w + (cr - w) * (g - x2) / (x3 - x2) : cr;
    return Math.max(-3, Math.min(1.2, 0.6 * (aim - v)));
  }
  let s = 2013;
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(6.2832 * u());
  let x, v, hist, buf, isCalm, stage = 0, said = '', t = 0, timer = null, sp = [];
  function reset() {
    s = 2013; x = Array.from({ length: N }, (_, i) => i * RING / N + u() * 0.6 - 0.3); v = Array(N).fill(8.15);
    hist = [[x, v], [x, v]]; buf = Array(600).fill(8.15); isCalm = false; t = 0; sp = [];
    for (let k = 0; k < 6000; k++) step();
  }
  function step() {
    hist.push([x, v]); const [xo, vo] = hist.shift();
    const gap = (a, i) => ((a[(i + 1) % N] - a[i]) % RING + RING) % RING - CAR;
    const a = v.map((q, i) => isCalm && !i ? calm(v[0], v[1], gap(x, 0), buf.reduce((p, z) => p + z, 0) / 600 + 0.3) : human(vo[i], vo[(i + 1) % N], gap(xo, i)) + 0.2 * gauss());
    const nv = v.map((q, i) => Math.max(0, q + Math.max(a[i], -9) * DT));
    x = x.map((q, i) => (q + (v[i] + nv[i]) / 2 * DT) % RING); v = nv;
    buf.shift(); buf.push(v[0]); t += DT;
    sp.push(v.reduce((p, q) => p + q, 0) / N); if (sp.length > 300) sp.shift();
  }
  const avg = () => sp.reduce((p, q) => p + q, 0) / sp.length * 3.6;
  function col(q) {
    const k = q * 3.6, S = [229, 72, 77], A = [233, 163, 0], G = [46, 158, 107];
    const [p, r, f] = k < 15 ? [S, A, k / 15] : [A, G, Math.min(1, (k - 15) / 15)];
    return 'rgb(' + p.map((c, i) => Math.round(c + (r[i] - c) * f)).join(',') + ')';
  }
  function draw() {
    let h = '<svg viewBox="0 0 300 200" width="100%" aria-hidden="true" style="display:block"><circle cx="150" cy="100" r="80" fill="none" stroke="#C9D0DC" stroke-width="20"/>';
    for (let i = 0; i < N; i++) {
      const th = 2 * Math.PI * (x[i] - 2) / RING - Math.PI / 2, cx = 150 + 80 * Math.cos(th), cy = 100 + 80 * Math.sin(th);
      h += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6.5" fill="' + col(v[i]) + '"' + (i === 0 && stage ? ' stroke="var(--signal,#D9318F)" stroke-width="3"' : '') + '/>';
    }
    h += '<text x="150" y="104" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="17" font-weight="700" fill="var(--ink)">' + Math.round(avg()) + L(' км/год', ' km/h') + '</text>';
    box.innerHTML = h + '</svg>';
  }
  function text() {
    draw();
    b2.style.display = stage === 0 ? '' : 'none';
    if (stage === 0) {
      b1.textContent = L('Впаде', 'It falls'); b2.textContent = L('Зросте', 'It rises');
      msg.textContent = L('Затор: червоні машини стоять, середня швидкість ' + Math.round(avg()) + ' км/год. Один водій перестає наздоганяти. Що буде зі швидкістю всіх?', 'A jam: red cars stand still, the average speed is ' + Math.round(avg()) + ' km/h. One driver stops chasing. What happens to everyone\'s speed?');
    } else if (stage === 1) {
      b1.textContent = L('Минає ' + Math.floor((t - 600) / 60) + ' хв…', Math.floor((t - 600) / 60) + ' min pass…');
      msg.textContent = L('Машина в рожевій рамці їде рівно і не наздоганяє. Хвиля гасне на ній.', 'The car in the pink frame drives evenly and does not chase. The wave dies on it.');
    } else {
      b1.textContent = L('Ще раз', 'Again');
      msg.textContent = L('За 10 хвилин зупинки зникли, і середня швидкість усіх зросла приблизно з 13 до ' + Math.round(avg()) + ' км/год. ', 'In 10 minutes the stops are gone, and everyone\'s average speed rose from about 13 to ' + Math.round(avg()) + ' km/h. ') +
        (said === 'up' ? L('Ви вгадали.', 'You were right.') : L('Один спокійний водій розігнав усіх.', 'One calm driver sped everyone up.'));
    }
    b1.disabled = stage === 1;
  }
  function run(choice) {
    clearTimeout(timer);
    if (stage === 2) { stage = 0; said = ''; reset(); text(); return; }
    said = choice; stage = 1; isCalm = true;
    const end = t + 600;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { while (t < end) step(); stage = 2; text(); return; }
    text();
    (function tick() { timer = setTimeout(() => { for (let k = 0; k < 60 && t < end; k++) step(); if (t >= end) stage = 2; text(); if (stage === 1) tick(); }, 60); })();
  }
  b1.addEventListener('click', () => run('down'));
  b2.addEventListener('click', () => run('up'));
  document.addEventListener('langchange', text);
  reset(); text();
})();
