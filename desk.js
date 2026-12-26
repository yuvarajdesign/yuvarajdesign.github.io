/* The desk: interface parts as physical objects, lying on the page.
   The objects are modelled and baked in Blender (see source/) and loaded from objects/.
   One WebGL sheet, a little larger than the window, lies where the objects are: it is fixed to the page beside them,
   so scrolling costs nothing, it draws only when something moves, and it is put away when there is nothing to show.
   World units are CSS pixels:
   x runs right, y runs up (so page y = -world y), z rises off the paper.
   The camera is off-axis: it sits south of the view, looking straight down,
   so the paper stays pixel-exact while every object shows its front edge. */
(async () => {
  const Page = window.Page, C = window.CONTENT, deskEl = document.getElementById('desk'), canvas = deskEl.querySelector('canvas'), hint = document.getElementById('hint');
  const NAMES = ['dial', 'slider', 'toggle', 'check', 'spinner', 'button', 'bubble', 'arrow'];
  let T, GLTFLoader, DRACOLoader, gl;
  try {
    [T, { GLTFLoader }, { DRACOLoader }] = await Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/DRACOLoader.js')]);
    gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return; }

  gl.setClearColor(0, 0); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.04;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  let trackSky, relight, gone = false; const scene = new T.Scene(), cam = new T.PerspectiveCamera(), LOW = innerWidth < 760;
  let raf = 0, awake = false, dirty = true, where = 'hero', moving = 0;
  const wake = () => { if (awake && !raf) raf = requestAnimationFrame(frame); }, touch = () => { dirty = true; wake(); };
  const quiet = async () => { do await new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 120))); while (raf || performance.now() - moving < 350); };
  const D = 1500, SOUTH = 620, NEAR = 200, FAR = 2600;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;

  /* ---- light: a paned window up and to the left, a strip on the right, a dark room around them ---- */
  {
    const s = new T.Scene(), box = (w, h, x, y, z, i, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); return m; };
    s.background = new T.Color(.30, .30, .315);
    const win = new T.Group(); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = new T.Mesh(new T.PlaneGeometry(2.05, 2.5), new T.MeshBasicMaterial({ color: new T.Color(1, .985, .955).multiplyScalar(9.5 - j * 2.2), side: T.DoubleSide })); p.position.set((i - 1) * 2.25, (j - .5) * 2.72, 0); win.add(p); }
    win.position.set(-3.6, 4.6, 5.8); win.lookAt(0, 0, 0); s.add(win);
    box(1.7, 9, 8.4, .5, 3, 5, 0xfff3e6); box(10, 1.3, 0, -8.4, 2.4, 2.4, 0xe9f0ff); box(1.2, 7, -9, -2, 1.6, 2.2); const over = box(13, 6.5, 0, 4.4, 8.6, 1); { const c = document.createElement('canvas'); c.width = 256; c.height = 4; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); [[0, '#fff'], [.22, '#8d8d8d'], [.40, '#e2e2e2'], [.55, '#4c4c4c'], [.72, '#9c9c9c'], [1, '#262626']].forEach((q) => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0, 0, 256, 4); over.material.map = new T.CanvasTexture(c); over.material.color.setScalar(1.15); over.rotateZ(-.35); } // a banded ceiling, so flat metal shifts as it moves box(14, 14, 0, 0, -8, .42);
    const p = new T.PMREMGenerator(gl); (relight = () => { scene.environment = p.fromScene(s, .008).texture; })();
    // the ball bearing sees its own track: dark ceiling, bright panes, a blue rim and the felt around it
    trackSky = (felt, day) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256), F = new T.Color(felt).getStyle(); // top of the canvas is straight up
      (day ? [[0, '#8f9094'], [.2, '#b9babd'], [.36, '#dddcd9'], [.5, '#fbfaf6'], [.565, '#a9acb8'], [.61, '#3a4160'], [.655, '#8a640f'], [.74, F], [.88, '#6b4c0a'], [1, '#2a1d06']] : [[0, '#1a1a1f'], [.25, '#2c2c33'], [.44, '#4a4a54'], [.54, '#9a9aa6'], [.60, '#3a3f5c'], [.65, '#11131f'], [.72, F], [1, '#050507']]).forEach((q) => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
      x.filter = 'blur(16px)'; for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(${i % 2 ? '20,20,26' : '255,255,255'},${day ? .30 : .12})`; x.fillRect((i * 97) % 512, 20 + (i * 31) % 60, 18 + (i * 23) % 50, 14 + (i * 17) % 30); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const r = new T.Scene(); r.add(new T.Mesh(new T.SphereGeometry(20, 48, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ map: t, side: T.BackSide, color: new T.Color(day ? .8 : .6, day ? .8 : .6, day ? .8 : .62) }))); const w = win.clone(); w.scale.setScalar(.62); r.add(w); r.add(box(1.4, 7, 8.4, .5, 5, day ? 3.4 : 2.4, 0xfff3e6)); return p.fromScene(r, .012).texture;
    };
  }
  const key = new T.DirectionalLight(0xfffaf2, 2); key.castShadow = true; key.shadow.radius = 4; key.shadow.bias = -.0005; key.shadow.normalBias = .9; scene.add(key, key.target);
  const paper = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ opacity: .2 })); paper.receiveShadow = true; scene.add(paper);

  /* ---- the baked models ---- */
  const lib = {}, sharpen = [], sharpened = {};
  try {
    const draco = new DRACOLoader().setDecoderConfig({ type: 'js' }), loader = new GLTFLoader().setDRACOLoader(draco);
    // strict hosts allow scripts from the CDN but not fetches, so the worker pulls the decoder in as a script
    draco._loadLibrary = async (f) => `importScripts('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/${f}');`;
    const probe = URL.createObjectURL(new Blob(['ok'])), blobs = await fetch(probe).then(() => true, () => false); URL.revokeObjectURL(probe);
    if (!blobs) loader.register((parser) => { parser.textureLoader = new T.TextureLoader(); return { name: 'plain_images' }; }); // some also block fetching from memory
    // each model travels as a small script: that loads from disk and from hosts that won't serve 3D files
    const bytes = async (n, big) => {
      const id = (big ? '' : 'small/') + n, s = document.createElement('script'); s.src = `objects/${id}.js`;
      await new Promise((ok, no) => { s.onload = ok; s.onerror = no; document.head.append(s); }); s.remove();
      const text = window.OBJECTS[id]; delete window.OBJECTS[id]; if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text).buffer;
      const b = atob(text), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u.buffer;
    };
    await Promise.all([...NAMES, 'hello'].map(async (n) => {
      const g = await loader.parseAsync(await bytes(n), ''), kit = lib[n] = {};
      g.scene.traverse((m) => {
        if (!m.isMesh) return; const s = m.material, p = new T.MeshPhysicalMaterial({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, metalnessMap: s.metalnessMap, aoMap: s.roughnessMap, roughness: 1, metalness: 1, aoMapIntensity: 1, emissiveMap: s.emissiveMap, emissive: s.emissiveMap ? 0xffffff : 0, emissiveIntensity: 0 });
        [p.map, p.normalMap, p.roughnessMap, p.emissiveMap].forEach((t) => { if (t) t.anisotropy = 8; }); m.geometry.scale(100, 100, 100); kit[m.name] = { geo: m.geometry, mat: p };
      });
    }));
    draco.dispose();
    // that was the light set. On a bigger screen the colour pictures are swapped for sharper ones, one at a time, while nothing is moving
    if (!LOW && !(navigator.connection && navigator.connection.saveData)) sharpen.push(async () => {
      for (const n of [...NAMES, 'hello']) try {
        const b = await (await fetch(`objects/sharp/${n}.webp`, { priority: 'low' })).blob(), im = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
        const old = Object.values(lib[n]).map((k) => k.mat.map).find((t) => t && !t.isCanvasTexture); if (!old) continue;
        await quiet(); old.dispose(); old.source = new T.Source(im); old.needsUpdate = true; gl.initTexture(old); im.close(); sharpened[n] = old; touch();
      } catch (e) {}
      document.documentElement.dataset.sharp = '1';
    });
  } catch (e) { return; }
  document.documentElement.classList.add('gl');
  try { await Promise.race([document.fonts.load('680 40px "Mona Sans"'), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
  const part = (n, p, own) => { const k = lib[n][p], m = new T.Mesh(k.geo, own ? k.mat.clone() : k.mat); m.castShadow = m.receiveShadow = true; return m; };

  // per-material character that a baked map can't carry
  Object.assign(lib.toggle.felt.mat, { sheen: 1, sheenRoughness: .55, sheenColor: new T.Color('#fff1c2') });
  lib.arrow.base.mat.ior = 1.85;
  const skies = [trackSky('#c08a12', true), trackSky('#17171f', false)]; Object.assign(lib.toggle.ball.mat, { envMap: skies[Page.off ? 1 : 0], metalnessMap: null, metalness: 1, color: new T.Color(1.05, 1.05, 1.05) });
  ['button', 'hello'].forEach((n) => Object.assign(lib[n].cap.mat, { clearcoat: 1, clearcoatRoughness: .05, ior: 1.49 }));
  { // the dial's face is turned on a lathe: reflections smear outward along the radius
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const a = Math.atan2(S / 2 - j - .5, i + .5 - S / 2), k = (j * S + i) * 4; im.data[k] = 127.5 + 127.5 * Math.cos(a); im.data[k + 1] = 127.5 + 127.5 * Math.sin(a); im.data[k + 2] = 255; im.data[k + 3] = 255; } x.putImageData(im, 0, 0);
    const f = lib.dial.face, P = f.geo.attributes.position, uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { uv[i * 2] = P.getX(i) / 116 + .5; uv[i * 2 + 1] = P.getY(i) / 116 + .5; } f.geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    // fine turning marks
    const r = document.createElement('canvas'); r.width = r.height = 1024; const y = r.getContext('2d'); y.fillStyle = '#8a8a8a'; y.fillRect(0, 0, 1024, 1024); y.translate(512, 512); for (let q = 2; q < 512; q += .9) { const v = 118 + Math.random() * 62 | 0; y.strokeStyle = `rgba(0,${v},0,.75)`; y.strokeStyle = `rgb(${v},${v},${v})`; y.lineWidth = 1; y.beginPath(); y.arc(0, 0, q, 0, 7); y.stroke(); }
    const rt = new T.CanvasTexture(r); rt.anisotropy = 8; f.mat = new T.MeshPhysicalMaterial({ color: '#d9dbde', metalness: 1, roughness: .62, roughnessMap: rt, anisotropy: .92, anisotropyMap: new T.CanvasTexture(c) });
  }

  /* ---- outlines, for the soft shadow where each part meets the paper ---- */
  const rr = (w, h, r, P = T.Shape) => { const s = new P(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const disc = (r) => new T.Shape().absarc(0, 0, r, 0, Math.PI * 2), poly = (p) => new T.Shape(p.map((q) => new T.Vector2(...q)));
  const contact = (shape) => {
    const pts = shape.getPoints(24), bx = new T.Box2().setFromPoints(pts), pad = 60, w = bx.max.x - bx.min.x + pad * 2, h = bx.max.y - bx.min.y + pad * 2, k = .5, c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
    const x = c.getContext('2d'), stamp = (blur, a) => { x.shadowColor = `rgba(0,0,0,${a})`; x.shadowBlur = blur * k * 1.6; x.shadowOffsetX = 4000; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo']((p.x - bx.min.x + pad) * k - 4000, (bx.max.y - p.y + pad) * k)); x.fill(); }; stamp(24, .62); stamp(7, .75);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false, opacity: .5 })); m.position.set((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, 0); const g = new T.Group(); g.add(m); g.mat = m.material; return g;
  };
  const halo = (w, h) => { // what a lamp throws on the desk when the room is dark
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 128); [[0, .95], [.35, .55], [.65, .16], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,58,20,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, toneMapped: false })); m.position.z = .6; m.raycast = () => {}; return m;
  };

  /* ---- the parts. Each returns { g, out, hit:[[x,y,r]...], say, tap?, work? } ---- */
  const lampOf = (n, up, down, k) => { // both red buttons
    const g = new T.Group(), cap = part(n, 'cap', true), h = halo(k * 620, k * 440); g.add(part(n, 'base'), cap, h); let z = up, t = 0, fl = 0; cap.position.z = z;
    return { g, hold(d) { t = d; }, tick(dt) { const w = t ? down : up, d = w - z; z += d * Math.min(1, dt * 30); cap.position.z = z; const e = t ? 1 : 0; fl += (e - fl) * Math.min(1, dt * (t ? 30 : 5)); cap.material.emissiveIntensity = lerp(.22, 1.05, Page.night) + fl * 1.1; h.material.opacity = Page.night * .5 + fl * .18; return Math.abs(d) > .05 || Math.abs(e - fl) > .01; } };
  };
  const make = {
    toggle() {
      const g = new T.Group(), felt = part('toggle', 'felt', true), ball = part('toggle', 'ball'), roll = new T.Group(); roll.add(ball); roll.position.z = 43.2; g.add(part('toggle', 'base'), felt, roll);
      let x = Page.off ? 1 : 0, v = 0; const on = new T.Color('#f2b51c'), off = new T.Color('#1d1d2b');
      return { g, out: rr(260, 130, 40), hit: [[-66, 0, 66], [0, 0, 66], [66, 0, 66]], say: () => (Page.off ? 'Turn the lights on' : 'Turn the lights off'), tap() { Page.setLights(!Page.off); },
        tick(dt) { const w = Page.off ? 1 : 0; v += (w - x) * 150 * dt; v *= Math.exp(-11 * dt); x += v * dt; if (x < 0 || x > 1) { x = clamp(x, 0, 1); v *= -.32; } roll.position.x = lerp(-53, 53, x); ball.rotation.y = (roll.position.x + 53) / 35.5; felt.material.color.lerpColors(on, off, x); lib.toggle.ball.mat.envMap = skies[x > .5 ? 1 : 0]; return Math.abs(v) > .004 || Math.abs(w - x) > .001; } };
    },
    slider() {
      const g = new T.Group(), thumb = part('slider', 'thumb'); thumb.userData.part = 'thumb'; g.add(part('slider', 'base'), thumb);
      // the cap's shadow stays on the panel: a plain block casts it, so no ragged edge lands on the paper below
      thumb.castShadow = false; const block = new T.Mesh(new T.BoxGeometry(56, 64, 27), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); block.position.set(0, 10, 34.5); block.castShadow = true; block.raycast = () => {}; thumb.add(block);
      let v = (640 - 200) / 700, shown = v;
      return { g, out: rr(430, 92, 7), hit: [[-168, 0, 48], [-84, 0, 48], [0, 0, 48], [84, 0, 48], [168, 0, 48]], say: (p) => (p === 'thumb' ? 'Slide me: headline weight' : 'Thin to black'), at: (p) => (Math.abs(p.x - (shown - .5) * 304) < 36 ? 'thumb' : null),
        work: { thumb(p, o) { v = clamp((p.x - o.grab.x) / 304 + .5, 0, 1); Page.setWeight(v); } }, grabPart: () => ({ x: (v - .5) * 304 }),
        tick(dt) { const d = v - shown; shown += d * Math.min(1, dt * 26); thumb.position.x = (shown - .5) * 304; return Math.abs(d) > .001; } };
    },
    dial() {
      const g = new T.Group(), cap = new T.Group(), words = C.headline.words, n = words.length, step = (Math.PI * 2) / n; cap.add(part('dial', 'cap'), part('dial', 'face')); cap.userData.part = 'cap';
      // the ring carries the real headline words, so it always matches content.js
      const S = LOW ? 512 : 768, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; let lit = -1;
      const draw = (w) => {
        lit = w; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.translate(S / 2, S / 2); x.scale(S / 208, S / 208);
        words.forEach((s, i) => {
          const mid = i * step, flip = Math.cos(mid) < -.2, r = flip ? 87.4 : 76.2; x.fillStyle = i === w ? '#ff5a36' : '#efe9da'; x.font = '640 16.5px "Mona Sans", Arial'; x.textAlign = 'center';
          const ws = [...s].map((q) => x.measureText(q).width + .3), sum = ws.reduce((a, b) => a + b, 0); let at = -sum / 2;
          [...s].forEach((q, k) => { const u = (at + ws[k] / 2) / 81.5; at += ws[k]; x.save(); x.rotate(mid + (flip ? -u : u)); x.translate(0, -r); if (flip) x.rotate(Math.PI); x.fillText(q, 0, 0); x.restore(); });
          for (let k = 1; k < 8; k++) { const a = mid + (k / 8) * step, half = sum / 2 / 81.5 + .07, d = Math.min(k / 8, 1 - k / 8) * step; if (d < half) continue; x.save(); x.rotate(a); x.fillStyle = 'rgba(239,233,218,.55)'; x.fillRect(-.6, -96, 1.2, k === 4 ? 12 : 7); x.restore(); }
        }); t.needsUpdate = true;
      }; draw(0);
      const ring = new T.Mesh(new T.RingGeometry(63, 99, 128), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); { const P = ring.geometry.attributes.position, uv = ring.geometry.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 208 + .5, P.getY(i) / 208 + .5); } ring.position.z = 13.75; ring.receiveShadow = true;
      g.add(part('dial', 'base'), ring, cap); let a = 0, v = 0, det = 0, held = false;
      Page.onWord.push((w) => { const cur = ((det % n) + n) % n; det += ((w - cur + n + Math.floor(n / 2)) % n) - Math.floor(n / 2); });
      const light = () => { const w = ((Math.round(a / step) % n) + n) % n; if (w !== lit) draw(w); }; // the red word is always the one the pointer is on
      const near = () => { const d = Math.round(a / step); if (d !== det) { det = d; Page.setWord(det, true); } };
      return { g, out: disc(104), hit: [[0, 0, 105]], say: (p) => (p === 'cap' ? 'Turn me: last word' : 'Turn the knob'), at: (p) => (Math.hypot(p.x, p.y) < 64 ? 'cap' : null),
        work: { cap(p, o) { const q = Math.atan2(p.y, p.x); let d = q - o.grab.q; d = Math.atan2(Math.sin(d), Math.cos(d)); o.grab.q = q; a -= d; held = true; near(); }, up() { held = false; } }, grabPart: (p) => ({ q: Math.atan2(p.y, p.x) }),
        wheel(d) { det += d; Page.setWord(det, true); },
        tick(dt) { if (held) { cap.rotation.z = -a; light(); return true; } v += (det * step - a) * 260 * dt; v *= Math.exp(-17 * dt); a += v * dt; cap.rotation.z = -a; light(); return Math.abs(v) > .004 || Math.abs(det * step - a) > .002; } };
    },
    arrow() {
      const g = new T.Group(); g.add(part('arrow', 'base'));
      return { g, out: poly([[-64, 98], [-50, 98], [64, -14], [64, -34], [24, -34], [44, -66], [44, -84], [28, -98], [4, -98], [-18, -56], [-52, -68], [-64, -68]]), hit: [[-42, 62, 24], [-38, 14, 30], [-36, -36, 30], [0, -4, 38], [36, -16, 28], [22, -72, 26]], say: () => 'Throw me' };
    },
    check() {
      const g = new T.Group(), tick = part('check', 'tick', true); g.add(part('check', 'base'), tick); let v = 0, u = 0;
      return { g, out: rr(138, 138, 15), hit: [[-30, -30, 40], [30, -30, 40], [-30, 30, 40], [30, 30, 40]], say: () => (Page.tidy ? 'Mess it up again' : 'Tidy the desk'), tap() { Page.setTidy(!Page.tidy); },
        tick(dt) { const w = Page.tidy ? 1 : 0; u += (w - v) * 420 * dt; u *= Math.exp(-20 * dt); v += u * dt; tick.position.z = lerp(3, 36, v); tick.material.color.setScalar(lerp(.42, 1, clamp(v, 0, 1))); return Math.abs(u) > .01 || Math.abs(w - v) > .002; } };
    },
    spinner() {
      const g = new T.Group(), wheel = part('spinner', 'base', true); let clock = 0, v = Page.calm ? 0 : -9; g.add(wheel, part('spinner', 'hub'));
      return { g, out: disc(35), hit: [[0, 0, 88]], say: () => (Page.night > .5 ? 'Careful, hot' : 'Flick me'), tap() { v -= 16; }, tick(dt) { v *= Math.exp(-dt * .8); if (Math.abs(v) < .06) v = 0; wheel.rotation.z += v * dt; clock += v ? dt : 0; wheel.material.emissiveIntensity = (Page.night + clamp(Math.abs(v) / 12, 0, 1) * .8) * (1.5 + Math.sin(clock * 2.1) * .3 + Math.sin(clock * 5.7) * .16); return v !== 0; } };
    },
    button() {
      const b = lampOf('button', 5, -7, 1); let t = 0;
      return { ...b, out: rr(256, 108, 26), hit: [[-76, 0, 54], [0, 0, 54], [76, 0, 54]], say: () => 'Press me', press: b.hold, tap() { b.hold(1); setTimeout(() => { b.hold(0); touch(); Glide.to(document.getElementById('work')); }, 170); } };
    },
    bubble() {
      const g = new T.Group(); g.add(part('bubble', 'base')); const s = poly([[-108, -44], [-104, -74], [-56, -44], [110, -44], [128, -36], [134, -20], [134, 20], [128, 36], [110, 44], [-110, 44], [-128, 36], [-134, 20], [-134, -20], [-128, -36]]);
      return { g, out: s, hit: [[-92, -2, 46], [0, 0, 45], [92, 0, 45]], say: () => 'Go on then' };
    },
  };

  /* ---- place them. x is a fraction of the width; y a fraction of the space under the bar, or of the whole hero for the two up beside the headline ---- */
  const wide = { bubble: [.735, .092, 5, 1], arrow: [.915, .27, -8, 1], dial: [.12, .5, 0], slider: [.4, .25, -5], toggle: [.695, .3, 9], check: [.912, .3, -13], button: [.67, .79, 4], spinner: [.375, .75, 0] };
  const tall = { bubble: [.79, .252, 4, 1], arrow: [.87, .925, -8, 1], slider: [.6, .13, -5], dial: [.19, .33, 0], toggle: [.72, .38, 10], spinner: [.52, .66, 0], check: [.85, .7, -12], button: [.27, .84, 4] };
  const upright = { slider: [.33, .17, -5], toggle: [.8, .2, 9], dial: [.18, .5, 0], spinner: [.5, .5, 0], check: [.82, .52, -13], button: [.22, .83, 5], bubble: [.57, .82, -4], arrow: [.885, .82, -8] };
  const shape = () => (W <= 760 ? 'small' : under().room > W * .6 ? 'upright' : 'wide');
  const under = () => { const from = Page.deskTop(); return { from, room: hero.offsetHeight - from }; };
  const objs = [], hero = document.getElementById('top'), helloEl = document.getElementById('hello'), belief = document.getElementById('belief');
  let W = 0, H = 0, docH = 0, S = 1;
  const across = { slider: 430, toggle: 260, check: 138, spinner: 176, dial: 208, bubble: 268, button: 256, arrow: 130 };
  const spot = (n) => {
    const hh = hero.offsetHeight, sh = shape(), small = sh !== 'wide', phone = sh === 'small'; if (!Page.tidy) { const [x, y, r, up] = ({ small: tall, upright, wide })[sh][n], u = under(); return { x: x * W, y: -(up ? y * (phone ? W : hh) : u.from + y * u.room), r: (r * Math.PI) / 180, s: S }; }
    const rows = small ? [['slider', 'toggle'], ['dial', 'check', 'spinner'], ['bubble', 'button', 'arrow']] : [['slider', 'toggle', 'check', 'spinner'], ['dial', 'bubble', 'button', 'arrow']];
    const { from, room } = under(), tallest = small ? (phone ? 520 : 640) : 440;
    const s = Math.min(S, room / tallest, (W * .92) / 1130 * (small ? 1.62 : 1)), i = rows.findIndex((r) => r.includes(n)), row = rows[i], sum = row.reduce((a, k) => a + across[k], 0) * s, pad = small ? 14 : 30 * s, gap = (W - pad * 2 - sum) / (row.length - 1);
    let x = pad; for (const k of row) { if (k === n) break; x += across[k] * s + gap; } return { x: x + (across[n] * s) / 2, y: -(from + room * (small ? [.15, .46, .8] : [.25, .7])[i]), r: 0, s };
  };

  function add(name, kind) {
    const p = make[kind](), o = { name, ...p, x: 0, y: 0, z: 0, r: 0, vx: 0, vy: 0, vz: 0, vr: 0, tx: 0, ty: 0, s: 1, root: new T.Group(), shade: contact(p.out) };
    o.root.add(o.g); o.g.traverse((m) => (m.userData.o = o)); scene.add(o.root, o.shade); objs.push(o); return o;
  }
  NAMES.forEach((n, i) => { const o = add(n, n); o.free = true; o.i = i; });

  /* the big one, at the end */
  const big = (() => {
    const b = lampOf('hello', 10, -16, 2), g = b.g, out = rr(520, 230, 58);
    const o = { name: 'hello', g, out, hit: [[-150, 0, 112], [0, 0, 112], [150, 0, 112]], x: 0, y: 0, z: 0, r: 0, vx: 0, vy: 0, vz: 0, vr: 0, tx: 0, ty: 0, s: 1, root: new T.Group(), shade: contact(out), pinned: true, say: () => 'Press to copy my email', press: b.hold, tap() { b.hold(1); setTimeout(() => { b.hold(0); touch(); }, 170); Page.hello(); }, tick: b.tick };
    Page.pressHello = () => { b.hold(1); setTimeout(() => { b.hold(0); touch(); }, 190); touch(); }; o.root.add(g); g.traverse((m) => (m.userData.o = o)); scene.add(o.root, o.shade); objs.push(o); return o;
  })();

  /* loose parts that drift up past the pinned words */
  const drift = [['toggle', .1, .02, .8, 1], ['arrow', .82, .1, 1.05, 1.5], ['check', .3, .2, .85, 1.25], ['spinner', .985, .33, 1, 1.05], ['dial', 0, .4, .85, 1.55], ['slider', .62, .48, .72, 1.2], ['check', .94, .62, 1.15, 1.7], ['bubble', .22, .64, .8, 1.1], ['arrow', .5, .74, .8, 1.4], ['toggle', .8, .84, 1.05, 1.2], ['spinner', .1, .88, 1.1, 1.5], ['dial', .46, .97, .9, 1.15]].filter((_, i) => !LOW || i % 2 === 0).map(([k, x, y, s, sp], i) => {
    const p = make[k](), hold = new T.Group(); p.g.position.z = -20; hold.add(p.g); hold.traverse((m) => { if (m.isMesh) m.castShadow = false; }); scene.add(hold); return { hold, x, y, s, sp, i, p };
  });
  Page.onWord.length = 1; // only the real dial follows the headline

  /* ---- layout ---- */
  let fine = 1; const ratio = () => Math.min(clamp(devicePixelRatio || 1, 1.25, 2), Math.sqrt((LOW ? 1.9e6 : 4.4e6) / (W * CH))) * fine; // never more pixels than the sheet needs
  let CH = 0, heroH = 0, bT = 0, bH = 0;
  function size(first) {
    const nW = document.documentElement.clientWidth, nH = innerHeight, nD = document.body.offsetHeight; if (!first && nW === W && nH === H && Math.abs(nD - docH) < 2) return;
    const oW = W, oS = S; W = nW; H = nH; docH = nD; S = W <= 760 ? clamp(W / 700, .5, .8) : shape() === 'upright' ? clamp(Math.min(W / 820, under().room / 720), .55, 1.5) : clamp(Math.min(W / 1190, under().room / 325), .55, 1.5);
    heroH = hero.offsetHeight; bT = belief.offsetTop; bH = belief.offsetHeight; CH = Math.min(Math.round(Math.max(H * 1.12, heroH + 70)), docH); gl.setPixelRatio(ratio()); gl.setSize(W, CH);
    objs.forEach((o) => { if (o.pinned) return; o.s = S; if (first || !o.moved) { const p = spot(o.name); o.x = p.x; o.y = p.y; o.r = p.r; o.s = p.s; o.goal = null; } else o.x *= W / oW; });
    const b = helloEl.getBoundingClientRect(); big.x = b.left + b.width / 2; big.y = -(b.top + scrollY + b.height / 2); big.s = b.width / 560;
    paper.scale.set(W + 600, CH + 600, 1);
    const c = key.shadow.camera, half = Math.max(W, CH) / 2 + 260; Object.assign(c, { left: -half, right: half, top: half, bottom: -half, near: 100, far: 4200 }); c.updateProjectionMatrix(); key.shadow.mapSize.setScalar(W < 760 ? 1024 : 2048); key.shadow.map?.dispose(); key.shadow.map = null; touch();
  }
  size(true); { let t; const later = () => { clearTimeout(t); t = setTimeout(size, 90); }; addEventListener('resize', later); new ResizeObserver(later).observe(document.body); }
  Page.onTidy.push(() => objs.forEach((o) => { if (!o.free) return; const p = spot(o.name); o.goal = { ...p, wait: o.i * .03 }; o.moved = false; o.r = Math.atan2(Math.sin(o.r), Math.cos(o.r)); touch(); }));
  Page.onLights.push(touch); Page.onWord.push(touch);

  /* everything drops in once the intro has folded away */
  let started = false;
  const drop = () => { started = true; objs.forEach((o) => { if (o.free && !Page.calm) { o.z = 1000 + o.i * 190; o.vz = -300; o.vr = (o.i % 2 ? 1 : -1) * .5; o.r -= o.vr * .5; } }); };

  /* ---- hands ---- */
  const ray = new T.Raycaster(), v2 = new T.Vector2(), v3 = new T.Vector3(), narrow = matchMedia('(hover: none)').matches, flat = new T.Plane(new T.Vector3(0, 0, 1), 0);
  let top = 0, held = null, px = 0, py = 0, moved = 0, over = null;
  const aim = (cx, cy) => { const y = cy + scrollY - top; v2.set((cx / W) * 2 - 1, 1 - (y / CH) * 2); ray.ray.origin.copy(cam.position); ray.ray.direction.set(v2.x, v2.y, .5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(cam.position).normalize(); };
  const onPlane = (cx, cy, z) => { aim(cx, cy); flat.constant = -z; return ray.ray.intersectPlane(flat, v3) ? { x: v3.x, y: v3.y } : { x: cx, y: -(cy + scrollY) }; };
  const local = (o, p) => { const dx = (p.x - o.x) / o.s, dy = (p.y - o.y) / o.s, c = Math.cos(-o.r), s = Math.sin(-o.r); return { x: dx * c - dy * s, y: dx * s + dy * c }; };
  // each part has an outline made of a few circles; finding what is under the pointer is a handful of distances
  const pick = (cx, cy) => {
    if (!started || !where || cy < Page.barBottom()) return null; let best = null;
    for (const o of objs) {
      if (Math.abs(-o.y - (cy + scrollY)) > 420 * o.s || Math.abs(o.x - cx) > 420 * o.s) continue;
      const z = (o.z + 24) * o.s, p = onPlane(cx, cy, z), l = local(o, p); for (const [x, y, r] of o.hit) if ((l.x - x) ** 2 + (l.y - y) ** 2 < r * r && (!best || o.z > best.o.z)) best = { o, part: o.at ? o.at(l) : null, z };
    }
    return best;
  };
  const tell = (h, cx, cy) => { if (!h) { hint.classList.remove('on'); return; } hint.textContent = h.o.say(h.part); const w = hint.offsetWidth; hint.style.transform = `translate(${Math.min(cx + 16, W - w - 8)}px, ${cy + 20}px)`; hint.classList.add('on'); };

  addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) return; const h = pick(e.clientX, e.clientY); if (!h) return;
    e.preventDefault(); e.stopPropagation(); getSelection()?.removeAllRanges();
    const o = h.o, p = onPlane(e.clientX, e.clientY, h.z); px = e.clientX; py = e.clientY; moved = 0;
    held = { o, id: e.pointerId, z: h.z, off: { x: o.x - p.x, y: o.y - p.y }, part: o.work && o.work[h.part] ? h.part : null, at: performance.now() }; if (held.part) o.grab = (() => { const l = local(o, p), g = o.grabPart(l); return 'x' in g ? { x: l.x - g.x } : g; })();
    o.goal = null; o.press && o.press(1); document.body.classList.add('desk-hold'); hint.classList.remove('on'); held.p = p; touch();
  }, { capture: true, passive: false });
  addEventListener('pointermove', (e) => {
    if (!held) { if (e.pointerType === 'touch') return; if (!where && !over) return; const h = pick(e.clientX, e.clientY); if (!!h !== !!over) document.body.classList.toggle('desk-over', !!h); if (h || over) tell(h, e.clientX, e.clientY); over = h; return; }
    if (e.pointerId !== held.id) return; moved += Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; held.p = onPlane(px, py, held.z); if (held.part) held.o.work[held.part](local(held.o, held.p), held.o); touch();
  }, { passive: true });
  const letGo = (e) => {
    if (!held || e.pointerId !== held.id) return; const { o, part, at } = held, tapped = e.type === 'pointerup' && moved < 7 && performance.now() - at < 600; held = null; document.body.classList.remove('desk-hold');
    o.press && o.press(0); if (part) { o.work.up && o.work.up(); if (tapped && o.wheel) o.wheel(1); } else if (tapped) { o.vx = o.vy = 0; o.tap ? o.tap() : ((o.vz = 700), (o.vr += (Math.random() - .5) * 5)); } else if (e.type === 'pointercancel') { o.vx = o.vy = o.vr = 0; } touch();
    addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, { capture: true }), 60);
  };
  const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  // a finger moving up or down scrolls the page (touch-action in styles.css); sideways picks the part up. No touch listener ever makes the page wait
  document.documentElement.addEventListener('pointerleave', () => { over = null; hint.classList.remove('on'); });

  /* ---- physics: gravity, friction, bumping into each other ---- */
  function step(dt) {
    let busy = false;
    for (const o of objs) {
      if (o.tick && o.tick(dt)) busy = true; if (o.pinned) continue;
      const mine = held && held.o === o && !held.part;
      if (mine) {
        busy = true; const lift = moved > 5 ? 74 : 8, k = Math.min(1, dt * 20), nx = o.x + (held.p.x + held.off.x - o.x) * k, ny = o.y + (held.p.y + held.off.y - o.y) * k;
        o.vx = lerp(o.vx, (nx - o.x) / dt, .35); o.vy = lerp(o.vy, (ny - o.y) / dt, .35); o.x = nx; o.y = ny; o.z += (lift - o.z) * Math.min(1, dt * 14); o.vz = 0; if (moved > 5) o.moved = true;
        const tw = (held.off.x * o.vy - held.off.y * o.vx) * -.00003; o.vr = lerp(o.vr, tw, .2);
      } else if (o.goal) {
        busy = true; if ((o.goal.wait -= dt) > 0) continue; const g = o.goal, k = 1 - Math.exp(-dt * 8.5), d = Math.hypot(g.x - o.x, g.y - o.y); o.x += (g.x - o.x) * k; o.y += (g.y - o.y) * k; o.r += (g.r - o.r) * k; o.s += (g.s - o.s) * k; o.vx = o.vy = o.vr = o.vz = 0; o.z += (Math.min(110, d * .5) - o.z) * Math.min(1, dt * 11); if (d < .4 && Math.abs(o.z) < .5) { Object.assign(o, { x: g.x, y: g.y, r: g.r, s: g.s, z: 0, goal: null }); }
      } else {
        if (o.z > 0 || o.vz > 0) { busy = true; o.vz -= 5600 * dt; o.z += o.vz * dt; if (o.z <= 0) { o.z = 0; o.vz = o.vz < -260 ? -o.vz * .26 : 0; o.vr *= .5; } }
        const f = Math.exp(-dt * (o.z > 2 ? .5 : 4.4)); o.vx *= f; o.vy *= f; o.vr *= f; o.x += o.vx * dt; o.y += o.vy * dt; if (Math.hypot(o.vx, o.vy) > 2 || Math.abs(o.vr) > .01) busy = true;
      }
      if (!o.goal) o.r += o.vr * dt;
      const m = 46 * o.s; if (o.x < m) { o.x = m; o.vx = Math.abs(o.vx) * .5; } if (o.x > W - m) { o.x = W - m; o.vx = -Math.abs(o.vx) * .5; } if (-o.y < m) { o.y = -m; o.vy = -Math.abs(o.vy) * .5; } const floor = narrow ? heroH : docH; if (-o.y > floor - m) { o.y = m - floor; o.vy = Math.abs(o.vy) * .5; }
      const wx = clamp(o.vy * -.00042, -.42, .42), wy = clamp(o.vx * .00042, -.42, .42), air = o.z > 3 ? 1 : 0; o.tx += (wx * air - o.tx) * Math.min(1, dt * 11); o.ty += (wy * air - o.ty) * Math.min(1, dt * 11); if (Math.abs(o.tx) + Math.abs(o.ty) > .002) busy = true;
    }
    for (let i = 0; i < objs.length; i++) for (let j = i + 1; j < objs.length; j++) {
      const a = objs[i], b = objs[j]; if (!a.free || !b.free || a.goal || b.goal || Math.abs(a.z - b.z) > 60 || a.z > 200) continue; if (Math.hypot(a.x - b.x, a.y - b.y) > 460 * S) continue;
      const ha = held && held.o === a, hb = held && held.o === b; let best = null;
      for (const p of a.hit) for (const q of b.hit) { const ca = Math.cos(a.r), sa = Math.sin(a.r), cb = Math.cos(b.r), sb = Math.sin(b.r), ax = (p[0] * ca - p[1] * sa) * a.s, ay = (p[0] * sa + p[1] * ca) * a.s, bx = (q[0] * cb - q[1] * sb) * b.s, by = (q[0] * sb + q[1] * cb) * b.s, dx = b.x + bx - a.x - ax, dy = b.y + by - a.y - ay, d = Math.hypot(dx, dy) || 1, pen = (p[2] * a.s + q[2] * b.s) - d; if (pen > 0 && (!best || pen > best.pen)) best = { pen, nx: dx / d, ny: dy / d, ax, ay, bx, by }; }
      if (!best || best.pen < .3) continue; busy = true; const { nx, ny, pen } = best, wa = ha ? 0 : hb ? 1 : .5, wb = 1 - wa, push = Math.min(pen, 26) * .6; a.x -= nx * push * wa; a.y -= ny * push * wa; b.x += nx * push * wb; b.y += ny * push * wb;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rel < 0) { const im = -rel * 1.35; a.vx -= im * nx * wa; a.vy -= im * ny * wa; b.vx += im * nx * wb; b.vy += im * ny * wb; const kr = .000035 * im; a.vr -= (best.ax * ny - best.ay * nx) * kr * wa * 2; b.vr += (best.bx * ny - best.by * nx) * kr * wb * 2; }
      if (wa) a.moved = true; if (wb) b.moved = true;
    }
    return busy;
  }

  /* ---- if drawing runs long, trade sharpness for speed, at most twice ---- */
  let slow = 0, drawn = 0, cuts = 0, was = false;
  const pace = (dt) => { if (!was || document.hidden || ++drawn < 40) return; slow = lerp(slow, dt, .06); if (slow > .024 && cuts < 2) { cuts++; fine *= .78; slow = 0; drawn = 0; gl.setPixelRatio(ratio()); touch(); } };

  /* ---- get every shader and texture onto the graphics card behind the intro, so nothing stutters when the parts land ---- */
  {
    const rest = () => new Promise((r) => setTimeout(r, 12)), hid = [], tex = new Set();
    scene.traverse((m) => { hid.push([m, m.visible, m.frustumCulled]); m.visible = true; m.frustumCulled = false; if (m.isMesh) for (const v of Object.values(m.material)) if (v && v.isTexture && v !== scene.environment && !v.isRenderTargetTexture) tex.add(v); });
    try { await gl.compileAsync(scene, cam); } catch (e) {}
    for (const v of tex) { gl.initTexture(v); await rest(); }
    gl.render(scene, cam); hid.forEach(([m, v, f]) => { m.visible = v; m.frustumCulled = f; }); await rest();
  }

  /* ---- draw ---- */
  let last = performance.now(), lastY = -1, night = Page.night;
  // where the sheet lies: on the hero, following the window (loose parts in between, or something thrown down the page), on the last button, or nowhere
  const place = (y) => {
    const seen = (o) => -o.y > y - 300 && -o.y < y + H + 300;
    if (objs.some((o) => o.free && -o.y > heroH + 60 && seen(o))) return 'follow';
    if (y < CH) return 'hero'; if (y > bT - H * 1.1 && y < bT + bH) return 'follow'; if (seen(big)) return 'end'; return null;
  };
  function frame(now) {
    raf = 0; if (gone) return; const dt = Math.min(.034, (now - last) / 1000) || .016; last = now; if (!started) { if (Page.ready) drop(); else return void setTimeout(touch, 60); }
    const y = scrollY, spot0 = where; where = place(y); if (where !== spot0) { const v = where || top + CH <= y || top >= y + H ? '' : 'hidden'; if (deskEl.style.visibility !== v) deskEl.style.visibility = v; dirty = true; } // already off the window: leave it, hiding it makes some browsers repaint the page
    let busy = false; for (let i = 0; i < 2; i++) busy = step(dt / 2) || busy;
    if (Math.abs(Page.night - night) > .002) { night += (Page.night - night) * Math.min(1, dt * 6); busy = true; } else night = Page.night;
    if (busy || held) wake(); const draw = where && (dirty || busy || held || (where === 'follow' && y !== lastY)); lastY = y; dirty = false; if (!draw) { was = false; return; }

    const was0 = top; top = clamp(where === 'hero' ? 0 : where === 'end' ? -big.y - CH / 2 : y - (CH - H) / 2, 0, Math.max(0, docH - CH)); const cx = W / 2, cy = -(top + CH / 2), k = NEAR / D;
    if (top !== was0) canvas.style.transform = `translateY(${top}px)`; gl.shadowMap.needsUpdate = true;
    cam.position.set(cx, cy - SOUTH, D); cam.updateMatrixWorld(); cam.projectionMatrix.makePerspective((-W / 2) * k, (W / 2) * k, (CH / 2 + SOUTH) * k, (-CH / 2 + SOUTH) * k, NEAR, FAR); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    key.target.position.set(cx, cy, 0); key.position.set(cx - 820, cy + 1050, 1500); key.intensity = lerp(1.9, 3.1, night); scene.environmentIntensity = lerp(.86, .5, night); paper.position.set(cx, cy, 0); paper.material.opacity = lerp(.2, .6, night);

    for (const o of objs) {
      const seen = -o.y > top - 500 && -o.y < top + CH + 500; o.root.visible = o.shade.visible = seen; if (!seen) continue;
      o.root.position.set(o.x, o.y, o.z * o.s); o.root.rotation.set(o.tx, o.ty, 0); o.g.rotation.z = o.r; o.root.scale.setScalar(o.s);
      const f = clamp(o.z / 260, 0, 1); o.shade.position.set(o.x + 3 * o.s, o.y - 5 * o.s, .4); o.shade.rotation.z = o.r; o.shade.scale.setScalar(o.s * (1 + f * .25)); o.shade.mat.opacity = lerp(.55, .8, night) * (1 - f) ** 2;
    }
    const bh = bH, u = y - bT; let any = false; // parts float up faster than the page
    for (const d of drift) {
      const travel = bh - H, py = d.y * (travel + H * .6) + H * .75 - u * d.sp + (d.sp - 1) * d.y * travel, vis = u > -H * 1.1 && u < bh && py > -500 && py < H + 500; d.hold.visible = vis; if (!vis) continue; any = true;
      const wob = u * .0016 + d.i * 1.7; d.hold.position.set(d.x * W, -(y + py), 130 + (d.i % 3) * 70); d.hold.rotation.set(-.35 + Math.sin(wob) * .75, Math.cos(wob * .8) * .8, d.i + wob * .6); d.hold.scale.setScalar(S * d.s * (W <= 760 ? .95 : 1.15));
    }
    const lying = objs.some((o) => o.root.visible); paper.visible = lying; if (!lying) gl.shadowMap.needsUpdate = false;
    if (lying || any) { gl.render(scene, cam); empty = false; } else if (!empty) { gl.render(scene, cam); empty = true; } pace(dt); was = true;
  }
  let empty = false; addEventListener('scroll', () => { moving = performance.now(); if (place(scrollY) !== where || where === 'follow') wake(); if (over) { over = null; document.body.classList.remove('desk-over'); hint.classList.remove('on'); } }, { passive: true }); awake = true; touch();
  window.Desk = { objs, redraw: touch, settle(s = 4) { for (let i = 0; i < s * 90; i++) step(1 / 90); touch(); }, get info() { return { where, ratio: gl.getPixelRatio(), size: [canvas.width, canvas.height], draws: gl.info.render.frame, tris: gl.info.render.triangles }; } };
  sharpen.forEach((go) => setTimeout(go, 1500));
  // a busy computer can take the graphics memory back. Step aside while it does (the plain page is underneath) and set the desk again after
  const root = document.documentElement, put = (n) => gl.initTexture(n);
  canvas.addEventListener('webglcontextlost', () => { gone = true; canvas.style.visibility = 'hidden'; root.classList.remove('gl'); });
  canvas.addEventListener('webglcontextrestored', async () => {
    relight(); skies[0] = trackSky('#c08a12', true); skies[1] = trackSky('#17171f', false); lib.toggle.ball.mat.envMap = skies[Page.off ? 1 : 0];
    for (const n in sharpened) try { const t = sharpened[n]; t.source = new T.Source(await createImageBitmap(await (await fetch(`objects/sharp/${n}.webp`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })); t.needsUpdate = true; put(t); } catch (e) {}
    gone = false; canvas.style.visibility = ''; root.classList.add('gl'); touch();
  });
})();
