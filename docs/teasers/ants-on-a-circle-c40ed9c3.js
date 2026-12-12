
(() => {
  const root = document.getElementById('tz-ants-on-a-circle');
  const en = () => document.documentElement.dataset.lang === 'en';
  const L = (uk, e) => en() ? e : uk;
  const box = root.querySelector('div[style]'), msg = root.querySelector('.tz-msg'), [b1, b2] = root.querySelectorAll('.tz-btn');
  // the same model as the page: 16 ants on a 100 cm circle at 1 cm/s; a clockwise ant meets the counterclockwise one ahead after half the gap, both turn
  const C = 100, N = 16;
  function setup() { const p = Array.from({ length: N }, () => Math.random() * C).sort((a, b) => a - b); return { p, d: p.map(() => Math.random() < .5 ? 1 : -1), red: Math.floor(Math.random() * N) }; }
  function simulate(s) {
    const p = s.p.slice(), d = s.d.slice(), ev = [{ t: 0, p: p.slice(), d: d.slice() }]; let t = 0, u = s.p[s.red];
    for (;;) {
      let best = Infinity, bi = -1;
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (d[i] === 1 && d[j] === -1) { const g = ((p[j] - p[i]) % C + C) % C / 2; if (g < best) { best = g; bi = i; } } }
      const dt = Math.min(best, 100 - t); u += d[s.red] * dt;
      for (let i = 0; i < N; i++) p[i] = ((p[i] + d[i] * dt) % C + C) % C;
      t += dt; if (t >= 100 - 1e-12) break;
      const j = (bi + 1) % N; d[bi] = -d[bi]; d[j] = -d[j]; ev.push({ t, p: p.slice(), d: d.slice() });
    }
    const off = u - s.p[s.red];
    return { ev, home: Math.abs(off - Math.round(off / C) * C) < 1e-6 };
  }
  const at = (ev, t) => { let k = ev.length - 1; while (k > 0 && ev[k].t > t) k--; const e = ev[k]; return e.p.map((q, i) => ((q + e.d[i] * (t - e.t)) % C + C) % C); };
  let s, run, t = 0, timer = null, runs = 0, home = 0, stage = 0;
  function draw() {
    const pos = run ? at(run.ev, t) : s.p, dirs = run ? (() => { let k = run.ev.length - 1; while (k > 0 && run.ev[k].t > t) k--; return run.ev[k].d; })() : s.d;
    const XY = (x, r) => { const th = 2 * Math.PI * x / C - Math.PI / 2; return [150 + r * Math.cos(th), 100 + r * Math.sin(th), th]; };
    let h = '<svg viewBox="0 0 300 200" width="100%" aria-hidden="true" style="display:block"><circle cx="150" cy="100" r="80" fill="none" stroke="#D9DFD3" stroke-width="12"/>';
    const [x1, y1] = XY(s.p[s.red], 70), [x2, y2] = XY(s.p[s.red], 90);
    h += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#D2421F" stroke-width="3"/>';
    for (let i = 0; i < N; i++) {
      const [x, y, th] = XY(pos[i], 80), a = th + (dirs[i] === 1 ? Math.PI / 2 : -Math.PI / 2), ux = Math.cos(a), uy = Math.sin(a), col = i === s.red ? '#D2421F' : 'var(--ink)';
      [[-4.5, 3.2], [0, 2.3], [3.8, 2.4]].forEach(([o, r]) => { h += '<circle cx="' + (x + ux * o).toFixed(1) + '" cy="' + (y + uy * o).toFixed(1) + '" r="' + r + '" fill="' + col + '"/>'; });
    }
    const done = run && t >= 100;
    h += '<text x="150" y="106" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="17" font-weight="700" fill="' + (done && run.home ? 'var(--signal,#D9318F)' : 'var(--ink)') + '">' +
      (done ? (run.home ? L('на старті', 'home') : L('не на старті', 'not home')) : Math.floor(t) + L(' с', ' s')) + '</text>';
    box.innerHTML = h + '</svg>';
  }
  function text() {
    draw();
    b2.style.display = stage === 0 ? '' : 'none';
    if (stage === 0) {
      b1.textContent = L('Майже ніколи', 'Almost never'); b2.textContent = L('Частенько', 'Quite often');
      msg.textContent = L('Червона позначка — старт червоної мурахи. Як часто через 100 секунд вона стоятиме точно на ній?', 'The red mark is the red ant\'s start. How often will it stand exactly on it after 100 seconds?');
    } else if (stage === 1) {
      b1.textContent = L('Повзуть…', 'Crawling…');
      msg.textContent = L('Мурахи розвертаються при кожній зустрічі.', 'The ants turn around at every meeting.');
    } else {
      b1.textContent = L('Ще 100 секунд', 'Another 100 seconds');
      msg.textContent = L('На старті ' + home + ' з ' + runs + '. ', 'Home ' + home + ' of ' + runs + '. ') + (runs < 5 ? L('Запустіть ще кілька разів.', 'Run it a few more times.') : L('Приблизно кожен п\'ятий раз: 19,6 %, утричі частіше, ніж 1 з 16. Чому — на сторінці.', 'About one time in five: 19.6%, three times as often as 1 in 16. Why — on the page.'));
    }
    b1.disabled = stage === 1;
  }
  function go() {
    clearTimeout(timer); s = setup(); run = simulate(s); t = 0; stage = 1;
    const finish = () => { runs++; if (run.home) home++; stage = 2; text(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = 100; finish(); return; }
    text();
    (function tick() { timer = setTimeout(() => { t = Math.min(100, t + 2); if (t >= 100) finish(); else { text(); tick(); } }, 40); })();
  }
  b1.addEventListener('click', go);
  b2.addEventListener('click', go);
  document.addEventListener('langchange', text);
  s = setup(); text();
})();
