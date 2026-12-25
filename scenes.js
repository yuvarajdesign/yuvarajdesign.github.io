/* Bigger set pieces for the Clinic and Prize pool pages.
   WORLDS gets new playable pieces; SCENES gets new kinds of chapter, each with its markup and its wiring. */
(() => {
  const W = window.WORLDS, { calm, clamp, whileSeen, onceSeen, drag, slider } = W.help, { pic, dev } = W;
  const $$ = (s, el) => [...el.querySelectorAll(s)], q = (s) => s.replace(/"/g, '&quot;');

  /* ------------------ a camera over one big screen ------------------ */
  const scr = (n, alt, at, cls = '') => `<div class="scr ${cls}" data-cam="${(at || [0, 0, 1, 1]).join()}">${pic(n, q(alt), 'on')}</div>`;
  const aim = (box, img, [x, y, w, h]) => {
    const bw = box.clientWidth, bh = box.clientHeight, ih = bw * img.getAttribute('height') / img.getAttribute('width'); if (!bw) return;
    const s = Math.max(Math.min(1 / w, bh / (h * ih)), Math.min(1, bh / ih)), iw = bw * s, hh = ih * s;
    const tx = iw <= bw ? (bw - iw) / 2 : clamp(bw / 2 - (x + w / 2) * iw, bw - iw, 0), ty = hh <= bh ? (bh - hh) / 2 : clamp(bh / 2 - (y + h / 2) * hh, bh - hh, 0);
    img.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
  };
  const still = (root) => $$('[data-cam]', root).forEach((b) => { const go = () => aim(b, b.querySelector('img'), b.dataset.cam.split(',').map(Number)); new ResizeObserver(go).observe(b); go(); });

  /* ------------------ Clinic: carry one order through five pairs of hands ------------------ */
  W.relay = (el, used) => {
    el.classList.add('relay');
    const R = [
      ['Admin', 'Pending admin', 'Reads it first, and works out who it needs.', 'admin-overview', 1],
      ['Doctor', 'Waiting for prescription', 'Writes the prescription, if there isn’t one.', 'doc-home'],
      ['Clinic', 'Clinic pending', 'Packs it, and picks a driver.', 'desk-online', 1],
      ['Rider', 'Out for delivery', 'Finds the right door.', 'rider-home'],
      ['Customer', 'Delivered', 'Opens it, and gets on with the evening.', 'clinic-track'],
    ], last = R.length - 1;
    el.innerHTML = `<div class="belt">${R.map(([who, , say, n, big], i) => `<div class="stop s${i}"><h3>${who}</h3><p>${say}</p>${big ? `<div class="mon">${pic(n, `${who} portal`)}</div>` : dev(pic(n, `${who} app`))}</div>`).join('')}</div>
      <div class="chit"><div class="top"><b>Order #200194</b><span>Sanita S, 12 items</span></div><strong aria-live="polite"></strong><div class="marks">${R.map(([who]) => `<button type="button" aria-label="Hand it to the ${who.toLowerCase()}"><i></i></button>`).join('')}</div></div>`;
    const belt = el.querySelector('.belt'), chit = el.querySelector('.chit'), word = chit.querySelector('strong'), marks = $$('button', chit), stops = $$('.stop', el);
    let p = 0, want = 0, from = 0, vel = 0, tilt = 0, at = -1, held = false, touched = false;
    const show = () => {
      const w = stops[0].offsetWidth, max = belt.scrollWidth - el.clientWidth; belt.style.transform = `translate3d(${-Math.min(p * w, max + (p - last) * w * .2)}px,0,0)`;
      stops.forEach((s, i) => s.style.setProperty('--o', clamp(i - p, -1, 1).toFixed(3)));
      chit.style.setProperty('--r', tilt.toFixed(2) + 'deg'); const i = clamp(Math.round(p), 0, last);
      if (i !== at) { at = i; word.textContent = R[i][1]; marks.forEach((m, k) => { m.classList.toggle('past', k < i || i === last); m.classList.toggle('here', k === i); m.setAttribute('aria-pressed', k === i); }); }
    };
    const go = (x) => { want = clamp(x, 0, last); touched = true; used(); if (calm) { p = want; show(); } };
    drag(el, { start: (e) => { if (e.target.closest('button')) return false; held = true; from = p; }, move: (e, dx) => { if (!dx) return; const n = clamp(from - dx / (stops[0].offsetWidth * .72), -.12, last + .12); vel = n - want; want = n; touched = true; if (Math.abs(dx) > 6) used(); if (calm) { p = clamp(n, 0, last); show(); } }, end: (e, dx) => { held = false; if (Math.abs(dx) > 5) go(Math.abs(dx) > 45 ? (dx < 0 ? Math.ceil(want - .08) : Math.floor(want + .08)) : Math.round(want)); } });
    marks.forEach((m, i) => m.addEventListener('click', () => go(i)));
    new ResizeObserver(show).observe(el); show();
    if (!calm) {
      whileSeen(el, (dt) => { const d = want - p; if (Math.abs(d) < .0004 && Math.abs(tilt) < .02) return; p += d * Math.min(1, dt * (held ? 22 : 6.500)); tilt += (clamp(d * 13, -9, 9) - tilt) * Math.min(1, dt * 9); show(); });
      onceSeen(el, () => { setTimeout(() => { if (!touched) { want = .3; setTimeout(() => { if (!touched) want = 0; }, 900); } }, 900); }, .5);
    }
  };

  /* ------------------ Clinic: a course that steps down ------------------ */
  W.taper = (el, used) => {
    el.classList.add('taper'); const T = ['Morning', 'Noon', 'Night'];
    let D = [{ q: 2, t: [1, 1, 1], d: 7 }, { q: 1, t: [1, 0, 1], d: 7 }];
    el.innerHTML = '<div class="rx"><div class="doses"></div><button type="button" class="add">+ Tapering dose</button></div><div class="see"><div class="days" aria-hidden="true"></div><div class="paper"><b>Medication prescribed</b><div class="lines" aria-live="polite"></div><p class="sum"></p></div></div>';
    const list = el.querySelector('.doses'), days = el.querySelector('.days'), lines = el.querySelector('.lines'), sum = el.querySelector('.sum'), add = el.querySelector('.add');
    const num = (k, v, l) => `<span class="num"><button type="button" data-k="${k}" data-d="-1" aria-label="Fewer ${l}">−</button><b>${v}</b><button type="button" data-k="${k}" data-d="1" aria-label="More ${l}">+</button></span>`;
    const draw = () => {
      list.innerHTML = D.map((x, i) => `${i ? '<div class="then"><span>THEN</span></div>' : ''}<div class="dose" data-i="${i}"><div class="hd"><span>Dose ${i + 1}</span>${D.length > 1 ? `<button type="button" class="rid" aria-label="Remove dose ${i + 1}">Remove</button>` : ''}</div><div class="ln"><label>Tablets</label>${num('q', x.q, 'tablets')}<label>Days</label>${num('d', x.d, 'days')}</div><div class="tm">${T.map((t, k) => `<button type="button" data-t="${k}" aria-pressed="${!!x.t[k]}">${t}</button>`).join('')}</div></div>`).join('');
      days.innerHTML = D.map((x, i) => { const n = x.q * (x.t[0] + x.t[1] + x.t[2]); return Array.from({ length: x.d }, () => `<span class="d${i}">${'<i></i>'.repeat(n)}</span>`).join(''); }).join('');
      lines.innerHTML = D.map((x, i) => `<p>${i ? '<em>THEN</em>' : ''}Take ${x.q} tablet(s) | ${T.map((t, k) => (x.t[k] ? t : '○')).join(' - ')} | for ${x.d} day(s) | After food</p>`).join('');
      const n = D.reduce((a, x) => a + x.q * x.d * (x.t[0] + x.t[1] + x.t[2]), 0), d = D.reduce((a, x) => a + x.d, 0); sum.textContent = `${n} tablets over ${d} days.`; add.disabled = D.length > 3;
    };
    const keep = (sel) => { draw(); const b = sel && list.querySelector(sel); if (b) b.focus({ preventScroll: true }); };
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; used(); const i = +b.closest('.dose').dataset.i, x = D[i];
      if (b.classList.contains('rid')) { D.splice(i, 1); keep('.rid, .num button'); return; }
      if (b.dataset.t) { const k = +b.dataset.t; if (x.t[k] && x.t[0] + x.t[1] + x.t[2] === 1) return; x.t[k] = x.t[k] ? 0 : 1; keep(`[data-i="${i}"] [data-t="${k}"]`); return; }
      const k = b.dataset.k; x[k] = clamp(x[k] + +b.dataset.d, 1, k === 'q' ? 3 : 10); keep(`[data-i="${i}"] [data-k="${k}"][data-d="${b.dataset.d}"]`);
    });
    add.addEventListener('click', () => { used(); const l = D[D.length - 1], t = l.t[0] + l.t[1] + l.t[2] > 1 ? (l.t[1] && l.t[0] && l.t[2] ? [1, 0, 1] : [0, 0, 1]) : [...l.t]; D.push({ q: Math.max(1, l.q - 1), t, d: 7 }); draw(); });
    draw();
  };

  /* ------------------ Prize pool: get to a hundred, twice ------------------ */
  W.hundred = (el, used) => {
    el.classList.add('hundred'); const goal = [40, 35, 25], N = ['1st', '2nd', '3rd'], old = [55, 20, 10], now = [40, 35, 15];
    el.innerHTML = `<p class="ask">Try to land on 40, 35 and 25. Both ways.</p>
      <div class="h-old"><h4>First idea</h4>${N.map((n, i) => `<div class="r"><span>${n} place</span><div class="rail"><i></i><b></b></div><output></output></div>`).join('')}<p class="say2" aria-live="polite"></p></div>
      <div class="h-new"><h4>Set Reward Distribution</h4><p class="sub">Assign a % of the reward pool to each finishing rank</p><div class="box"><p class="al" aria-live="polite"></p><div class="mt"><i></i></div>${N.map((n, i) => `<div class="r"><span>${n} place</span><span class="num"><button type="button" data-i="${i}" data-d="-1" aria-label="Less for ${n} place">−</button><b></b><button type="button" data-i="${i}" data-d="1" aria-label="More for ${n} place">+</button></span></div>`).join('')}</div><button type="button" class="ok">Proceed with Distribution</button></div>`;
    const A = $$('.h-old .r', el), B = $$('.h-new .r', el), s2 = el.querySelector('.say2'), al = el.querySelector('.al'), mt = el.querySelector('.mt i'), ok = el.querySelector('.ok');
    const sum = (a) => a[0] + a[1] + a[2], hit = (a) => a.every((v, i) => v === goal[i]);
    const draw = () => {
      A.forEach((r, i) => { r.style.setProperty('--v', old[i]); r.querySelector('output').textContent = old[i] + '%'; r.querySelector('b').setAttribute('aria-valuenow', old[i]); });
      const t = sum(old); s2.textContent = hit(old) ? 'You got it. That took a while.' : t === 100 ? 'A hundred, but not the split you wanted.' : t > 100 ? `That adds up to ${t}. Something has to give.` : `That adds up to ${t}. Where is the rest?`;
      const u = 100 - sum(now); B.forEach((r, i) => { r.querySelector('b').textContent = now[i] + '%'; }); mt.style.width = 100 - u + '%';
      al.innerHTML = u ? `<em>${u}% unallocated.</em> Must reach 100% to proceed` : '100% allocated.'; el.classList.toggle('all', !u); ok.disabled = !!u; ok.textContent = 'Proceed with Distribution';
    };
    A.forEach((r, i) => { const rail = r.querySelector('.rail'); const set = (v) => { old[i] = clamp(Math.round(v), 0, 100); used(); draw(); }; drag(rail, { move: (e) => { const b = rail.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); } }); slider(rail.querySelector('b'), `${N[i]} place, slider`, () => old[i], set, 1); });
    $$('.h-new .num button', el).forEach((b) => {
      let t; const i = +b.dataset.i, d = +b.dataset.d, step = () => { const v = clamp(now[i] + d, 0, 100 - (sum(now) - now[i])); if (v !== now[i]) { now[i] = v; used(); draw(); } }, stop = () => clearTimeout(t);
      b.addEventListener('pointerdown', (e) => { if (e.button) return; step(); let w = 380; const again = () => { step(); w = 70; t = setTimeout(again, w); }; t = setTimeout(again, w); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => b.addEventListener(n, stop)); b.addEventListener('click', (e) => { if (!e.detail) step(); }); b.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    ok.addEventListener('click', () => { ok.textContent = 'Saved'; }); draw();
  };

  /* ------------------ Prize pool: where you stand ------------------ */
  W.rank = (el, used) => {
    el.classList.add('rank'); const N = 73, prize = (r) => (r === 1 ? 16480 : r === 2 ? 14420 : r === 3 ? 8000 : r < 8 ? 180 : 0), col = (r) => ['#ffc53d', '#d5cdf6', '#ff8b4a'][r - 1] || (r < 8 ? '#fa2a75' : '#ffffff');
    el.innerHTML = `<div class="peek" data-travel>${pic('prize-mine', 'The page of a running contest, seen from fourteenth place')}</div>
      <div class="me14"><strong></strong><div class="lilac"><span>YOUR POSITION</span><b></b><em aria-live="polite"></em></div></div>
      <div class="field"><div class="bars2">${Array.from({ length: N }, (_, k) => { const r = N - k; return `<i class="${r < 4 ? 'm' + r : r < 8 ? 'm4' : ''}"></i>`; }).join('')}</div><div class="you"><span></span></div><p><span>73rd</span><span>7th, the last paid place</span><span>1st</span></p></div>`;
    const big = el.querySelector('strong'), b = el.querySelector('.lilac b'), em = el.querySelector('.lilac em'), you = el.querySelector('.you'), field = el.querySelector('.field'), bars = $$('.bars2 i', el); let r = 0;
    const set = (v) => { v = clamp(Math.round(v), 1, N); if (v === r) return; r = v; big.textContent = b.textContent = '#' + r; el.style.setProperty('--c', col(r)); you.style.left = (N - r + .5) / N * 100 + '%'; const m = prize(r); em.textContent = m ? `Eligible for ${m.toLocaleString('en-US')}` : 'Not eligible for any rewards yet'; bars.forEach((x, k) => x.classList.toggle('at', N - k === r)); you.setAttribute('aria-valuetext', `Number ${r}. ${em.textContent}`); you.setAttribute('aria-valuenow', N + 1 - r); };
    drag(field, { move: (e) => { const x = field.querySelector('.bars2').getBoundingClientRect(); used(); set(N - (e.clientX - x.left) / x.width * N + .5); } });
    slider(you, 'Your position in the contest', () => N + 1 - r, (v) => { used(); set(N + 1 - v); }, 1, 1, N); set(14);
  };

  /* ------------------ kinds of chapter ------------------ */
  const words = (c) => `<div class="say-it"><h2>${c.h}</h2>${(c.p || []).map((p) => `<p>${p}</p>`).join('')}</div>`;
  const now = (els, i, c = 'on') => els.forEach((x, k) => x.classList.toggle(c, k === i));
  const SCENES = window.SCENES = { still };

  /* one big screen, a camera, and words that move it */
  SCENES.tour = {
    html: (c) => { const names = [...new Set(c.steps.map((s) => s[0]))]; return `${words(c)}<div class="tourin"><div class="hold"><div class="scr" aria-hidden="true">${names.map((n, i) => pic(n, '', i ? '' : 'on')).join('')}</div></div><ol>${c.steps.map(([n, at, h, t], i) => `<li${i ? '' : ' class="on"'} data-n="${names.indexOf(n)}" data-at="${at}">${scr(n, h, at, 'mini')}<h3>${h}</h3><p>${t}</p></li>`).join('')}</ol></div>`; },
    run: (sec) => {
      const box = sec.querySelector('.hold .scr'), im = $$('img', box), li = $$('ol > li', sec); let cur = 0;
      const go = () => { const l = li[cur], at = l.dataset.at.split(',').map(Number), n = +l.dataset.n; im.forEach((m, k) => { aim(box, m, at); m.classList.toggle('on', k === n); }); now(li, cur); };
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { cur = li.indexOf(e.target); go(); } }), { rootMargin: '-46% 0px -46% 0px' }); li.forEach((l) => io.observe(l)); new ResizeObserver(go).observe(box);
    },
  };

  /* a stage that stays put while the page scrolls: screens pile up, and the receipt gets longer */
  SCENES.launch = {
    html: (c) => `${words(c)}<div class="launchin" style="--n:${c.steps.length}"><div class="stage"><div class="pile2">${c.steps.map(([n, at, h]) => scr(n, h, at)).join('')}</div><div class="lines2">${c.steps.map(([, , h, t]) => `<div><h3>${h}</h3><p>${t}</p></div>`).join('')}</div><div class="slip2"><div class="in"><b>Your campaign</b>${c.steps.map(([, , , , rows], i) => rows.map(([k, v]) => `<div class="rw" data-i="${i}"><div><span>${k}</span><em>${v}</em></div></div>`).join('')).join('')}<div class="live">Live</div></div></div></div></div>`,
    run: (sec) => {
      const L = sec.querySelector('.launchin'), sc = $$('.pile2 .scr', L), tx = $$('.lines2 > div', L), rw = $$('.rw', L), n = sc.length; let cur = -1;
      const tick = () => { const r = L.getBoundingClientRect(), i = clamp(Math.floor(-r.top / (r.height - innerHeight) * n), 0, n - 1); if (i === cur) return; cur = i; now(tx, i); sc.forEach((s, k) => { s.dataset.s = k < i ? 'past' : k === i ? 'now' : 'next'; s.style.setProperty('--b', i - k); }); rw.forEach((x) => x.classList.toggle('on', +x.dataset.i <= i)); L.classList.toggle('sealed', i === n - 1); };
      addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
    },
  };

  /* two people, two screens, one piece of information */
  SCENES.twin = { html: (c) => `${words(c)}<div class="both"><figure class="fa">${scr(...c.a)}<figcaption>${c.a[1]}</figcaption></figure><figure class="fb">${dev(pic(c.b[0], q(c.b[1])))}<figcaption>${c.b[1]}</figcaption></figure></div>` };

  /* two doors: lean on one and it opens */
  SCENES.doors = {
    html: (c) => `${words(c)}<div class="doorsin">${c.doors.map((d, i) => `<div class="door ${d.cls}${i ? '' : ' on'}"><button type="button" aria-expanded="${!i}">${d.h}</button><p>${d.p}</p><div class="view">${pic(d.img, d.h.replace('<br>', ' '), 'full')}${d.card ? scr(d.card[0], d.card[1], d.card[2], 'card') : ''}</div></div>`).join('')}</div>`,
    run: (sec) => { const D = $$('.door', sec), open = (i) => { now(D, i); D.forEach((d, k) => d.querySelector('button').setAttribute('aria-expanded', k === i)); }; D.forEach((d, i) => { d.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(i); }); d.addEventListener('click', () => open(i)); d.querySelector('button').addEventListener('focus', () => open(i)); }); },
  };

  /* two screens leaning on each other; touch the one behind and it comes forward */
  SCENES.lean = {
    html: (c) => `<div class="leaning">${words(c)}<div class="cards2">${c.imgs.map(([n, t], i) => `<button type="button" class="${i ? '' : 'on'}" aria-pressed="${!i}" aria-label="${q(t)}, bring forward">${pic(n, '')}</button>`).join('')}</div><p class="cap3" aria-live="polite">${c.imgs[0][1]}</p></div>`,
    run: (sec, c) => { const B = $$('.cards2 button', sec), cap = sec.querySelector('.cap3'), go = (i) => { now(B, i); B.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); cap.textContent = c.imgs[i][1]; }; B.forEach((b, i) => b.addEventListener('click', () => go(b.classList.contains('on') ? 1 - i : i))); },
  };
})();
