/* The playable pieces. Each one takes its container and a used() callback
   that peels the instruction tag away after the first real touch.
   They are built from the real screens: same numbers, same colours, same rules. */
window.WORLDS = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // two copies of every picture (the usual one, plus a bigger one in work/l or a lighter one in work/s): the browser takes the one that fits the screen
  const pic = (n, alt = '', cls = '') => {
    const [w, h, big] = (window.SIZES || {})[n] || [640, 1386], fall = h > w * 1.6 ? '(max-width: 760px) 63vw, 360px' : w >= 1400 ? '(max-width: 760px) 100vw, 60vw' : '(max-width: 760px) 90vw, 45vw';
    return `<img src="work/${n}.webp"${big ? ` srcset="work/${n}.webp ${w}w, work/l/${n}.webp ${big}w" sizes="auto, ${fall}"` : w === 1200 && h > w ? ` srcset="work/s/${n}.webp 750w, work/${n}.webp ${w}w" sizes="auto, ${fall}"` : ''} width="${w}" height="${h}" alt="${alt}" class="${cls}" loading="lazy" decoding="async" draggable="false">`;
  };
  const dev = (inner, cls = '') => `<div class="dev ${cls}"><div class="glass">${inner}</div></div>`;

  /* run fn every frame, but only while the piece is on screen */
  const whileSeen = (el, fn) => {
    let on = false, last = 0;
    const run = (t) => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; fn(dt, t); requestAnimationFrame(run); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(run); } else if (!e.isIntersecting) on = false; }, { rootMargin: '10%' }).observe(el);
  };
  const onceSeen = (el, fn, at = .45) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold: at }); io.observe(el); };
  const drag = (el, { start, move, end }) => {
    let id = null, x0, y0;
    el.addEventListener('pointerdown', (e) => { if (e.button || id !== null) return; if (start && start(e) === false) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; el.setPointerCapture(id); move && move(e, 0, 0); });
    el.addEventListener('pointermove', (e) => { if (e.pointerId === id) move && move(e, e.clientX - x0, e.clientY - y0); });
    ['pointerup', 'pointercancel'].forEach((n) => el.addEventListener(n, (e) => { if (e.pointerId !== id) return; id = null; end && end(e, e.clientX - x0, e.clientY - y0); }));
  };
  const slider = (el, label, get, set, step, min = 0, max = 100) => {
    el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', label); el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
    el.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); set(get() + d * step); });
  };

  /* ------------------ Rickshaw: the page is the battery ------------------ */
  function battery(el, used) {
    el.classList.add('battery');
    const tick = '<svg viewBox="0 0 14 14"><path d="M7 .6l1.700 1.200 2-.1.7 1.900 1.700 1.200-.6 2 .6 2-1.700 1.100-.7 1.900-2-.1L7 13.400l-1.700-1.200-2 .1-.7-1.900L.9 9.300l.6-2-.6-2 1.700-1.200.7-1.900 2 .1z" fill="currentColor"/></svg>';
    el.innerHTML = `
      <div class="charge"></div><div class="bars"></div>
      <div class="read"><strong><span class="pc">80</span><i>%</i></strong><p></p></div>
      ${dev(pic('rickshaw-good', 'Driver app home screen with a battery card at the top') + `
        <div class="bcard"><div class="r1"><b>BATT 1234</b><span class="chip">${tick}<em>Good</em></span></div>
          <div class="alert"><div><b>Battery Health Critical!</b><span>Request Service</span></div></div>
          <div class="gauge"><i></i><u></u></div>
          <dl><div><dt>Charge</dt><dd class="c1"></dd></div><div><dt>Exp Range</dt><dd class="c2"></dd></div><div><dt>Temp</dt><dd class="c3"></dd></div></dl>
          <div class="loan"><small>Once a battery is assigned to you, live battery details will appear here</small><span>Check Loan Eligibility</span></div></div>`, 'live')}
      <div class="grip"></div>`;
    const $ = (s) => el.querySelector(s), pc = $('.pc'), say = $('.read p'), chip = $('.chip'), word = $('.chip em'), grip = $('.grip'), card = $('.bcard');
    let v = calm ? 80 : 12, want = v, touched = false, state = '';
    const show = () => {
      const n = Math.round(v), km = Math.round(n * 1.4375), s = n < 15 ? 'bad' : n < 40 ? 'mid' : 'good';
      el.style.setProperty('--c', v.toFixed(2)); pc.textContent = n;
      $('.c1').textContent = n + '%'; $('.c2').textContent = n < 3 ? '-' : km + ' km'; $('.c3').textContent = n < 3 ? '-' : (s === 'good' ? 30 : s === 'mid' ? 34 : 41) + '°C';
      if (s !== state) {
        state = s; card.dataset.s = s; el.dataset.s = s; word.textContent = { good: 'Good', mid: 'Moderate', bad: 'Service Required' }[s];
        say.textContent = { good: 'Nothing to do, so the card says very little.', mid: 'Still running. One word changes, and nothing shouts.', bad: 'Now it speaks up, with one button.' }[s];
      }
      grip.setAttribute('aria-valuenow', n); grip.setAttribute('aria-valuetext', `${n} percent, about ${km} kilometres, ${word.textContent}`);
    };
    show(); if (!calm) onceSeen(el, () => { if (!touched) want = 80; });
    const set = (x) => { want = clamp(x, 0, 100); touched = true; used(); if (calm) { v = want; show(); } };
    if (!calm) whileSeen(el, (dt) => { if (Math.abs(want - v) > .03) { v += (want - v) * Math.min(1, dt * (touched ? 18 : 3)); show(); } });
    drag(el, { move: (e) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); } });
    slider(grip, 'Battery charge', () => want, set, 4);
  }

  /* ------------------ Power plant: read 240 cells out loud ------------------ */
  function cells(el, used) {
    el.classList.add('cells'); const N = 240;
    el.innerHTML = `
      <div class="key" aria-hidden="true"><span>Read</span><span class="k-low">Low</span><span class="k-not">Not read yet</span></div>
      <canvas aria-hidden="true"></canvas>
      <div class="sheet">
        <div class="s1"><b>Cell Voltage Readings</b><span class="done"></span></div>
        <h4></h4><p>Speak to capture the voltage reading</p>
        <div class="now" aria-hidden="true"><b></b><span>V</span></div>
        <canvas class="wave" aria-hidden="true"></canvas>
        <div class="s2"><div><small>Voice Recording</small><output></output></div>
          <button type="button" class="mic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/></svg><span>Hold to talk</span></button></div>
      </div>`;
    const grid = el.querySelector('canvas'), g = grid.getContext('2d'), wave = el.querySelector('.wave'), w = wave.getContext('2d');
    const done = el.querySelector('.done'), h4 = el.querySelector('h4'), out = el.querySelector('output'), mic = el.querySelector('.mic'), micT = mic.querySelector('span'), now = el.querySelector('.now');
    const seed = (n) => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1, LOW = { 37: 1, 163: 1, 208: 1 };
    const volts = Array.from({ length: N }, (_, i) => (LOW[i] ? 2.9 + seed(i) * .15 : 3.38 + seed(i) * .1).toFixed(2));
    let n = 141, talk = false, acc = 0, loud = 0, W = 0, H = 0, cols = 16, wide = false, roll = false, view = 0, cw = 0, ch = 0, pad = 24, left = 24, right = 24, top = 78, low = 16, tall = 0, D = 1, held = 0; const lit = new Float32Array(N).fill(0).map((_, i) => (i < n ? 1 : 0));
    const label = () => {
      done.textContent = `${n}/240 DONE`; const over = n >= N;
      h4.textContent = over ? 'All 240 cells read' : `Cell ${n + 1} Voltage (V)`;
      out.textContent = over ? '3 low cells marked in red' : talk ? `${volts[Math.max(0, n - 1)]} V` : n === 141 ? 'Start speaking...' : `${volts[n - 1]} V saved`;
      now.firstChild.textContent = n ? volts[n - 1] : '0.00'; now.classList.toggle('low', !!LOW[n - 1]);
      micT.textContent = over ? 'Start again' : talk ? 'Listening' : 'Hold to talk'; el.classList.toggle('talk', talk);
    };
    const size = () => {
      wide = el.clientWidth > 700 && el.clientWidth > el.clientHeight * 1.3; el.classList.toggle('wide', wide);
      D = Math.min(2, devicePixelRatio || 1); W = grid.clientWidth; H = grid.clientHeight; grid.width = W * D; grid.height = H * D; wave.width = wave.clientWidth * D; wave.height = wave.clientHeight * D;
      pad = W > 520 ? 24 : 16; left = wide ? 62 : pad; top = wide ? 88 : 78; low = wide ? 24 : 16; tall = H - top - low; right = pad;
      // Every reading keeps its number. If all 240 fit at a readable size, show them all, in cells a little wider than tall.
      const shape = (c) => Math.abs(Math.log((W - left - pad) / c / (tall * c / N) / 1.25)); cols = [12, 15, 16, 20, 24].reduce((x, y) => (shape(y) < shape(x) ? y : x)); cw = (W - left - pad) / cols; ch = tall * cols / N;
      // If not, show fewer, larger cells and follow the reading down the list, with a strip of all 240 beside it.
      roll = cw < 36 || ch < 27; if (roll) { left = pad + 30; right = pad + 14; cols = [6, 8, 10, 12].reduce((x, y) => ((W - left - right) / y >= 39 ? y : x)); cw = (W - left - right) / cols; ch = Math.max(30, cw * .76); }
      view = aim(); draw();
    };
    const aim = () => (roll ? clamp((Math.floor(Math.min(n, N - 1) / cols) + .5) * ch - tall * .62, 0, N / cols * ch - tall) : 0);
    const draw = () => {
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const rows = N / cols, gap = Math.max(2.500, Math.min(6, cw * .09)), rad = Math.min(7, cw * .13), face = (px) => `600 ${px}px "Mona Sans", sans-serif`;
      g.save(); if (roll) { g.beginPath(); g.rect(0, top, W, H - top); g.clip(); } g.textBaseline = 'middle';
      const r0 = Math.max(0, Math.floor(view / ch)), r1 = Math.min(rows, roll ? Math.ceil((view + tall + low) / ch) : rows), Y = (r) => top + r * ch - view;
      if (wide || roll) { g.textAlign = 'right'; g.font = face(wide ? 12 : 11); g.fillStyle = 'rgba(199,224,244,.6)'; for (let r = r0; r < r1; r++) g.fillText(r * cols + 1, left - (wide ? 12 : 8), Y(r + .5) + .5); }
      g.textAlign = 'center'; g.font = face(clamp(cw * .3, 11.500, 15));
      for (let i = r0 * cols; i < r1 * cols; i++) {
        const x = left + (i % cols) * cw + gap / 2, y = Y(Math.floor(i / cols)) + gap / 2, a = lit[i], ww = cw - gap, hh = ch - gap;
        g.beginPath(); g.roundRect(x, y, ww, hh, rad);
        if (a > 0) {
          const pop = a < 1 ? Math.sin(a * Math.PI) : 0, up = (c) => Math.round(c + (255 - c) * pop);
          g.fillStyle = LOW[i] ? '#ff4d4f' : `rgb(${up(193)},${up(220)},${up(241)})`; g.fill();
          if (a > .4) { g.fillStyle = LOW[i] ? '#fff' : '#0b2c4d'; g.fillText(volts[i], x + ww / 2, y + hh / 2 + .5); }
        } else { g.strokeStyle = i === n ? '#fff' : 'rgba(199,224,244,.24)'; g.lineWidth = i === n ? 2 : 1; g.stroke(); }
      }
      g.restore();
      if (roll) { // the strip: how far along, where the low cells are, and which part is in view
        const x = W - pad - 5, k = tall / N, full = rows * ch, fade = g.createLinearGradient(0, top, 0, top + 16); fade.addColorStop(0, '#0b2c4d'); fade.addColorStop(1, 'rgba(11,44,77,0)');
        if (view > 1) { g.fillStyle = fade; g.fillRect(0, top, W - right, 16); }
        g.fillStyle = 'rgba(199,224,244,.2)'; g.fillRect(x, top, 5, tall); g.fillStyle = '#7fb0d8'; g.fillRect(x, top, 5, n * k); g.fillStyle = '#ff4d4f'; for (const i in LOW) if (i < n) g.fillRect(x - 2, top + i * k - 1, 9, 3);
        g.strokeStyle = '#fff'; g.lineWidth = 1.500; g.beginPath(); g.roundRect(x - 3, top + view / full * tall, 11, tall / full * tall, 4); g.stroke();
      }
    };
    const hum = (t) => {
      w.setTransform(D, 0, 0, D, 0, 0); const ww = wave.width / D, hh = wave.height / D; w.clearRect(0, 0, ww, hh); w.lineWidth = 2.2; w.lineCap = 'round'; w.strokeStyle = '#fff';
      for (let x = 4, i = 0; x < ww; x += 9.2, i++) { const s = Math.abs(Math.sin(i * 1.7 + t * .011) * Math.sin(i * .53 - t * .006)) * (.45 + .55 * seed(i + Math.floor(t / 90))), h = 1 + loud * s * hh * .92; w.globalAlpha = .35 + .65 * loud; w.beginPath(); w.moveTo(x, hh / 2 - h / 2); w.lineTo(x, hh / 2 + h / 2); w.stroke(); } w.globalAlpha = 1;
    };
    const start = () => { if (n >= N) { n = 0; lit.fill(0); label(); draw(); return; } talk = true; held = 0; acc = .1; used(); label(); };
    const stop = () => { if (!talk) return; talk = false; label(); };
    mic.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); mic.focus({ preventScroll: true }); mic.setPointerCapture(e.pointerId); start(); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((k) => mic.addEventListener(k, stop));
    mic.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }); mic.addEventListener('keyup', stop);
    mic.addEventListener('contextmenu', (e) => e.preventDefault());
    label(); new ResizeObserver(size).observe(el); grid.addEventListener('contextrestored', size); document.fonts && document.fonts.ready.then(size);
    whileSeen(el, (dt, t) => {
      let dirty = false; loud += ((talk ? 1 : 0) - loud) * Math.min(1, dt * 9);
      if (talk) { held += dt; acc += dt * Math.min(26, 3 + held * 7); while (acc >= 1 && n < N) { acc -= 1; lit[n] = .01; n++; label(); } if (n >= N) stop(); }
      for (let i = 0; i < N; i++) if (lit[i] > 0 && lit[i] < 1) { lit[i] = calm ? 1 : Math.min(1, lit[i] + dt * 4); dirty = true; }
      const to = aim(); if (Math.abs(to - view) > .3) { view = calm ? to : view + (to - view) * Math.min(1, dt * 7); dirty = true; }
      if (dirty || talk) draw(); hum(calm ? 0 : t);
    });
  }

  /* ------------------ Handshake: a deck of people ------------------ */
  function deck(el, used) {
    el.classList.add('deck');
    const P = [['ashley', 'Ashley Joe', 'Head of Product', 'Bengaluru, India'], ['vikram', 'Vikram Roy', 'Founder', 'Bengaluru, India'], ['salin', 'Salin Gomez', 'Founder', 'Mumbai, India'], ['ray', 'Ray Williams', 'Founder', 'Chennai, India'], ['jerry', 'Jerry Hall', 'Founder, CTO', 'Bengaluru, India']];
    const hand = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 17l2 2a1 1 0 0 0 3-3M14 14l2.500 2.500a1 1 0 0 0 3-3l-3.900-3.900a3 3 0 0 0-4.200 0l-.9.9a1 1 0 0 1-3-3l2.800-2.800a5.800 5.800 0 0 1 7-.9l.5.300a2 2 0 0 0 1.400.2L21 4M21 3l1 11h-2M3 3L2 14l6.500 6.500a1 1 0 0 0 3-3M3 4h8"/></svg>';
    el.innerHTML = `<div class="pile">${P.map(([f, n, r, c]) => `<div class="who">${pic('face-' + f)}<div class="nm"><b>${n}</b><span>${r}</span><small>${c}</small></div><em class="yes">Connect</em><em class="no">Pass</em></div>`).join('')}</div>
      <div class="acts"><button type="button" class="pass" aria-label="Pass"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><button type="button" class="take" aria-label="Connect">${hand}</button></div>
      <div class="made" aria-live="polite"><div class="two"><i></i><i></i></div><b>Connection Made!</b><span></span><button type="button">Say “Hi”</button></div>`;
    const cards = [...el.querySelectorAll('.who')], made = el.querySelector('.made'), hi = made.querySelector('button'), faces = made.querySelectorAll('i'); let order = cards.map((_, i) => i), busy = false, timer;
    const lay = () => order.forEach((c, d) => { const k = cards[c]; k.style.zIndex = 10 - d; k.style.transition = 'transform .5s cubic-bezier(.2,1.200,.4,1), opacity .3s'; k.style.transform = `translate(${[0, 10, -8, 4, 0][d]}px, ${d * 13}px) rotate(${[0, 2.6, -2.2, 1.2, 0][d]}deg) scale(${1 - d * .035})`; k.style.opacity = d > 3 ? 0 : 1; k.style.setProperty('--y', 0); k.style.setProperty('--n', 0); });
    const close = () => { clearTimeout(timer); made.classList.remove('on'); hi.tabIndex = -1; }; hi.tabIndex = -1;
    const go = (dir, y = 0) => {
      if (busy) return; busy = true; used(); const c = order[0], k = cards[c]; k.style.transition = 'transform .42s cubic-bezier(.3,.6,.4,1), opacity .42s'; k.style.setProperty(dir > 0 ? '--y' : '--n', 1);
      k.style.transform = `translate(${dir * el.clientWidth * .95}px, ${y}px) rotate(${dir * 24}deg)`; k.style.opacity = 0;
      setTimeout(() => { order.push(order.shift()); k.style.transition = 'none'; lay(); busy = false; }, calm ? 10 : 330);
      if (dir > 0) { const other = P[(c + 1) % P.length]; faces[0].style.backgroundImage = `url(work/face-${P[c][0]}.webp)`; faces[1].textContent = 'You'; made.querySelector('span').textContent = `You and ${P[c][1]}`; hi.textContent = 'Say “Hi”'; made.classList.add('on'); hi.tabIndex = 0; clearTimeout(timer); timer = setTimeout(close, 3600); }
    };
    hi.addEventListener('click', (e) => { e.stopPropagation(); hi.textContent = 'Hi sent'; clearTimeout(timer); timer = setTimeout(close, 900); });
    hi.addEventListener('pointerdown', (e) => e.stopPropagation());
    drag(el.querySelector('.pile'), { start: () => { if (busy) return false; close(); }, move: (e, dx, dy) => { const k = cards[order[0]]; k.style.transition = 'none'; k.style.transform = `translate(${dx}px, ${dy * .3}px) rotate(${dx * .06}deg)`; k.style.setProperty('--y', clamp(dx / 90, 0, 1)); k.style.setProperty('--n', clamp(-dx / 90, 0, 1)); }, end: (e, dx, dy) => (Math.abs(dx) > 80 ? go(Math.sign(dx), dy * .5) : lay()) });
    el.querySelector('.pass').addEventListener('click', () => { close(); go(-1); }); el.querySelector('.take').addEventListener('click', () => go(1)); lay();
    if (!calm) onceSeen(el, () => { const k = cards[order[0]]; k.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(46px,-6px) rotate(5deg)' }, { transform: 'translate(-26px,0) rotate(-3deg)' }, { transform: 'translate(0,0)' }], { duration: 1500, easing: 'ease-in-out', delay: 300 }); }, .6);
  }

  /* ------------------ a curtain between two versions of the same thing ------------------ */
  function curtain(el, used, { a, b, la, lb, cls = '', from = 74, rest = 50, name = 'Show more of the old or the new version' }) {
    el.classList.add('curtain'); if (cls) el.classList.add(cls);
    el.innerHTML = `<div class="lay la">${a}</div><div class="lay lb">${b}</div>${la ? `<span class="tag ta">${la}</span><span class="tag tb">${lb}</span>` : ''}<div class="grip"></div>`;
    const grip = el.querySelector('.grip'), ta = el.querySelector('.ta'), tb = el.querySelector('.tb'); let v = calm ? rest : from, want = v, touched = false;
    const show = () => { el.style.setProperty('--s', v.toFixed(2)); grip.setAttribute('aria-valuenow', Math.round(100 - v)); if (ta) { ta.style.opacity = clamp((v - 9) / 8, 0, 1); tb.style.opacity = clamp((91 - v) / 8, 0, 1); } };
    show(); if (!calm) onceSeen(el, () => { if (!touched) want = rest; }, .35);
    const set = (x) => { want = clamp(x, 0, 100); touched = true; used(); if (calm) { v = want; show(); } };
    if (!calm) whileSeen(el, (dt) => { if (Math.abs(want - v) > .03) { v += (want - v) * Math.min(1, dt * (touched ? 20 : 3.200)); show(); } });
    drag(el, { move: (e) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); } });
    slider(grip, name, () => want, set, 4);
  }
  const before = (el, used) => {
    const row = (l, t) => `<div class="row">${l.map((n, i) => dev(pic(n, `${t} ${['shop', 'cart', 'doctor', 'lab tests'][i]} screen`))).join('')}</div>`;
    curtain(el, used, { a: row(['clinic-old-shop', 'clinic-old-cart', 'clinic-old-doctor', 'clinic-old-lab'], 'Old'), b: row(['clinic-shop', 'clinic-cart-pay', 'clinic-doctor', 'clinic-checks'], 'New'), la: innerWidth < 700 ? 'Before' : 'As it was handed to me', lb: 'Redesigned', cls: 'clinic' });
  };
  const complaints = (el, used) => {
    const row = (n) => `<div class="row">${dev(pic(n, 'Complaints list'))}</div>`;
    curtain(el, used, { a: row('plant-complaints-dark'), b: row('plant-complaints-light'), la: 'Dark', lb: 'Light', cls: 'nightday', name: 'Dark or light theme' });
  };
  const space = (el, used) => curtain(el, used, { a: pic('print-space-sketches', 'A sheet of hand drawn ideas for the word Space'), b: pic('print-space', 'Finished poster: Discover Space With Us, with the letters P and A stretched into a window of stars'), cls: 'spacep', from: 100, rest: 44, name: 'From sketch to poster' });

  /* ------------------ Prize pool: pull the podium ------------------ */
  function podium(el, used) {
    el.classList.add('podium'); const POOL = 41200, p = [40, 35, 20], names = ['1st', '2nd', '3rd'], cls = ['gold', 'silver', 'bronze'];
    el.innerHTML = `<div class="pool"><small>Reward pool</small><b>$41,200</b><div class="meter"><i></i></div><span class="st" aria-live="polite"></span></div>
      <div class="cols">${[1, 0, 2].map((i) => `<div class="col ${cls[i]}" data-i="${i}"><div class="cap2"><b></b><span></span></div><div class="block"><div class="knob"></div><em>${names[i]}</em></div></div>`).join('')}
        <div class="col tail"><div class="cap2"><b></b><span></span></div><div class="block"><em>4th to 50th</em></div></div></div>`;
    const cols = [...el.querySelectorAll('.col[data-i]')], tail = el.querySelector('.tail'), bar = el.querySelector('.meter i'), st = el.querySelector('.st'), area = el.querySelector('.cols'), cur = [0, 0, 0, 0];
    const rest = () => 100 - p[0] - p[1] - p[2], money = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const text = () => {
      cols.forEach((c) => { const i = +c.dataset.i, k = c.querySelector('.knob'); c.querySelector('.cap2 b').textContent = Math.round(p[i]) + '%'; c.querySelector('.cap2 span').textContent = money(POOL * p[i] / 100); k.setAttribute('aria-valuenow', Math.round(p[i])); k.setAttribute('aria-valuetext', `${Math.round(p[i])} percent, ${money(POOL * p[i] / 100)}`); });
      const r = Math.round(rest()); tail.querySelector('.cap2 b').textContent = r + '%'; tail.querySelector('.cap2 span').textContent = r ? money(POOL * r / 100 / 47) + ' each' : 'Nothing'; bar.style.width = 100 - r + '%'; el.classList.toggle('full', !r);
      st.textContent = r ? `${100 - r}% to the top three, ${r}% shared by the 47 behind them` : 'All of it to the top three. Fourth place goes home with nothing.';
    };
    const paint = () => { cols.forEach((c) => c.style.setProperty('--h', cur[+c.dataset.i])); tail.style.setProperty('--h', cur[3]); };
    const set = (i, v) => { const others = p[0] + p[1] + p[2] - p[i]; p[i] = clamp(Math.round(v), 1, 100 - others); used(); text(); if (calm) { [...p, rest()].forEach((x, k) => (cur[k] = x)); paint(); } };
    cols.forEach((c) => {
      const i = +c.dataset.i, k = c.querySelector('.knob'); let s = 0;
      drag(c.querySelector('.block'), { start: () => { s = p[i]; c.classList.add('held'); }, move: (e, dx, dy) => { if (dy || dx) set(i, s - dy / (area.clientHeight - 130) * 62); }, end: () => c.classList.remove('held') });
      slider(k, `Share for ${names[i]} place`, () => p[i], (v) => set(i, v), 1, 1, 100);
    });
    if (calm) [...p, rest()].forEach((x, k) => (cur[k] = x)); text(); paint();
    let go = calm; onceSeen(el, () => (go = true), .3);
    if (!calm) { const vel = [0, 0, 0, 0]; whileSeen(el, (dt) => { if (!go) return; let m = false; [...p, rest()].forEach((x, k) => { vel[k] += ((x - cur[k]) * 190 - vel[k] * 19) * dt; cur[k] += vel[k] * dt; if (Math.abs(vel[k]) > .01 || Math.abs(x - cur[k]) > .01) m = true; }); if (m) paint(); }); }
  }

  /* ------------------ Piecework: the switch in the picture runs the whole site ------------------ */
  function lamp(el, used) {
    el.classList.add('lamp');
    const sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.600" fill="currentColor"/><path d="M12 2v2.800M12 19.200V22M2 12h2.800M19.200 12H22M4.900 4.900l2 2M17.100 17.100l2 2M4.900 19.100l2-2M17.100 6.900l2-2"/></svg>', moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 14.200A8.700 8.700 0 0 1 9.800 3.500a8.700 8.700 0 1 0 10.700 10.700z" fill="currentColor"/></svg>';
    el.innerHTML = `<div class="shots">${pic('piece-jobs-light', 'Job list in the light theme')}${pic('piece-jobs-dark', 'The same job list in the dark theme', 'dk')}</div><div class="shots two">${pic('piece-tasks-light', 'Task list in the light theme')}${pic('piece-tasks-dark', 'The same task list in the dark theme', 'dk')}</div>
      <button type="button" class="sw" role="switch" aria-label="Dark theme"><i></i>${sun}${moon}</button>`;
    const b = el.querySelector('.sw'), P = window.Page; const sync = () => { const n = document.documentElement.dataset.lights === 'off'; el.classList.toggle('night', n); b.setAttribute('aria-checked', n); };
    b.addEventListener('click', () => { used(); P.setLights(document.documentElement.dataset.lights !== 'off'); }); P.onLights.push(sync); sync();
  }

  /* a long page that travels as you scroll past it */
  function textile(el) { el.classList.add('textile'); el.innerHTML = `<div class="glass" data-travel>${pic('print-textile', 'A long exhibition page in red, black and cream with a strip of Toda embroidery running down the side')}</div>`; }

  /* long screens inside a frame move with the page, so you see all of them without scrolling twice */
  const travel = (() => {
    const list = new Set(); let live = new Set();
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))); ask(); }, { rootMargin: '15%' });
    // moves only when the page does
    let asked = false; const run = () => { asked = false; const h = innerHeight; live.forEach((g) => { const ims = g.querySelectorAll('img'), im = ims[0]; if (!im || !im.clientHeight) return; const r = g.getBoundingClientRect(), over = im.clientHeight - g.clientHeight; if (over < 8) return; const a = h * .62, b = h * .38 - r.height, v = `translate3d(0,${(-over * clamp((a - r.top) / (a - b), 0, 1)).toFixed(1)}px,0)`; if (g.at !== v) { g.at = v; ims.forEach((i) => (i.style.transform = v)); } }); };
    const ask = () => { if (!asked && live.size) { asked = true; requestAnimationFrame(run); } }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return (root) => { root.querySelectorAll('[data-travel]').forEach((g) => { if (list.has(g)) return; list.add(g); if (calm) g.classList.add('byhand'); else io.observe(g); }); };
  })();

  return { battery, cells, deck, before, complaints, podium, lamp, space, textile, travel, pic, dev, help: { calm, clamp, whileSeen, onceSeen, drag, slider } };
})();

/* Every link that leaves the portfolio opens beside it, never over it. The links carry target="_blank" already;
   opening the tab from here as well covers browsers and in-app viewers that ignore the attribute. */
addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const mail = a.protocol === 'mailto:', away = /^https?:$/.test(a.protocol) && a.origin !== location.origin;
  if (!mail && !away) return;
  a.target = '_blank'; a.rel = 'noopener';
  if (mail) return;
  const w = window.open(a.href, '_blank');
  if (w && w !== window) { e.preventDefault(); try { w.opener = null; } catch (err) {} }
});

/* Some pictures wait behind others: the dark theme under the light one, the new screen behind the old.
   They are fetched as soon as you get near the piece, so nothing is blank when you uncover it. */
addEventListener('load', () => {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    setTimeout(() => e.target.querySelectorAll('img[loading="lazy"]').forEach((i) => { if (i.complete && i.naturalWidth || !i.offsetWidth) return; i.sizes = i.offsetWidth + 'px'; i.loading = 'eager'; }), 500);
  }), { rootMargin: '30%' });
  document.querySelectorAll('.world, .hold, .shots').forEach((w) => io.observe(w));
});
