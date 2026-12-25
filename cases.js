/* The playable pieces. Each takes its container and a used() callback
   that peels the instruction tag away after the first real touch. */
window.CASES = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join()})`; };
  const whileSeen = (el, fn) => {
    let on = false;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; requestAnimationFrame(run); } else if (!e.isIntersecting) on = false; }, { rootMargin: '10%' });
    const run = (t) => { if (!on) return; fn(t); if (!calm) requestAnimationFrame(run); };
    io.observe(el); fn(0);
    // with reduced motion nothing runs on its own, but it still answers the hand
    if (calm) ['pointerdown', 'pointermove', 'click', 'keydown'].forEach((n) => el.addEventListener(n, () => requestAnimationFrame(run)));
  };
  const dragX = (el, move, used) => {
    let id = null;
    el.addEventListener('pointerdown', (e) => { if (e.button) return; id = e.pointerId; el.setPointerCapture(id); move(e, true); used(); });
    el.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e, false); });
    ['pointerup', 'pointercancel'].forEach((n) => el.addEventListener(n, () => (id = null)));
  };
  const slider = (el, label, get, set, step) => {
    el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', label);
    el.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
      e.preventDefault(); set(get() + d * step);
    });
  };

  /* ------------------------------ Tideline ------------------------------ */
  function tide(el, used) {
    el.classList.add('tide');
    const level = (h) => 3.1 + 2.3 * Math.cos((2 * Math.PI * (h - 2.4)) / 12.42) + .25 * Math.cos((2 * Math.PI * (h - 9)) / 24);
    const slope = (h) => level(h + .05) - level(h - .05);
    const clock = (h) => { h = ((h % 24) + 24) % 24; let H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { M = 0; H = (H + 1) % 24; } return `${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}`; };
    const SAFE = 2.4;
    // sky and sea through the day: [hour, sky top, sky low, sea far, sea near, sun]
    const K = [
      [0, '#0a1230', '#1b2c5c', '#10284c', '#071a33', '#dfe6ff'], [4.8, '#141c46', '#4a3a72', '#1c3560', '#0b2340', '#dfe6ff'],
      [6.4, '#6f8fd0', '#ffb59a', '#3f7c93', '#12475d', '#ffe1b8'], [9, '#58b7e8', '#c6ecf2', '#1f93a6', '#0a5a70', '#fff8d8'],
      [14, '#3aa3e3', '#b3e5f0', '#1a9aa8', '#075f73', '#fffbe6'], [17.6, '#5a86cc', '#ffcf8e', '#2c7f92', '#0d4a60', '#ffe08a'],
      [19.2, '#3b3f8c', '#ff7a59', '#4a4f82', '#1a2f55', '#ff5a36'], [20.6, '#171c4a', '#553a78', '#1d2f5e', '#0b1d3c', '#dfe6ff'], [24, '#0a1230', '#1b2c5c', '#10284c', '#071a33', '#dfe6ff'],
    ];
    const boards = Array.from({ length: 7 }, (_, i) => `<g transform="translate(0 ${i * 62})"><rect x="0" y="0" width="58" height="31" fill="${i % 2 ? '#f6f3ea' : '#e23a1f'}"/><rect y="31" width="58" height="31" fill="#f6f3ea"/><text x="29" y="25" text-anchor="middle" font-size="24" font-weight="800" font-family="Mona Sans, Arial" fill="${i % 2 ? '#1d1d1b' : '#fff'}">${6 - i}</text><path d="M0 46h20M0 38.500h12M0 54h12" stroke="#1d1d1b" stroke-width="2.500"/></g>`).join('');
    const stones = Array.from({ length: 9 }, (_, r) => Array.from({ length: 4 }, (_, c) => {
      const w = 104, x = c * w - (r % 2) * 48, shade = ['#8f8a84', '#857f79', '#99948d', '#7c7771'][(r * 3 + c * 5) % 4];
      return `<rect x="${x + 2}" y="${r * 62 + 2}" width="${w - 4}" height="58" rx="5" fill="${shade}"/><path d="M${x + 8} ${r * 62 + 6}h${w - 18}" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>`;
    }).join('')).join('');
    el.innerHTML = `
      <svg viewBox="0 0 1400 800" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop class="k1"/><stop offset=".62" class="k2"/></linearGradient>
          <linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop class="s1" stop-opacity=".82"/><stop offset=".55" class="s2" stop-opacity=".97"/></linearGradient>
          <linearGradient id="wet" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1c2f22" stop-opacity="0"/><stop offset=".12" stop-color="#1c2f22" stop-opacity=".62"/><stop offset="1" stop-color="#0e2018" stop-opacity=".8"/></linearGradient>
          <clipPath id="wallclip"><path d="M-10 236h322l18 20v600H-10z"/></clipPath>
        </defs>
        <rect y="-200" width="1400" height="1000" fill="url(#sky)"/>
        <g class="stars" fill="#fff">${Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 397) % 1400}" cy="${(i * 149) % 330}" r="${1 + (i % 3) * .6}"/>`).join('')}</g>
        <circle class="sun" r="58"/>
        <path class="land2" d="M560 402c60-26 96-22 150-44 44-18 82-6 122-28 60-32 116-8 160-20 70-18 118 14 180 4 90-14 150 18 240 10v110H560z"/>
        <path class="land1" d="M900 412c40-30 74-20 118-46 40-24 70-6 108-26 52-26 90 6 138 0 60-6 100 20 150 16v90H900z"/>
        <path class="w1"/><path class="glint" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity=".5"/><path class="w2"/>
        <g clip-path="url(#wallclip)"><rect x="-10" y="230" width="350" height="620" fill="#5f5a55"/><g transform="translate(-10 262)">${stones}</g>
          <rect class="weed" x="-10" width="350" height="700" fill="url(#wet)"/><path d="M300 262l30-6v560h-30z" fill="#000" opacity=".28"/></g>
        <path d="M-10 226h326c12 0 22 10 22 22s-10 18-22 18H-10z" fill="#d9d3c8"/><path d="M-10 226h326c10 0 18 5 21 13H-10z" fill="#f3efe6"/>
        <g transform="translate(66 270)">${boards}</g>
        <g fill="none" stroke-linecap="round"><path d="M196 206v560M262 206v560" stroke="#2a2b2e" stroke-width="13"/><path d="M193 206v560M259 206v560" stroke="#85888f" stroke-width="3.500"/>
          ${Array.from({ length: 9 }, (_, i) => `<path d="M198 ${282 + i * 58}h62" stroke="#2a2b2e" stroke-width="11"/><path d="M200 ${279 + i * 58}h58" stroke="#85888f" stroke-width="3"/>`).join('')}
          <path d="M196 206c0-34 24-34 24-8M262 206c0-34 24-34 24-8" stroke="#2a2b2e" stroke-width="13"/></g>
        <g class="swimmer"><path d="M-34 14c10-30 36-44 58-30" fill="none" stroke="#c98662" stroke-width="13" stroke-linecap="round" class="arm"/><circle r="25" cx="0" cy="0" fill="#c98662"/><path d="M-26 1C-28-20-14-31 2-30c17 1 26 15 24 29C10-6-10-6-26 1z" fill="#f23c1d"/><path d="M-17-19c5-6 13-8 20-7" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-22 4h44" stroke="#17323a" stroke-width="7" stroke-linecap="round"/></g>
        <path class="w3" fill="url(#near)"/><path class="foam" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-opacity=".75"/>
      </svg>
      <div class="read"><strong></strong><span></span></div>
      <div class="phone"><div class="screen">
        <div class="stat"><span class="t"></span><span>5G</span></div>
        <h4>Harbour steps</h4><div class="verdict"></div><div class="until"></div>
        <div class="curve"><svg preserveAspectRatio="none" viewBox="0 0 240 200"><path class="c0" fill="#bfe3e0"/><path class="c1" fill="#0c8c97"/><path class="cs" stroke="#0b2f38" stroke-width="1" stroke-dasharray="3 4" stroke-opacity=".5"/></svg></div>
      </div></div>`;
    const frameIt = () => el.querySelector('svg').setAttribute('viewBox', innerWidth <= 760 ? '40 -170 1360 970' : '0 0 1400 800'); frameIt(); addEventListener('resize', frameIt);
    const q = (s) => el.querySelector(s);
    const N = { sun: q('.sun'), stars: q('.stars'), l1: q('.land1'), l2: q('.land2'), w1: q('.w1'), w2: q('.w2'), w3: q('.w3'), gl: q('.glint'), foam: q('.foam'), sw: q('.swimmer'), arm: q('.arm'), weed: q('.weed'), m: q('.read strong'), s: q('.read span'), v: q('.verdict'), u: q('.until'), t: q('.stat .t') };
    const cy = (h) => 176 - level(h) * 26;
    const curve = (a, b) => { let d = `M${(a / 24) * 240} 200`; for (let h = a; h <= b + .001; h += .25) d += `L${((h / 24) * 240).toFixed(1)} ${cy(h).toFixed(1)}`; return d + `L${(b / 24) * 240} 200Z`; };
    q('.c0').setAttribute('d', curve(0, 24)); q('.cs').setAttribute('d', `M0 ${176 - SAFE * 26}H240`);
    let hour = 11, want = 13.4, shown = '';
    const wave = (y, amp, len, ph) => { let d = `M-20 820V${y}`; for (let x = -20; x <= 1420; x += 40) d += `L${x} ${(y + Math.sin(x / len + ph) * amp + Math.sin(x / (len * .43) - ph * 1.6) * amp * .4).toFixed(1)}`; return d + 'V820Z'; };
    whileSeen(el, (t) => {
      hour += (want - hour) * (calm ? 1 : .11);
      const h = clamp(hour, 0, 23.98), s = t / 1000; let i = 0; while (K[i + 1][0] <= h) i++;
      const f = (h - K[i][0]) / (K[i + 1][0] - K[i][0]), c = (n) => mix(K[i][n], K[i + 1][n], f);
      q('.k1').setAttribute('stop-color', c(1)); q('.k2').setAttribute('stop-color', c(2)); q('.s1').setAttribute('stop-color', c(3)); q('.s2').setAttribute('stop-color', c(4));
      const day = clamp(Math.sin(((h - 6) / 13.6) * Math.PI), -1, 1), up = h > 5.9 && h < 19.9;
      const a = up ? (h - 5.9) / 14 : ((h < 12 ? h + 24 : h) - 19.9) / 10;
      N.sun.setAttribute('cx', innerWidth <= 760 ? lerp(400, 600, a) : lerp(800, 1360, a)); N.sun.setAttribute('cy', 430 - Math.sin(a * Math.PI) * 330); N.sun.setAttribute('fill', c(5)); N.sun.setAttribute('r', up ? 58 : 36);
      N.stars.setAttribute('opacity', clamp(-day * 2.2, 0, .9).toFixed(2));
      N.l2.setAttribute('fill', mix(K[i][2], K[i][4], .42)); N.l1.setAttribute('fill', mix(K[i][3], K[i][4], .6));
      const L = level(h), y = 270 + (6.5 - L) * 62;
      const hz = 412 + (y - 480) * .12;
      N.w1.setAttribute('d', wave(hz, 1.6, 60, s * .5)); N.w1.setAttribute('fill', c(3));
      N.w2.setAttribute('d', wave(lerp(hz, y, .5), 5, 84, s * .8 + 2)); N.w2.setAttribute('fill', mix(K[i][3], K[i][4], .45));
      N.w3.setAttribute('d', wave(y, 9, 110, s * 1.1));
      let g = ''; const sx = +N.sun.getAttribute('cx'); for (let k = 0; k < 7; k++) { const w = 20 + k * 13 + Math.sin(s * 2 + k) * 10; g += `M${sx - w} ${hz + 10 + k * 11}h${w * 2}`; } N.gl.setAttribute('d', up ? g : ''); N.gl.setAttribute('stroke', c(5));
      let fo = 'M-20 ' + (y + 5); for (let x = -20; x <= 340; x += 20) fo += `L${x} ${(y + 4 + Math.sin(x / 110 + s * 1.1) * 9 + Math.sin(x / 47 - s * 1.76) * 3.6).toFixed(1)}`; N.foam.setAttribute('d', fo);
      N.weed.setAttribute('y', 262 + (6.5 - 5.6) * 62);
      const ok = L >= SAFE && h > 6 && h < 20.2;
      const px = 520, py = y + Math.sin(px / 110 + s * 1.1) * 9 - 8;
      N.sw.setAttribute('transform', `translate(${px} ${py + (ok ? 0 : 360)}) rotate(${Math.sin(s * 1.3) * 5})`); N.arm.setAttribute('transform', `rotate(${Math.sin(s * 2.2) * 24} -20 4)`);
      const key = clock(h) + L.toFixed(1);
      if (key !== shown) {
        shown = key; const rising = slope(h) > 0;
        let n = h; while (n < h + 14 && slope(n) > 0 === rising) n += .02;
        let e = h; if (ok) while (level(e) >= SAFE && e < 20.2) e += .02; else while (!(level(e) >= SAFE && e % 24 > 6 && e % 24 < 20.2) && e < h + 26) e += .02;
        N.m.textContent = L.toFixed(1) + 'm'; N.s.textContent = `${clock(h)}, ${rising ? 'rising' : 'falling'} until ${clock(n)}`; N.t.textContent = clock(h);
        N.v.textContent = ok ? 'Get in. It is lovely.' : h <= 6 || h >= 20.2 ? 'Too dark. Go to bed.' : 'Not yet. Mostly mud.';
        N.u.textContent = ok ? `Deep enough at the steps until ${clock(e)}.` : `Next good window opens at ${clock(e)}.`;
        q('.c1').setAttribute('d', curve(0, Math.max(.25, Math.round(h * 4) / 4)));
        el.setAttribute('aria-valuenow', h.toFixed(1)); el.setAttribute('aria-valuetext', `${clock(h)}, ${L.toFixed(1)} metres`);
      }
    });
    let sx0 = 0, h0 = 0;
    dragX(el, (e, first) => { if (first) { sx0 = e.clientX; h0 = want; } want = clamp(h0 + ((e.clientX - sx0) / el.clientWidth) * 20, 0, 23.9); }, used);
    el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 24);
    slider(el, 'Time of day', () => want, (v) => { want = clamp(v, 0, 23.9); used(); }, .5);
  }

  /* ------------------------------ Nightbus ------------------------------ */
  function bus(el, used) {
    el.classList.add('bus');
    const R = [
      { id: 'N3', c: '#ffc928', ink: '#10163a', d: 'M-40 150H170Q200 150 221 171L379 329Q400 350 430 350H840', n: 3, loop: 26 },
      { id: 'N8', c: '#ffffff', ink: '#10163a', d: 'M600 -40V120Q600 150 579 171L271 479Q250 500 250 530V1250', n: 2, loop: 31 },
      { id: 'N21', c: '#f8a5c8', ink: '#10163a', d: 'M-40 420H90Q120 420 141 441L199 499Q220 520 250 520H510Q540 520 561 499L840 220', n: 3, loop: 22 },
    ];
    const S = [['Foundry Gate', 120, 150, 'middle', 10, 46], ['Mill Lane', 400, 350, 'end', -34, 8], ['Observatory', 600, 60, 'end', -28, 7], ['Ropewalk', 250, 520, 'end', -30, 44], ["Night Market", 661, 399, "end", -28, 12], ['Tannery', 60, 420, 'start', -14, -28], ["Last Orders", 712, 350, "end", 6, -30]];
    el.innerHTML = `
      <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMin slice">
        <g fill="none" stroke="#1a37bd" stroke-width="58" stroke-linejoin="round">${R.map((r) => `<path d="${r.d}" transform="translate(9 13)"/>`).join('')}</g>
        <g fill="none" stroke-width="20" stroke-linejoin="round">${R.map((r) => `<path class="r" d="${r.d}" stroke="${r.c}"/>`).join('')}</g>
        <g>${S.map((s, i) => `<g class="stop" data-i="${i}" tabindex="0" role="button" aria-label="${s[0]}" transform="translate(${s[1]} ${s[2]})"><circle r="44" fill="transparent"/><circle class="ring" r="0" fill="none" stroke="#fff" stroke-width="4"/><circle class="dot" r="11" fill="#10163a" stroke="#fff" stroke-width="5"/><text x="${s[4]}" y="${s[5]}" text-anchor="${s[3]}">${s[0]}</text></g>`).join('')}</g>
        <g class="buses">${R.map((r) => Array.from({ length: r.n }, () => `<g class="b"><rect x="-31" y="-16" width="62" height="35" rx="9" fill="#0b1550" opacity=".45" transform="translate(4 7)"/><rect x="-31" y="-17" width="62" height="34" rx="9" fill="#10163a"/><rect x="-31" y="-17" width="62" height="34" rx="9" fill="none" stroke="${r.c}" stroke-width="3"/><path d="M27-10v20" stroke="#fff6c9" stroke-width="5" stroke-linecap="round"/><text x="-4" y="6.500" text-anchor="middle" font-family="Mona Sans, Arial" font-size="18" font-weight="750" fill="${r.c}">${r.id}</text></g>`).join('')).join('')}</g>
      </svg>
      <div class="board" aria-live="off"><div><div class="where"></div><div class="mins"></div></div><ul></ul></div>`;
    const paths = [...el.querySelectorAll('.r')], stops = [...el.querySelectorAll('.stop')], marks = [...el.querySelectorAll('.b')];
    R.forEach((r, i) => {
      r.p = paths[i]; r.len = r.p.getTotalLength();
      r.at = S.map((s) => { let best = 1e9, bl = 0; for (let l = 0; l <= r.len; l += 6) { const p = r.p.getPointAtLength(l), d = Math.hypot(p.x - s[1], p.y - s[2]); if (d < best) { best = d; bl = l; } } return best < 14 ? bl / r.len : null; });
    });
    let sel = 1, last = '';
    const pick = (i) => { sel = i; last = ''; stops.forEach((s, k) => { s.querySelector('.ring').setAttribute('r', k === i ? 24 : 0); s.querySelector('.dot').setAttribute('fill', k === i ? '#fff' : '#10163a'); }); };
    stops.forEach((s, i) => { s.addEventListener('click', () => { pick(i); used(); }); s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); used(); } }); });
    pick(1);
    whileSeen(el, (t) => {
      let k = 0; const due = [];
      R.forEach((r, ri) => { for (let b = 0; b < r.n; b++) {
        const u = (t / 1000 / (r.loop * 3.4) + b / r.n + ri * .17) % 1, p = r.p.getPointAtLength(u * r.len), p2 = r.p.getPointAtLength(Math.min(r.len, u * r.len + 3));
        let a = (Math.atan2(p2.y - p.y, p2.x - p.x) * 180) / Math.PI; const g = marks[k++]; g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)})`);
        g.querySelector('text').setAttribute('transform', Math.abs(a) > 90 ? 'rotate(180)' : '');
        if (r.at[sel] != null) due.push([r, ((r.at[sel] - u + 1) % 1) * r.loop]);
      } });
      due.sort((x, y) => x[1] - y[1]);
      const txt = (m) => (m < .6 ? 'Now' : Math.ceil(m)), key = sel + due.slice(0, 4).map((d) => d[0].id + txt(d[1])).join();
      if (key === last) return; last = key;
      el.querySelector('.where').innerHTML = `<span class="route" style="background:${due[0][0].c};color:${due[0][0].ink};box-shadow:inset 0 0 0 1.5px #10163a">${due[0][0].id}</span>${S[sel][0]}`;
      const m = txt(due[0][1]); el.querySelector('.mins').innerHTML = m === 'Now' ? 'Now' : `${m}<small>min</small>`;
      el.querySelector('.board ul').innerHTML = due.slice(1, 4).map(([r, x]) => `<li><span><span class="route" style="background:${r.c};color:${r.ink};box-shadow:inset 0 0 0 1.5px #10163a">${r.id}</span></span><span>${txt(x)}${txt(x) === 'Now' ? '' : ' min'}</span></li>`).join('');
    });
  }

  /* ------------------------------ Halfpint ------------------------------ */
  function pan(el, used) {
    el.classList.add('pan');
    const spots = { 1: [[-52, 14], [62, -30]], 2: [[-82, -54], [74, -76], [-64, 80], [86, 62]], 3: [[-98, -48], [6, -112], [106, -44], [-62, 74], [58, 82], [4, -10]], 4: [[-112, -30], [-46, -112], [58, -110], [116, -24], [82, 78], [-10, 112], [-94, 72], [2, 0]] };
    const egg = (i) => { const w = ['M-46-6C-50-34-24-50 2-46c30 4 52 18 48 44-4 28-18 48-46 46C-26 42-42 22-46-6z', 'M-48 6c-4-30 14-52 42-52 26 0 56 12 54 40-2 26-22 52-48 50C-30 42-45 30-48 6z'][i % 2];
      return `<g class="egg" style="opacity:0"><path d="${w}" transform="translate(3 6)" fill="#7a1406" opacity=".45"/><path d="${w}" fill="#fffaf0"/><path d="${w}" transform="scale(.86)" fill="#fff" /><circle r="20" cx="3" cy="4" fill="#d97706" opacity=".35"/><circle r="19" cx="1" fill="#ffab1a"/><path d="M-11-6c3-7 10-9 15-7" stroke="#fff" stroke-width="4.500" stroke-linecap="round" fill="none" opacity=".9"/></g>`; };
    const seed = (n) => ((Math.sin(n * 91.7) * 43758.5) % 1 + 1) % 1;
    const bits = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 22 + Math.sqrt(i / 26) * 146; return `<ellipse cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" rx="${(12 + seed(i) * 15).toFixed(1)}" ry="${(9 + seed(i + 9) * 9).toFixed(1)}" transform="rotate(${(seed(i + 3) * 180).toFixed(0)} ${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)})" fill="${['#f0512b', '#c92a10', '#e8411f'][i % 3]}"/>`; }).join('');
    const herbs = Array.from({ length: 22 }, (_, i) => { const a = i * 2.17 + 1, r = 26 + seed(i + 40) * 138; return `<path d="M0 0c4-9 14-11 19-5-3 8-12 11-19 5z" transform="translate(${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}) rotate(${(seed(i) * 360).toFixed(0)}) scale(${(.8 + seed(i + 5) * .7).toFixed(2)})" fill="${i % 2 ? '#2f7d32' : '#46a049'}"/>`; }).join('');
    el.innerHTML = `
      <svg viewBox="-300 -300 600 600" aria-hidden="true">
        <defs>
          <radialGradient id="iron" cx=".38" cy=".3" r=".8"><stop stop-color="#4a4a50"/><stop offset="1" stop-color="#17171a"/></radialGradient>
          <radialGradient id="sauce" cx=".4" cy=".35" r=".75"><stop stop-color="#ee4a24"/><stop offset="1" stop-color="#b92009"/></radialGradient>
          <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c98a4b"/><stop offset="1" stop-color="#8a5423"/></linearGradient>
        </defs>
        <g class="body">
          <g transform="translate(26 40)" fill="#b97b00" opacity=".55"><circle r="226"/><rect x="196" y="-27" width="330" height="54" rx="27" transform="rotate(-24)"/></g>
          <g transform="rotate(-24)"><rect x="196" y="-24" width="110" height="48" rx="12" fill="#222226"/><rect x="286" y="-27" width="240" height="54" rx="27" fill="url(#wood)"/><rect x="300" y="-20" width="206" height="9" rx="4.500" fill="#fff" opacity=".28"/><circle cx="496" cy="2" r="9" fill="#5e3512"/></g>
          <circle r="226" fill="url(#iron)"/><circle r="217" fill="none" stroke="#7d7d86" stroke-width="3" opacity=".7"/><circle r="198" fill="#101012"/>
          <circle r="188" fill="url(#sauce)"/>${bits}<g class="eggs">${Array.from({ length: 8 }, (_, i) => egg(i)).join('')}</g>${herbs}
          <path d="M-150-104A184 184 0 0 1-30-181" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".3"/>
        </g>
      </svg>
      <div class="recipe">
        <div class="stepper"><button type="button" aria-label="One fewer person"><svg viewBox="0 0 20 20"><path d="M4 10h12"/></svg></button><output aria-live="polite"></output><button type="button" aria-label="One more person"><svg viewBox="0 0 20 20"><path d="M4 10h12M10 4v12"/></svg></button></div>
        <div><div class="t"></div><ul></ul></div>
      </div>`;
    const eggs = [...el.querySelectorAll('.egg')], body = el.querySelector('.body'), [less, more] = el.querySelectorAll('.stepper button');
    body.style.cssText = 'transition:transform .8s cubic-bezier(.3,1.4,.5,1)';
    const frac = (v) => { const w = Math.floor(v), f = v - w; return (w || (f ? '' : 0)) + ({ .5: '½', .25: '¼', .75: '¾' }[f] || ''); };
    let n = 1;
    const draw = () => {
      el.querySelector('output').textContent = n; less.disabled = n === 1; more.disabled = n === 4;
      el.querySelector('.t').textContent = `Shakshuka for ${['one', 'two', 'three', 'four'][n - 1]}, ${18 + n * 3} minutes`;
      el.querySelector('.recipe ul').innerHTML = [['Eggs', n * 2], ['Tinned tomatoes', n * 200 + ' g'], ['Onion', frac(n / 2)], ['Garlic', n === 1 ? '1 clove' : n + ' cloves'], ['Cumin', frac(n / 2) + ' tsp']].map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('');
      body.style.transform = `scale(${[.8, .9, .97, 1.04][n - 1]}) rotate(${(n - 1) * 9}deg)`;
      eggs.forEach((g, i) => { const s = spots[n][i]; g.style.opacity = s ? 1 : 0; g.style.transform = s ? `translate(${s[0]}px, ${s[1]}px) rotate(${i * 47}deg) scale(${n > 2 ? .92 : 1.12})` : 'scale(.2)'; g.style.transitionDelay = s ? i * 35 + 'ms' : '0ms'; });
    };
    less.addEventListener('click', () => { n = Math.max(1, n - 1); draw(); used(); }); more.addEventListener('click', () => { n = Math.min(4, n + 1); draw(); used(); }); draw();
  }

  /* ------------------------------ Evens ------------------------------ */
  function split(el, used) {
    el.classList.add('split'); const BILL = 84.6;
    el.innerHTML = `<div class="half one"><div class="sum"></div><div class="who"></div></div><div class="half two"><div class="bill">Dinner, Thursday<br>€${BILL.toFixed(2)}</div><div class="sum"></div><div class="who"></div></div><div class="grip"></div>`;
    const grip = el.querySelector('.grip'), [s1, s2] = el.querySelectorAll('.sum'), [w1, w2] = el.querySelectorAll('.who');
    let v = 50, want = 62, touched = false;
    const show = () => {
      const a = Math.round(BILL * v) / 100; el.style.setProperty('--s', v.toFixed(2)); s1.textContent = '€' + a.toFixed(2); s2.textContent = '€' + (BILL - a).toFixed(2);
      const p = Math.round(v); w1.innerHTML = `Mira<br>brings home ${p}%`; w2.innerHTML = `Jonas<br>brings home ${100 - p}%`;
      grip.setAttribute('aria-valuenow', p); grip.setAttribute('aria-valuetext', `Mira pays ${a.toFixed(2)} euros`);
      const w = el.clientWidth, fit = (q) => Math.min(Math.max(0, w * q / 100 - 54) / 3.02, el.clientHeight * .5) + "px"; s1.style.fontSize = fit(v); s2.style.fontSize = fit(100 - v);
      s1.style.opacity = clamp((v - 14) / 10, 0, 1); s2.style.opacity = clamp((86 - v) / 10, 0, 1);
    };
    new ResizeObserver(show).observe(el);
    whileSeen(el, () => { if (Math.abs(want - v) > .02) { v += (want - v) * (calm ? 1 : touched ? .3 : .05); show(); } }); show();
    const set = (x) => { const lo = Math.max(8, 10600 / el.clientWidth); want = clamp(x, lo, 100 - lo); touched = true; if (calm) { v = want; show(); } };
    dragX(el, (e) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); }, used);
    grip.setAttribute('aria-valuemin', 8); grip.setAttribute('aria-valuemax', 92); slider(grip, "Mira's share of income", () => want, (x) => { set(x); used(); }, 2);
  }

  return { tide, bus, pan, split };
})();
