/* A case study page: reads its project from <body data-case> and lays out the chapters. */
(() => {
  const root = document.documentElement, id = document.body.dataset.case, S = window.STORIES, C = S[id], W = window.WORLDS;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const strip = (s) => s.replace(/"/g, '&quot;');
  root.style.setProperty('--tone', C.tone); root.style.setProperty('--tone-ink', C.ink);

  /* lights, shared with the pieces that use them */
  const Page = window.Page = { onLights: [], setLights(v) { root.dataset.lights = v ? 'off' : 'on'; try { localStorage.setItem('lights', v ? 'off' : 'on'); } catch (e) {} apply(); } };
  const btn = $('#lightsBtn'), apply = () => { const off = root.dataset.lights === 'off'; btn.textContent = off ? 'Lights on' : 'Lights off'; btn.setAttribute('aria-pressed', off); Page.onLights.forEach((f) => f()); };
  btn.addEventListener('click', () => Page.setLights(root.dataset.lights !== 'off'));

  const hand = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 10V4.6a1.4 1.4 0 0 1 2.8 0V9m0-.6a1.4 1.4 0 0 1 2.7 0v1m0-.3a1.4 1.4 0 0 1 2.7 0v3.4A5.500 5.500 0 0 1 9.700 18c-2 0-3-.8-4-2.300L3.600 12.400c-.8-1.300.9-2.500 1.900-1.300L7 12.700"/></svg>';
  const tag = (t) => (t ? `<div class="tagline">${hand}${t}</div>` : '');
  const shot = (n, cap, cls = '') => { const s = (window.SIZES || {})[n] || [600, 1299], long = s[1] / s[0] > 2.25; return `<figure class="${cls}"><div class="dev"><div class="glass"${long ? ' data-travel' : ''}>${W.pic(n, strip(cap))}</div></div><figcaption>${cap}</figcaption></figure>`; };
  const head = (c) => `<div class="say-it"><h2>${c.h}</h2>${(c.p || []).map((p) => `<p>${p}</p>`).join('')}</div>`;

  const lay = {
    tall: (c) => `${head(c)}<div class="hold">${shot(c.img, c.h, 'one')}</div>`,
    side: (c) => `${head(c)}<div class="few n${c.imgs.length}">${c.imgs.map(([n, t]) => shot(n, t)).join('')}</div>`,
    strip: (c) => `${head(c)}<div class="reel" tabindex="0" role="group" aria-label="${strip(c.h)} Screens, scroll sideways">${c.imgs.map(([n, t]) => shot(n, t)).join('')}</div>`,
    trio: (c) => `${head(c)}<div class="three">${c.imgs.map(([n, t], i) => `<figure><div class="sheetp">${W.pic(n, strip(t))}</div><figcaption>${t}</figcaption></figure>`).join('')}</div>`,
    steps: (c) => `${head(c)}<div class="walk"><div class="hold"><div class="dev"><div class="glass">${c.steps.map(([n, h], i) => W.pic(n, strip(h), i ? '' : 'on')).join('')}</div></div></div><ol>${c.steps.map(([n, h, t], i) => `<li${i ? '' : ' class="on"'}><div class="dev mini"><div class="glass">${W.pic(n, strip(h))}</div></div><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol></div>`,
    wide: (c) => `${head(c)}<div class="desks${c.two ? ' two' : ''}">${c.imgs.map(([n, t, k]) => `<figure class="${k || ''} ${n}"><div class="pane">${W.pic(n, strip(t))}</div><figcaption>${t}</figcaption></figure>`).join('')}</div>`,
    play: (c) => `${head(c)}<div class="case"><div class="world" data-demo="${c.demo}" data-tag="${strip(c.tag || '')}"></div></div>`,
  };
  const X = window.SCENES || {}; Object.keys(X).forEach((k) => { if (X[k].html) lay[k] = X[k].html; });
  const nextId = S.order[(S.order.indexOf(id) + 1) % S.order.length], N = S[nextId];
  $('#case').innerHTML = `
    <header class="c-top"><h1 class="big"><b>${C.title}</b> ${C.line}</h1></header>
    <div class="case c-play"><div class="world" data-demo="${C.demo}" data-tag="${strip(C.tag)}" style="view-transition-name:world"></div></div>
    <section class="c-lead" data-ch="In short"><p class="lead">${C.lead}</p><div><p>${C.more}</p><dl>${C.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
    ${C.chapters.map((c) => `<section class="ch ${c.type}${c.flip ? ' flipd' : ''}" data-ch="${strip(c.name)}"${c.at === undefined ? '' : ` data-at="${c.at}"`}${c.tone ? ` style="--tone:${c.tone}"` : ''}>${lay[c.type](c)}</section>`).join('')}
    <p class="blurs">Seeing soft smudges? That is where a client’s name or logo used to be. The numbers and people on these screens are sample data.</p>
    <a class="c-next" href="${nextId}.html" style="--t:${N.tone};--ti:${N.ink}" data-ch="Next up"><span>Next</span><strong>${N.title}</strong><em>${N.line}</em></a>`;

  $$('.world').forEach((w) => { const art = w.closest('.case'); W[w.dataset.demo](w, () => art.classList.add('used')); w.insertAdjacentHTML('beforeend', tag(w.dataset.tag)); });
  $$('.ch').forEach((s, i) => { const c = C.chapters[i]; if (X[c.type] && X[c.type].run) X[c.type].run(s, c); }); if (X.still) X.still(document);
  W.travel(document); apply();

  /* step by step: the phone follows the words */
  $$('.walk').forEach((w) => {
    const li = $$('ol > li', w), im = $$('.hold img', w);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const i = li.indexOf(e.target); li.forEach((l, k) => l.classList.toggle('on', k === i)); im.forEach((m, k) => m.classList.toggle('on', k === i)); }), { rootMargin: '-46% 0px -46% 0px' }); li.forEach((l) => io.observe(l));
  });

  /* rows you can pull with the mouse */
  $$('.reel').forEach((r) => {
    let on = false, x = 0, s = 0, v = 0, lx = 0;
    r.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; on = true; x = lx = e.clientX; s = r.scrollLeft; v = 0; r.classList.add('pull'); r.setPointerCapture(e.pointerId); });
    r.addEventListener('pointermove', (e) => { if (!on) return; r.scrollLeft = s - (e.clientX - x); v = v * .6 + (lx - e.clientX) * .4; lx = e.clientX; });
    const end = () => { if (!on) return; on = false; r.classList.remove('pull'); if (calm) return; const glide = () => { if (on || Math.abs(v) < .4) return; r.scrollLeft += v; v *= .94; requestAnimationFrame(glide); }; glide(); };
    r.addEventListener('pointerup', end); r.addEventListener('pointercancel', end);
    r.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); r.scrollBy({ left: d * 320, behavior: calm ? 'auto' : 'smooth' }); } });
  });

  /* on a phone the desktop screens are wider than the page: start in the middle, let a finger do the rest */
  const middle = () => $$('.pane').forEach((p) => { const wide = p.scrollWidth - p.clientWidth; if (wide > 4) { p.scrollLeft = wide / 2; p.tabIndex = 0; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'Scroll sideways to see the whole screen'); } });
  middle(); addEventListener('load', middle);

  /* on the clinic page one order follows you down, and says whose hands it is in */
  let hold = () => {};
  if (C.hands) {
    const slip = document.createElement('div'); slip.className = 'slip'; slip.setAttribute('aria-hidden', 'true'); slip.innerHTML = `<div><b></b><span>Order #200194</span></div><div>${C.hands.map(() => '<i></i>').join('')}</div>`; document.body.append(slip);
    const w = $('b', slip), d = $$('i', slip); let now = -2, box = [0, 0, 0];
    const fit = () => { box = [slip.offsetLeft + 6, innerHeight - parseFloat(getComputedStyle(slip).bottom) - slip.offsetHeight / 2, slip.offsetWidth - 12]; }; addEventListener('resize', fit);
    // it steps aside when words pass underneath it
    const words = () => [0, .5, 1].some((k) => { const e = document.elementFromPoint(box[0] + box[2] * k, box[1]); return e && /^(H2|H3|P|DT|DD|FIGCAPTION)$/.test(e.tagName) && !e.closest('.world, .stage'); });
    hold = (c) => { const at = c && c.dataset.at !== undefined ? +c.dataset.at : -1; if (slip.offsetParent !== null || at >= 0) { if (!box[2]) fit(); slip.classList.toggle('on', at >= 0 && !(box[2] > 0 && words())); } if (at === now) return; now = at; if (at < 0) return; w.textContent = C.hands[at][0]; slip.style.setProperty('--h', C.hands[at][1]); d.forEach((x, k) => { x.className = k < at ? 'past' : k === at ? 'here' : ''; }); };
  }

  /* the bar reads out the chapter: measured once, looked up while scrolling */
  const fill = $('.say .fill'), b = $('.say b'), em = $('.say em'), chs = $$('[data-ch]'); let was = '', tops = [], max = 1, queued = false;
  b.textContent = C.title; em.textContent = C.mention;
  const tick = () => {
    queued = false; const y = scrollY, mid = y + innerHeight * .5; fill.style.transform = `scaleX(${clamp(y / max, 0, 1).toFixed(3)})`;
    let c = null; for (let i = 0; i < chs.length; i++) if (tops[i] < mid) c = chs[i]; const t = c ? c.dataset.ch : C.mention; hold(c);
    if (t !== was) { was = t; em.textContent = t; if (!calm) em.parentNode.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  };
  const measure = () => { tops = chs.map((s) => s.getBoundingClientRect().top + scrollY); max = Math.max(1, document.documentElement.scrollHeight - innerHeight); tick(); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(tick); } }, { passive: true }); { let t; const later = () => { clearTimeout(t); t = setTimeout(measure, 80); }; addEventListener('resize', later); new ResizeObserver(later).observe(document.body); } measure();

  /* going on or going home, the picture comes along */
  addEventListener('pageswap', (e) => { const to = e.activation && e.activation.entry && e.activation.entry.url || ''; const w = $('.c-play .world'), n = $('.c-next'); if (to.includes(nextId)) { w.style.viewTransitionName = 'none'; n.style.viewTransitionName = 'world'; } });
})();
