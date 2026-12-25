/* Paper: the stand, the brochure and the cards.
   The stand was modelled and lit in Blender and is served as a set of frames you turn through.
   The brochure and the cards are real sheets: paper that bends, folds on its own creases and casts a shadow.
   Everything loads when you get near it, draws only when it moves, and picks its image size from your screen. */
(() => {
  const W = window.WORLDS, { calm, clamp, whileSeen, drag, slider } = W.help;
  const near = (el, fn, m = '120%') => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: m }); io.observe(el); };
  // the heavy pieces are made ready one after another while the page is idle, so nothing has to be built as you scroll up to it
  const line = []; let busy = false, stir = 0; addEventListener('scroll', () => (stir = performance.now()), { passive: true });
  const breath = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1200 }) : setTimeout(r, 90)));
  const calmly = async () => { do await breath(); while (performance.now() - stir < 300); };
  const work = async () => { if (busy) return; busy = true; while (line.length) { await calmly(); await line.shift()(); } busy = false; };
  const soon = (el, fn) => { let did = null; const go = () => (did = did || fn()); near(el, go, '60%'); if (!small() && !(navigator.connection && navigator.connection.saveData)) line.push(go); };
  addEventListener('load', () => setTimeout(work, 3500));
  const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, lerp = (a, b, t) => a + (b - a) * t;
  const small = () => innerWidth <= 760;

  /* ------------------ the printed walls, flat ------------------ */
  const finger = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  const WALL = [['left', 'What we’ve built', 'Left wall: what the company has built, eight projects with pictures'], ['back', 'The main wall', 'Back wall: CTO-grade thinking, startup-grade speed, with industries, products and work'], ['right', 'Industries', 'Right wall: the regions and twelve industries served, above a globe']].map(([n, title, alt], i) => ({ title, alt, small: `work/stand/wall-${n}-s.webp`, big: `work/stand/wall-${n}.webp`, ratio: i === 1 ? 3016 / 2735 : 1666 / 2414.3, got: {} }));
  const look = (w, big) => { if (!w[big]) { const im = new Image(); im.src = big ? w.big : w.small; w[big] = im.decode().then(() => { w.got[big] = im; }).catch((e) => { delete w[big]; throw e; }); if (!big) w[big].catch(() => {}); } return w[big]; };
  const turned = (q) => q.reduce((s, p, i) => { const n = q[(i + 1) % q.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0);
  const inside = (q, x, y) => { let s = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length], c = (n[0] - p[0]) * (y - p[1]) - (n[1] - p[1]) * (x - p[0]); if (c) { if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } } return true; };
  // where a point of the photograph lies on the flat sheet
  const flatten = ([[x0, y0], [x1, y1], [x2, y2], [x3, y3]], x, y) => {
    const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, D = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D;
    const A = x1 - x0 + g * x1, B = x3 - x0 + h * x3, C = x0, E = y1 - y0 + g * y1, F = y3 - y0 + h * y3, G = y0, a = A - g * x, b = B - h * x, c = x - C, d = E - g * y, e = F - h * y, f = y - G, k = a * e - b * d;
    return [(c * e - b * f) / k, (a * f - c * d) / k];
  };

  /* one wall at a time, filling the window: drag to move, scroll or pinch to come closer */
  let sheet; const walls = (n) => (sheet = sheet || makeSheet())(n);
  function makeSheet() {
    const d = document.createElement('dialog'); d.className = 'walls'; d.setAttribute('aria-label', 'The printed walls of the stand'); d.setAttribute('data-lenis-prevent', '');
    d.innerHTML = `<div class="stage"><img alt="" draggable="false"></div><div class="rail"><div class="tabs">${WALL.map((w) => `<button type="button">${w.title}</button>`).join('')}</div><div class="nearer"><button type="button" data-by="0.625" aria-label="Further away"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg></button><button type="button" data-by="1.6" aria-label="Closer"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg></button></div></div><button type="button" class="shut">Close</button>`; document.body.append(d);
    const st = d.querySelector('.stage'), im = st.querySelector('img'), tabs = [...d.querySelectorAll('.tabs button')], MAX = 4; let i = 1, z = 1, x = 0, y = 0, tz = 1, tx = 0, ty = 0, raf = 0, from = null;
    const base = () => { const w = WALL[i], b = st.clientWidth, h = st.clientHeight, px = b < 760 ? 16 : 40, H = Math.min(h - (b < 760 ? 150 : 136), (b - px * 2) / w.ratio); return [H * w.ratio, H, b, h - (b < 760 ? 76 : 0)]; };
    const hold = () => { const [w, h, b, c] = base(); tz = clamp(tz, 1, MAX); const mx = Math.max(0, (w * tz - b) / 2 + 40), my = Math.max(0, (h * tz - c) / 2 + 60); tx = clamp(tx, -mx, mx); ty = clamp(ty, -my, my); };
    const put = () => { const [w, h, b, c] = base(); im.style.width = w * z + 'px'; im.style.height = h * z + 'px'; im.style.transform = `translate3d(${((b - w * z) / 2 + x).toFixed(1)}px,${((c - h * z) / 2 + y).toFixed(1)}px,0)`; st.classList.toggle('in', tz > 1.02); };
    const run = () => { const k = calm ? 1 : .2; z += (tz - z) * k; x += (tx - x) * k; y += (ty - y) * k; if (Math.abs(tz - z) < .001 && Math.abs(tx - x) + Math.abs(ty - y) < .2) { z = tz; x = tx; y = ty; raf = 0; } else raf = requestAnimationFrame(run); put(); };
    const go = () => { hold(); if (!raf) raf = requestAnimationFrame(run); };
    // come closer around a point on screen, so what you point at stays put
    const zoom = (by, cx, cy) => { const [, , b, c] = base(), r = st.getBoundingClientRect(), px = (cx ?? r.left + b / 2) - r.left - b / 2, py = (cy ?? r.top + c / 2) - r.top - c / 2, n = clamp(tz * by, 1, MAX), k = n / tz; tx = px - (px - tx) * k; ty = py - (py - ty) * k; tz = n; if (n === 1) tx = ty = 0; go(); };
    const show = (n) => { i = n; const w = WALL[n]; tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === n)); im.alt = w.alt; im.src = w.got[1] ? w.big : w.small; look(w, 1).then(() => { if (i === n) im.src = w.big; }).catch(() => {}); z = tz = 1; x = y = tx = ty = 0; put(); };
    const pts = new Map(); let gap = 0, moved = 0;
    st.addEventListener('pointerdown', (e) => { if (e.button) return; st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; gap = 0; });
    st.addEventListener('pointermove', (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy);
      if (pts.size === 2) { const [q, r] = [...pts.values()], g = Math.hypot(q[0] - r[0], q[1] - r[1]); if (gap) { zoom(g / gap, (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); tx += dx / 2; ty += dy / 2; } gap = g; moved = 99; } else { tx += dx; ty += dy; } go(); if (pts.size === 1) { x = tx; y = ty; } });
    const lift = (e) => { if (!pts.delete(e.pointerId)) return; gap = 0; if (e.type === 'pointerup' && moved < 7 && !pts.size) { if (e.target === st && !over(e) && tz === 1) return d.close(); tz > 1.02 ? zoom(.01) : zoom(2.6, e.clientX, e.clientY); } };
    const over = (e) => { const r = im.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
    st.addEventListener('pointerup', lift); st.addEventListener('pointercancel', lift);
    d.addEventListener('wheel', (e) => { e.preventDefault(); const dy = e.deltaY * (e.deltaMode === 1 ? 33 : 1); zoom(Math.exp(clamp(-dy, -160, 160) * (e.ctrlKey ? .01 : .0024)), e.clientX, e.clientY); }, { passive: false });
    d.addEventListener('keydown', (e) => { const m = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key]; if (m) { e.preventDefault(); if (tz > 1.02) { tx += m[0]; ty += m[1]; go(); } else if (m[0]) show(clamp(i - Math.sign(m[0]), 0, 2)); } else if (e.key === '+' || e.key === '=') zoom(1.6); else if (e.key === '-') zoom(.625); });
    tabs.forEach((t, k) => t.addEventListener('click', () => show(k))); d.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => zoom(+b.dataset.by))); d.querySelector('.shut').addEventListener('click', () => d.close());
    d.addEventListener('close', () => { window.Glide && Glide.free(); if (from) from.focus({ preventScroll: true }); }); addEventListener('resize', () => { if (d.open) { hold(); z = tz; x = tx; y = ty; put(); } });
    return (n) => { from = document.activeElement; if (from === document.body) from = null; d.showModal(); d.querySelector('.shut').focus({ preventScroll: true }); window.Glide && Glide.hold(); show(n); };
  }

  /* ------------------ the stand ------------------ */
  function booth(el, used) {
    el.classList.add('booth');
    const phone = small(), set = phone ? 'm' : 'w', N = 73, MID = 36, STEP = 1.5;
    el.innerHTML = `<canvas role="img" aria-label="An exhibition stand with three printed walls, a counter and a high table, in a dark hall with other stands around it"></canvas><div class="turn"><i></i></div><div class="lens" aria-hidden="true"><img alt="" draggable="false"><span>Click to open</span></div><button type="button" class="open">See the walls flat</button>`;
    const cv = el.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), knob = el.querySelector('.turn i'), lens = el.querySelector('.lens'), glass = lens.querySelector('img');
    const bmp = new Map(), busy = new Set(), blobs = []; let a = 0, v = 0, want = 0, shown = -1, held = false, touched = false, sharp = null, sharpI = -1, still = 0, live = false, map, fit = null, geo = null;
    const at = (deg) => clamp(Math.round(deg / STEP) + MID, 0, N - 1);
    // the frames travel in bundles: every third one first, the ones between them once you start to turn
    const B = 'work/stand/', index = () => (map = map || fetch(B + 'index.json').then((r) => r.json())), got = {};
    const bundle = (k) => (got[k] = got[k] || (async () => { const m = await index(), b = await (await fetch(`${B}${set}${k}.bin`, { priority: 'low' })).blob(); m[set].forEach(([p, o, n], i) => { if (p === k) blobs[i] = b.slice(o, o + n, 'image/webp'); }); })().catch(() => { delete got[k]; }));
    // the sharp frame you stop on is fetched on its own, as a slice of a bigger file
    const slice = async (i) => { const m = await index(), [p, o, n] = m.x[i], r = await fetch(`${B}x${p}.bin`, { headers: { Range: `bytes=${o}-${o + n - 1}` } }); if (!r.ok) throw 0; const b = await r.blob(); return createImageBitmap(r.status === 206 ? b : b.slice(o, o + n)); };
    // only a handful of frames are ever unpacked at once
    const open = async (i) => { if (!blobs[i] || bmp.has(i) || busy.has(i)) return; busy.add(i); try { const b = await createImageBitmap(blobs[i]); bmp.set(i, b); if (bmp.size > 14) { let far = null, d = -1; for (const k of bmp.keys()) { const q = Math.abs(k - at(a)); if (q > d) { d = q; far = k; } } bmp.get(far).close(); bmp.delete(far); } } catch (e) {} busy.delete(i); };
    const paint = (img, i, sh) => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (w * h || 1))), CW = Math.round(w * d), CH = Math.round(h * d); if (!w) return; if (cv.width !== CW || cv.height !== CH) { cv.width = CW; cv.height = CH; }
      const iw = img.width, ih = img.height, k = Math.max(CW / iw, CH / ih), fy = phone ? .62 : .60; cx.imageSmoothingQuality = 'high'; cx.drawImage(img, (CW - iw * k) / 2, (CH - ih * k) * fy, iw * k, ih * k); fit = [(CW - iw * k) / 2 / d, (CH - ih * k) * fy / d, iw * k / d, ih * k / d]; shown = i; paint.sharp = !!sh; knob.style.transform = `translateX(${((a / 54) * 100).toFixed(1)}%)`; cv.dataset.on = '1';
    };
    const nearest = (i) => { for (let d = 0; d < 9; d++) for (const k of [i - d, i + d]) if (bmp.has(k)) return k; return -1; };
    const rest = async (i) => { if (sharpI === i) return; sharpI = i; try { const im = await slice(i); if (sharpI !== i) return im.close(); if (sharp) sharp.close(); sharp = im; sharp.i = i; if (live && !held && at(a) === i && Math.abs(v) < 1) paint(im, i, true); } catch (e) {} };
    const load = async () => { if (!phone) rest(MID); await bundle(0); await open(MID); if (bmp.has(MID) && !paint.sharp) paint(bmp.get(MID), MID); };
    const fill = () => bundle(1);
    const LIM = 54; let s = 0, lastX = 0, lastT = 0; const gain = () => 74 / el.clientWidth * (phone ? 1.15 : 1);
    const hand = () => { if (!touched) { touched = true; used(); } fill(); };
    drag(el, { start: (e) => { if (e.target.closest('button')) return false; s = a; held = true; v = 0; lastX = e.clientX; lastT = performance.now(); }, move: (e, dx) => { if (Math.abs(dx) < 3) return; hand(); a = want = clamp(s - dx * gain(), -LIM, LIM); const n = performance.now(); if (n > lastT) { v = lerp(v, -(e.clientX - lastX) * gain() / ((n - lastT) / 1000), .4); lastX = e.clientX; lastT = n; } }, end: (e, dx, dy) => { held = false; if (e.type === 'pointerup' && Math.hypot(dx, dy) < 6) { const h = hit(e); if (h) return walls(h.n); } if (performance.now() - lastT > 90) v = 0; want = clamp(a + clamp(v, -160, 160) * .22, -LIM, LIM); want = (at(want) - MID) * STEP; } });
    slider(cv, 'Walk around the stand', () => want, (x) => { hand(); want = clamp(x, -LIM, LIM); want = (at(want) - MID) * STEP; }, 4.5, -LIM, LIM); cv.setAttribute('aria-valuenow', 0);
    near(el, () => { live = true; load(); index().then((m) => { geo = m['g' + set]; }).catch(() => {}); if (!phone && finger()) WALL.forEach((w) => look(w, 0)); });

    /* point at a wall and it comes up close: the print itself, laid over the spot you are pointing at */
    let mouse = null, up = null;
    const hit = (e) => { // which wall is under the pointer, and where on it
      if (!geo || !fit || shown < 0) return null; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - fit[0]) / fit[2], y = (e.clientY - r.top - fit[1]) / fit[3], f = geo[shown];
      if (f.o.some((p) => inside(p, x, y))) return null;
      const all = f.w.map((q, n) => ({ q, n, face: turned(q) > 0 })).filter((w) => inside(w.q, x, y)), h = all.find((w) => !w.face) ? null : all[0]; if (!h) return null;
      const [u, v] = flatten(h.q, x, y); return { n: h.n, u: clamp(u, 0, 1), v: clamp(v, 0, 1), tall: Math.hypot(h.q[3][0] * fit[2] - h.q[0][0] * fit[2], h.q[3][1] * fit[3] - h.q[0][1] * fit[3]) };
    };
    const drop = () => { if (!up) return; up = null; lens.classList.remove('on'); el.classList.remove('close'); };
    const loupe = () => {
      if (!mouse || held || phone) return drop(); const h = hit(mouse); if (!h) return drop();
      if (hello > 0 && hello < 1) { hello = 1; touched = true; want = (at(a) - MID) * STEP; fill(); }
      if (Math.abs(want - a) > .3) return drop();
      const w = WALL[h.n], r = el.getBoundingClientRect(), LW = lens.offsetWidth, LH = lens.offsetHeight, mx = mouse.clientX - r.left, my = mouse.clientY - r.top, H = Math.max(h.tall, 300) * 2.9, B = H * w.ratio;
      const lx = clamp(mx - LW / 2, 12, el.clientWidth - LW - 12), ly = clamp(my - LH / 2, 12, el.clientHeight - LH - 12);
      if (up !== h.n) { up = h.n; const n = h.n; glass.src = w.got[1] ? w.big : w.small; look(w, 1).then(() => { if (up === n) glass.src = w.big; }).catch(() => {}); lens.classList.add('on'); el.classList.add('close'); }
      lens.style.transform = `translate3d(${lx}px,${ly}px,0)`; if (glass.w !== B) { glass.w = B; glass.style.width = B + 'px'; glass.style.height = H + 'px'; } glass.style.transform = `translate3d(${clamp(mx - lx - h.u * B, LW - B, 0).toFixed(1)}px,${clamp(my - ly - h.v * H, LH - H, 0).toFixed(1)}px,0)`;
    };
    el.addEventListener('pointermove', (e) => { mouse = e.pointerType === 'mouse' && !e.target.closest('button') ? e : null; loupe(); }); el.addEventListener('pointerleave', () => { mouse = null; drop(); });
    el.querySelector('.open').addEventListener('click', () => walls(1));
    let hello = 0; // one slow look to each side the first time you arrive, then it waits for you
    whileSeen(el, (dt) => {
      if (!live) return;
      if (!touched && !calm && hello < 1 && blobs[0]) { const r = el.getBoundingClientRect(); if (hello || (r.top < innerHeight * .55 && r.bottom > innerHeight * .5)) { if (!hello) fill(); hello = Math.min(1, hello + dt / 6.5); a = want = Math.sin(smooth(hello) * Math.PI * 2) * -21 * Math.sin(Math.min(1, hello * 1.02) * Math.PI) ** .4; if (hello === 1) a = want = 0; } }
      else if (!held && Math.abs(want - a) > .01) { a = calm ? want : a + (want - a) * Math.min(1, dt * 6.5); if (Math.abs(want - a) < .05) a = want; }
      const i = at(a), moving = held || Math.abs(want - a) > .3 || (hello > 0 && hello < 1); for (let k = 0; k < 5; k++) { open(i - k); open(i + k); }
      still = moving ? 0 : still + dt; if (still > .18 && !(phone && !blobs[i])) { cv.setAttribute('aria-valuenow', Math.round(a)); if (!phone) { if (sharpI !== i) rest(i); else if (sharp && sharp.i === i && !(shown === i && paint.sharp)) paint(sharp, i, true); } }
      loupe();
      const g = nearest(i); if (g >= 0 && shown !== g && !(paint.sharp && shown === i)) paint(bmp.get(g), g);
    });
    const again = () => { shown = -1; paint.sharp = false; }; addEventListener('resize', again); cv.addEventListener('contextrestored', again);
  }

  /* ------------------ a small table for paper ------------------ */
  let three; const lib = () => (three = three || import('three'));
  async function table(el, tilt, shade) {
    const T = await lib(), cv = document.createElement('canvas'); let gl; gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    gl.setClearColor(0, 0); gl.toneMapping = T.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = true; el.prepend(cv);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(19, 1, .5, 60); scene.add(new T.HemisphereLight(0xffffff, 0xf6efe8, 1.14));
    // four lamps side by side make one soft window
    const lamps = [[0, 0], [.62, .1], [.1, .62], [.62, .72]].map(([u, w]) => { const k = new T.DirectionalLight(0xfffdfa, 2.34 / 4); k.at = [-2.7 + u, 2.7 + w]; k.castShadow = true; k.shadow.mapSize.setScalar(small() ? 512 : 1024); k.shadow.camera.near = 1; k.shadow.camera.far = 14; k.shadow.bias = -.0004; k.shadow.normalBias = .004; scene.add(k, k.target); return k; });
    const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: shade, opacity: .34 })); floor.position.z = -.02; floor.receiveShadow = true; scene.add(floor);
    const size = () => { const w = el.clientWidth, h = el.clientHeight, d = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt((small() ? 1.3e6 : 3.2e6) / (w * h || 1)))); if (cv.w === w && cv.h === h && cv.d === d) return false; cv.w = w; cv.h = h; cv.d = d; gl.setPixelRatio(d); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); return true; };
    // look down at the table from the front, far enough back to hold a w by h patch
    const look = (x, y, w, h, pad = 1.16) => { const t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(w / (2 * t * cam.aspect), h * Math.cos(tilt) / (2 * t)) * pad + h * .5 * Math.sin(tilt); cam.position.set(x, y - Math.sin(tilt) * d, Math.cos(tilt) * d); cam.up.set(0, 1, 0); cam.lookAt(x, y, 0); };
    const cover = (x, w, h) => lamps.forEach((k) => { const q = k.shadow.camera; k.position.set(x + k.at[0], k.at[1], 6.2); k.target.position.set(x, 0, 0); q.left = -w; q.right = w; q.top = h; q.bottom = -h; q.updateProjectionMatrix(); });
    // pictures are unpacked off the main thread and handed to the graphics card one per breath
    const load = async (src) => { const im = await createImageBitmap(await (await fetch(src)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const t = new T.Texture(im); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.needsUpdate = true; await breath(); gl.initTexture(t); return t; };
    const ready = async () => { size(); try { await gl.compileAsync(scene, cam); } catch (e) {} await breath(); };
    // if the computer takes its graphics memory back, show the flat version until it returns
    const K = { T, gl, cv, scene, cam, size, look, cover, load, ready, gone: false, out() {}, draw: () => K.gone || gl.render(scene, cam) };
    cv.addEventListener('webglcontextlost', () => { K.gone = true; cv.style.visibility = 'hidden'; K.out(true); }); cv.addEventListener('webglcontextrestored', () => { K.gone = false; cv.style.visibility = ''; K.out(false); });
    return K;
  }

  /* ------------------ the brochure ------------------
     It is not folded in equal thirds. The flap that tucks in is the narrowest panel and the cover is the widest:
     it has to travel around the fold and still land on the far edge, so the closed brochure is one clean rectangle.
     Each crease sits exactly where the artwork changes. */
  const L = 1.156, M = 1.124, R = 1.066, HI = 2.342, SW = L + M + R, CUT = [1114 / 3340, 2260 / 3340];
  function fold(el, used) {
    el.classList.add('fold');
    el.innerHTML = `<div class="hit"></div><div class="keys"><button type="button" class="over">Turn it over</button><div class="eds" role="group" aria-label="Edition">${[1, 2].map((k) => `<button type="button" aria-pressed="${k === 1}" aria-label="${k === 1 ? 'Later' : 'Earlier'} edition"><img src="work/print/fold${k}-cover.webp" width="220" height="467" alt="" loading="lazy" draggable="false"></button>`).join('')}</div></div><p class="flat"></p>`;
    const hit = el.querySelector('.hit'), over = el.querySelector('.over'), eds = [...el.querySelectorAll('.eds button')];
    let t = 0, tv = 0, want = 0, f = 0, wf = 0, ed = 0, s = 0, moved = 0, touched = false, dirty = true, K = null; const suf = small() ? '-s' : '';
    const label = () => { over.disabled = want < .98; over.textContent = wf > .5 ? 'Back to the inside' : 'Turn it over'; hit.setAttribute('aria-valuenow', Math.round(want * 100)); };
    const set = (v) => { want = clamp(v, 0, 1); if (want < .98) wf = 0; if (!touched) { touched = true; used(); } if (calm) { t = want; f = wf; } dirty = true; label(); };
    drag(hit, { start: () => { s = want; moved = 0; }, move: (e, dx) => { moved = Math.max(moved, Math.abs(dx)); if (moved > 4) set(s - dx / (el.clientWidth * (small() ? .8 : .5))); }, end: () => { if (moved <= 4) set(want < .3 ? .5 : want < .98 ? 1 : 0); else if (want > .9) set(1); } });
    slider(hit, 'Unfold the brochure', () => want * 100, (v) => set(v / 100), 10); label();
    over.addEventListener('click', () => { wf = wf > .5 ? 0 : 1; if (calm) f = wf; dirty = true; label(); });
    const pictures = {}; const need = (k) => (pictures[k] = pictures[k] || Promise.all(['in', 'out'].map((n) => K.load(`work/print/fold${k + 1}-${n}${suf}.webp`))));
    eds.forEach((b, k) => b.addEventListener('click', async () => { if (!K || ed === k) return; ed = k; eds.forEach((q, j) => q.setAttribute('aria-pressed', j === k)); const [i, o] = await need(k); if (ed !== k) return; if (!touched) { touched = true; used(); } swap = 1; next = [i, o]; dirty = true; }));
    let swap = 0, next = null, build;
    soon(el, async () => {
      const plain = (on) => { el.classList.toggle('plain', on); el.querySelector('.flat').innerHTML = on ? '<img src="work/print/fold1-in-s.webp" width="1500" height="1052" alt="The inside of the brochure">' : ''; dirty = true; };
      try { K = await table(el, .36, 0x2e2820); K.out = plain; const p = await need(0); build(...p); await K.ready(); frame(0); } catch (e) { plain(true); return; }
      whileSeen(el, frame);
    });
    // the sheet, cut into narrow strips that share one curve
    const xs = []; { const add = (a, b, n, e = 1) => { for (let i = 0; i < n; i++) xs.push(a + (b - a) * (i / n) ** e); }; const A = .032; for (let i = 0; i < 26; i++) xs.push((L - A) * i / 26); add(L - A, L, 10); add(L, L + M, 6); add(L + M, L + M + A, 10); add(L + M + A, SW, 26); xs.push(SW); }
    const n = xs.length, px = new Float32Array(n), pz = new Float32Array(n), nx = new Float32Array(n), nz = new Float32Array(n);
    let group, gi, go, mi, mo;
    build = (ti, to) => {
      const { T, scene } = K; group = new T.Group(); scene.add(group);
      const geo = (back) => { const g = new T.BufferGeometry(), uv = new Float32Array(n * 4), ix = []; for (let i = 0; i < n; i++) { const x = xs[i]; let u = x < L ? x / L * CUT[0] : x < L + M ? CUT[0] + (x - L) / M * (CUT[1] - CUT[0]) : CUT[1] + (x - L - M) / R * (1 - CUT[1]); if (back) { const a = 2252 / 3329, b = 1103 / 3329; u = 1 - (x < L ? x / L * b : x < L + M ? b + (x - L) / M * (a - b) : a + (x - L - M) / R * (1 - a)); } uv.set([u, 1, u, 0], i * 4); if (i < n - 1) { const a = i * 2; back ? ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); return g; };
      const mk = (g, map) => { const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ map, roughness: .5, metalness: 0, specularIntensity: .22, shadowSide: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m; };
      gi = geo(false); go = geo(true); mi = mk(gi, ti); mo = mk(go, to); dirty = true;
    };
    const curve = () => {
      const side = Math.cos(f * Math.PI), tl = smooth(t / .54), tr = smooth((t - .46) / .54), openL = .10 * side, openR = .085 * side;
      const leaf = (from, dir, th, a, len, vel) => { // walk outwards from the crease
        const bow = Math.sin(clamp(th, 0, Math.PI)) * (-.62 * Math.cos(th) - clamp(vel, -5, 5) * .13), rest = Math.abs(th) < .3 ? -th * .9 : 0; let x = px[from], z = pz[from];
        for (let i = from + dir; i >= 0 && i < n; i += dir) { const ds = Math.abs(xs[i] - xs[i - dir]), q = (Math.abs(xs[i] - xs[from]) - ds / 2), ph = th * smooth(q / a) + (bow + rest) * clamp((q - a) / (len - a), 0, 1); x += dir * Math.cos(ph) * ds; z += Math.sin(ph) * ds; px[i] = x; pz[i] = z; nx[i] = -Math.sin(ph) * dir; nz[i] = Math.cos(ph); }
      };
      const iL = xs.indexOf(L), iR = iL + 6; for (let i = iL; i <= iR; i++) { px[i] = xs[i] - L - M / 2; pz[i] = 0; nx[i] = 0; nz[i] = 1; }
      const thR = lerp(Math.PI - .003, openR, tr), thL = lerp(Math.PI - .004, openL, tl); leaf(iR, 1, thR, .014, R, tr > 0 && tr < 1 ? tv * 3 : 0); leaf(iL, -1, thL, .030, L, tl > 0 && tl < 1 ? tv * 3 : 0);
      for (const [g, o] of [[gi, .0012], [go, -.0012]]) { const p = g.attributes.position.array, q = g.attributes.normal.array, sg = Math.sign(o); for (let i = 0; i < n; i++) { const x = px[i] + nx[i] * o, z = pz[i] + nz[i] * o, a = i * 6; p[a] = p[a + 3] = x; p[a + 1] = HI / 2; p[a + 4] = -HI / 2; p[a + 2] = p[a + 5] = z; q[a] = q[a + 3] = nx[i] * sg; q[a + 1] = q[a + 4] = 0; q[a + 2] = q[a + 5] = nz[i] * sg; } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
    };
    let peek = 0;
    const frame = (dt) => {
      if (!mi) return; if (K.size()) dirty = true;
      if (!touched && !calm && want === 0) { const r = el.getBoundingClientRect(); if (r.top < innerHeight * .35 && r.bottom > innerHeight * .6 && (peek += dt) > .5) { want = .2; label(); } }
      if (swap > 0) { swap = Math.max(0, swap - dt * 3.4); if (swap < .5 && next) { mi.material.map = next[0]; mo.material.map = next[1]; next = null; } dirty = true; }
      const go1 = want - t, go2 = wf - f; if (Math.abs(go1) + Math.abs(tv) > .0008) { const n0 = Math.max(1, Math.ceil(dt * 240)); for (let i = 0; i < n0; i++) { tv += ((want - t) * 34 - tv * 11.5) * dt / n0; t = clamp(t + tv * dt / n0, 0, 1); } dirty = true; } else { t = want; tv = 0; }
      if (Math.abs(go2) > .0008) { f += clamp(go2 * 5, -1.5, 1.5) * dt; dirty = true; } else if (f !== wf) { f = wf; dirty = true; }
      if (!dirty) return; dirty = false; curve();
      let a = 1e9, b = -1e9, hz = 0; for (let i = 0; i < n; i++) { hz = Math.max(hz, pz[i]); a = Math.min(a, px[i]); b = Math.max(b, px[i]); }
      const ff = smooth(f), an = ff * Math.PI, mid = (a + b) / 2, out = Math.abs(Math.sin(an)); group.rotation.set(0, 0, 0); group.rotation.y = an; group.position.set(mid * (1 - Math.cos(an)) * 0 - mid * Math.cos(an), 0, out * (b - a) / 2 + (f > .5 ? .004 : 0)); group.rotation.z = lerp(.075, 0, smooth(t * 1.6)) + (swap ? Math.sin(swap * Math.PI) * .12 : 0); if (swap) group.position.z += Math.sin(swap * Math.PI) * .25; const sq = swap ? 1 - Math.sin(swap * Math.PI) * .10 : 1; group.scale.setScalar(sq);
      K.cover(0, (b - a) / 2 + .45 + hz * .4 + out * .4, HI / 2 + .35 + hz * .35 + out * .35); K.look(0, -.02, (b - a) + .10, HI + .2 + Math.max(0, hz - .12) * .52 + out * .5, small() ? 1.08 : 1.10); K.draw();
    };
  }

  /* ------------------ the cards ------------------ */
  const CARDS = [ // width over height, corner radius, how square the corner is
    { n: 1, r: 1.803, c: .036, k: 2, say: 'Dark card with a gold line' }, { n: 3, r: 1.745, c: 0, k: 2, say: 'Navy card with a ring pattern' }, { n: 4, r: 1.754, c: .105, k: 2.7, say: 'Card with very round corners' }, { n: 5, r: 1.803, c: 0, k: 2, say: 'Dark card listing four services' },
  ];
  const PLACE = { wide: [[-.60, .37, .09, 0], [.58, .33, -.06, 1], [-.57, -.37, -.07, 1], [.61, -.41, .08, 0]], tall: [[-.24, .80, .10, 0], [.20, .27, -.08, 1], [-.20, -.27, .07, 1], [.22, -.82, -.09, 0]] };
  function flip(el, used) {
    el.classList.add('flip'); el.innerHTML = `<div class="hit" tabindex="0" role="group" aria-label="Four visiting cards. Use the arrow keys to pick one and Enter to turn it over"></div><p class="flat" aria-live="polite"></p>`;
    const hit = el.querySelector('.hit'), told = el.querySelector('.flat'), suf = small() ? '-s' : ''; let K, cards = [], dirty = true, tall = null, held = null, pick = -1, hover = -1, touched = false;
    soon(el, async () => {
      const plain = (on) => { el.classList.toggle('plain', on); told.innerHTML = on ? [1, 3, 4].map((i) => `<img src="work/print/card${i}b-s.webp" width="720" height="410" alt="Visiting card">`).join('') : ''; dirty = true; };
      try { K = await table(el, .40, 0x1a2140); K.out = plain; const { T, scene } = K; const tx = await Promise.all(CARDS.map((c, i) => Promise.all(['a', 'b'].map((s) => K.load(`work/print/card${c.n}${s}${suf}.webp`)))));
        cards = CARDS.map((c, i) => {
          const h = 1 / c.r, th = .011, sh = new T.Shape(), pts = []; if (!c.c) pts.push([-.5, -h / 2], [.5, -h / 2], [.5, h / 2], [-.5, h / 2]); else for (const [sx, sy, a0] of [[1, -1, -1], [1, 1, 0], [-1, 1, 1], [-1, -1, 2]]) for (let q = 0; q <= 14; q++) { const a = (a0 + q / 14) * Math.PI / 2, e = 2 / c.k, cs = Math.cos(a), sn = Math.sin(a), R0 = c.c * (c.k > 2 ? 1.25 : 1); pts.push([sx * (.5 - R0) + Math.sign(cs) * Math.abs(cs) ** e * R0, sy * (h / 2 - R0) + Math.sign(sn) * Math.abs(sn) ** e * R0]); }
          pts.forEach((p, j) => (j ? sh.lineTo(...p) : sh.moveTo(...p)));
          const face = (back) => { const g = new T.ShapeGeometry(sh), p = g.attributes.position, u = g.attributes.uv; for (let j = 0; j < p.count; j++) u.setXY(j, p.getX(j) + .5, p.getY(j) / h + .5); if (back) g.rotateX(Math.PI); g.translate(0, 0, back ? -th / 2 : th / 2); return g; };
          const g = new T.Group(), mk = (geo, m) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
          const core = new T.ExtrudeGeometry(sh, { depth: th - .0016, bevelEnabled: false }); core.translate(0, 0, -(th - .0016) / 2); mk(core, new T.MeshStandardMaterial({ color: i === 2 ? 0xf1efe9 : 0xd9d7d2, roughness: .8 }));
          const A = mk(face(false), new T.MeshPhysicalMaterial({ map: tx[i][0], roughness: .42, specularIntensity: .28 })), B = mk(face(true), new T.MeshPhysicalMaterial({ map: tx[i][1], roughness: .46, specularIntensity: .28 })); [g, ...g.children].forEach((o) => (o.userData.i = i)); scene.add(g);
          return { g, i, x: 0, y: 0, z: 0, rz: 0, a: 0, va: 0, turns: 0, tx: 0, ty: 0, trz: 0, vx: 0, vy: 0, order: i, lift: 0, zz: 0 };
        }); await K.ready(); frame(0);
      } catch (e) { plain(true); return; }
      whileSeen(el, frame);
    });
    const lay = () => { const now = el.clientWidth / el.clientHeight < 1.05; if (now === tall) return; const first = tall === null; tall = now; cards.forEach((c, i) => { const [x, y, r, s] = PLACE[tall ? 'tall' : 'wide'][i]; c.tx = x; c.ty = y; c.trz = r; if (first) { c.turns = s; c.a = calm ? s * Math.PI : s * Math.PI - .5; c.x = x * (calm ? 1 : 1.9); c.y = y * (calm ? 1 : 1.5) - (calm ? 0 : .5); c.rz = r + (calm ? 0 : .5); } }); };
    const ray = (e) => { const { T, cam } = K, b = el.getBoundingClientRect(), r = new T.Raycaster(); r.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return r; };
    const find = (e) => { const h = ray(e).intersectObjects(cards.map((c) => c.g), true)[0]; return h ? cards[h.object.userData.i] : null; };
    const spot = (e) => { const r = ray(e).ray, k = -r.origin.z / r.direction.z; return [r.origin.x + r.direction.x * k, r.origin.y + r.direction.y * k]; };
    const top = (c) => { cards.forEach((q) => { if (q.order > c.order) q.order--; }); c.order = cards.length - 1; };
    const turn = (c) => { top(c); c.turns++; c.trz = -c.trz * .8; told.textContent = `${CARDS[c.i].say}, ${c.turns % 2 ? 'back' : 'front'}`; if (!touched) { touched = true; used(); } dirty = true; if (calm) { c.a = c.turns * Math.PI; } };
    let moved = 0, grab = [0, 0];
    drag(hit, { start: (e) => { if (!K || !cards.length) return false; const c = find(e); if (!c) return false; held = c; moved = 0; const p = spot(e); grab = [p[0] - c.x, p[1] - c.y]; top(c); dirty = true; }, move: (e, dx, dy) => { moved = Math.max(moved, Math.hypot(dx, dy)); if (moved < 5) return; if (!touched) { touched = true; used(); } const p = spot(e), lx = tall ? .5 : 1.25, ly = tall ? 1.15 : .7; held.tx = clamp(p[0] - grab[0], -lx, lx); held.ty = clamp(p[1] - grab[1], -ly, ly); }, end: () => { if (held && moved < 5) turn(held); else if (held) { held.tx = clamp(held.tx + held.vx * .08, tall ? -.5 : -1.15, tall ? .5 : 1.15); held.trz = clamp(held.rz, -.35, .35); } held = null; dirty = true; } });
    hit.addEventListener('pointermove', (e) => { if (!K || !cards.length || held || e.pointerType !== 'mouse') return; const c = find(e), h = c ? c.i : -1; if (h !== hover) { hover = h; hit.style.cursor = c ? 'pointer' : ''; dirty = true; } });
    hit.addEventListener('pointerleave', () => { hover = -1; dirty = true; });
    hit.addEventListener('keydown', (e) => { if (!cards.length) return; const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick = (pick + d + 4) % 4; hover = pick; dirty = true; told.textContent = CARDS[pick].say; } else if ((e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); turn(cards[Math.max(0, pick)]); } });
    const frame = (dt) => {
      if (K.size()) dirty = true; lay(); let live = false; const n0 = Math.max(1, Math.ceil(dt * 200)), h = dt / n0;
      for (const c of cards) {
        const goal = c.turns * Math.PI; if (calm) { c.x = c.tx; c.y = c.ty; c.rz = c.trz; c.a = goal; c.zz = c.order * .0135; c.lift = 0; }
        else for (let k = 0; k < n0; k++) { const st = held === c ? 260 : 60, dm = held === c ? 27 : 13; c.vx += ((c.tx - c.x) * st - c.vx * dm) * h; c.vy += ((c.ty - c.y) * st - c.vy * dm) * h; c.x += c.vx * h; c.y += c.vy * h; c.va += ((goal - c.a) * 46 - c.va * 10.5) * h; c.a += c.va * h; c.rz += ((held === c ? c.trz - clamp(c.vx * .05, -.25, .25) : c.trz) - c.rz) * Math.min(1, h * 9); c.lift += (((held === c ? .10 : 0) + (hover === c.i ? .035 : 0)) - c.lift) * Math.min(1, h * 12); c.zz += (c.order * .0135 - c.zz) * Math.min(1, h * 14); }
        if (Math.abs(c.tx - c.x) + Math.abs(c.ty - c.y) + Math.abs(goal - c.a) + Math.abs(c.va) * .1 + Math.abs(c.trz - c.rz) + Math.abs(c.order * .0135 - c.zz) + Math.abs(((hover === c.i ? .035 : 0)) - c.lift) > .0012 || held === c) live = true;
        const up = Math.abs(Math.sin(c.a)); c.g.position.set(c.x, c.y, .004 + c.zz + c.lift + up * .30 + (up > .02 ? .03 : 0)); c.g.rotation.set(0, 0, 0); c.g.rotateZ(c.rz); c.g.rotateY(up > .01 ? up * .10 : 0); c.g.rotateX(-c.a);
      }
      if (!live && !dirty) return; dirty = false; K.cover(0, tall ? 1.2 : 1.9, tall ? 1.7 : 1.3); tall ? K.look(0, -.03, 1.52, 2.36, 1.06) : K.look(0, -.03, 2.45, 1.52, 1.10); K.draw();
    };
  }
  Object.assign(W, { booth, fold, flip });
})();
