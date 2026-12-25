/* Page behaviour: headline, bar, lights, pinned words, footer.
   The 3D desk (desk.js) talks to this file through window.Page. */
(() => {
  const C = window.CONTENT, root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---- fill the page from content.js ---- */
  const H = C.headline;
  $('#headline').innerHTML =
    `<span class="n">${esc(H.name)}</span>` +
    H.lines.map((l) => `<span>${l.map((p) => `<span>${esc(p)}</span>`).join(' ')}</span>`).join('') +
    `<span>${H.last.map((p) => `<span>${esc(p)}</span>`).join(' ')} <span class="word" id="word">${H.words.map((w, i) => `<span${i ? ' aria-hidden="true"' : ' class="in"'}>${esc(w)}.</span>`).join('')}</span></span>`;

  const icon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 10V4.6a1.4 1.4 0 0 1 2.8 0V9m0-.6a1.4 1.4 0 0 1 2.7 0v1m0-.3a1.4 1.4 0 0 1 2.7 0v3.4A5.5 5.5 0 0 1 9.700 18c-2 0-3-.8-4-2.300L3.600 12.400c-.8-1.300.9-2.500 1.900-1.300L7 12.700"/></svg>';
  const W = window.WORLDS;
  const opener = (o) => `<div class="work-intro" data-say="${esc(o.lead.replace(/,$/, ''))}" data-sub="${esc(o.say || o.rest)}"><h2 class="big"><b>${esc(o.lead)}</b> ${esc(o.rest)}</h2><p>${esc(o.note)}</p></div>`;
  const card = (p, link) => (p.layout === 'left' ? '<div class="pair">' : '') + `
      <article class="case ${p.layout}" id="${p.id}" data-say="${esc(p.title.replace(/\.$/, ''))}" data-sub="${esc(p.line)}">
        <div class="world" data-demo="${p.demo}"></div>
        <div class="cap">
          <div><h3><b>${esc(p.title)}</b> ${esc(p.line)}</h3><p>${esc(p.kind)}</p></div>
          ${link ? `<a class="more" href="${p.id}.html" aria-label="Read the ${esc(p.title)} case">Read the case</a>` : ''}
        </div>
      </article>` + (p.layout === 'right' ? '</div>' : '');
  $('#work').innerHTML = opener(C.workIntro) + C.projects.map((p) => card(p, true)).join('');
  $('#paper').innerHTML = opener(C.paper) + C.paper.pieces.map((p) => card(p, false)).join('');
  $('#early').innerHTML = opener(C.early) + `<ul class="shelf">${C.early.items.map((p) => `<li><a href="${esc(p.href)}" target="_blank" rel="noopener"><div class="slab" style="background:${p.tone}">${W.pic(p.img, '')}</div><h3><b>${esc(p.title)}</b> ${esc(p.line)}</h3><p>${esc(p.when)}, on Behance</p></a></li>`).join('')}</ul>`;

  $('#belief-text').innerHTML = C.belief.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ');
  $('#verbs').innerHTML = C.verbs.map(([v, t]) => `<li><h3>${esc(v)}</h3><p>${esc(t)}</p></li>`).join('');
  $('#about').innerHTML = `<h2 class="big"><b class="n">${esc(C.about.lead)}</b> ${esc(C.about.rest)}</h2><dl>${C.about.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  $('#contact-title').textContent = C.contact.title; $('#contact-title').className = 'big';
  $('#mail').textContent = C.contact.email;
  $('#foot').innerHTML = C.contact.links.map(([t, h]) => `<a href="${esc(h)}"${/^http/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a>`).join('') + `<span>${esc(C.name)}, ${new Date().getFullYear()}</span>`;
  $('#bigname').innerHTML = LOGO.svg();

  /* ---- shared state, used by the desk ---- */
  const Page = window.Page = { calm, onLights: [], onTidy: [], onWord: [], word: 0, tidy: false, night: 0 };

  /* lights: the switch sets them, the pinned statement flips them while you are in it */
  let off = root.dataset.lights === 'off', flipped = false;
  const applyLights = () => {
    const dark = off !== flipped;
    root.dataset.lights = dark ? 'off' : 'on'; Page.night = dark ? 1 : 0; Page.off = off;
    $('#lightsBtn').textContent = off ? 'Lights on' : 'Lights off'; $('#lightsBtn').setAttribute('aria-pressed', off);
    Page.onLights.forEach((f) => f());
  };
  Page.setLights = (v) => { off = v; try { localStorage.setItem('lights', v ? 'off' : 'on'); } catch (e) {} applyLights(); };
  $('#lightsBtn').addEventListener('click', () => Page.setLights(!off));

  // bring the playable pieces to life
  [...C.projects, ...C.paper.pieces].forEach((p) => {
    const art = $('#' + p.id), world = $('.world', art);
    W[p.demo](world, () => art.classList.add('used'));
    if (p.tag) world.insertAdjacentHTML('beforeend', `<div class="tagline">${icon}${esc(p.tap && matchMedia('(hover: none), (max-width: 760px)').matches ? p.tap : p.tag)}</div>`);
    const more = $('.more', art); if (more) more.addEventListener('click', () => { world.style.viewTransitionName = 'world'; });
  });
  W.travel(document);
  // coming back from a case, its picture lands where it came from
  addEventListener('pagereveal', (e) => {
    const from = window.navigation && navigation.activation && navigation.activation.from && navigation.activation.from.url || ''; if (!e.viewTransition) return;
    $$('.world').forEach((w) => (w.style.viewTransitionName = ''));
    const p = C.projects.find((q) => from.includes(q.id)); if (!p) return; const w = $('.world', $('#' + p.id)); w.style.viewTransitionName = 'world'; e.viewTransition.finished.finally(() => (w.style.viewTransitionName = ''));
  });

  Page.setTidy = (v) => {
    Page.tidy = v; $('#tidyBtn').textContent = v ? 'Mess it up' : 'Tidy up'; $('#tidyBtn').setAttribute('aria-pressed', v);
    Page.onTidy.forEach((f) => f());
  };
  $('#tidyBtn').addEventListener('click', () => {
    Page.setTidy(!Page.tidy);
    if (scrollY > innerHeight * .6) Glide.to(0);
  });

  /* the last word */
  const words = $$('#word > span');
  Page.setWord = (i, byHand) => {
    const n = words.length, next = ((i % n) + n) % n;
    if (byHand) Page.wordTouched = true;
    if (next === Page.word) return;
    words.forEach((w, k) => { w.className = k === next ? 'in' : k === Page.word ? 'up' : ''; w.setAttribute('aria-hidden', k !== next); });
    Page.word = next; if (!byHand) Page.onWord.forEach((f) => f(next));
  };
  if (!calm) setInterval(() => { if (!Page.wordTouched && scrollY < innerHeight && !document.hidden) Page.setWord(Page.word + 1); }, 2600);
  Page.setWeight = (t) => $('#headline').style.setProperty('--w', Math.round(200 + t * 700));

  /* say hello */
  Page.hello = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(C.contact.email); ok = true; } catch (e) {}
    $('#copied').textContent = ok ? ' is copied. Talk soon.' : ' (select and copy)';
    clearTimeout(Page.t); Page.t = setTimeout(() => ($('#copied').textContent = ''), 3600);
  };
  $('#hello').addEventListener('click', () => { Page.pressHello && Page.pressHello(); Page.hello(); });

  /* ---- the bar: sits on the edge of the desk, sticks to the top once you scroll past, and reads out what you are looking at.
     The sticking is plain CSS. Everything here is measured once and only looked up while scrolling. ---- */
  const bar = $('.bar'), say = $('.say'), fill = $('.say .fill'), sayB = $('.say b'), sayE = $('.say em'), head = $('#headline');
  const sayers = $$('[data-say]'), navs = $$('[data-nav]'), marks = $$('[data-nav-id]'), rule = $('#belief'), spans = $$('#belief-text span');
  let geo = null, saying = '', here = '', lit = -1, stuck = null, queued = false;
  const span = (el) => { const r = el.getBoundingClientRect(); return { el, a: r.top + scrollY, b: r.bottom + scrollY }; };
  const measure = () => {
    const seat = Math.round(head.getBoundingClientRect().bottom + scrollY + parseFloat(getComputedStyle(head).fontSize) * .24); root.style.setProperty('--seat', seat + 'px');
    geo = { h: innerHeight, bh: bar.offsetHeight, seat, say: sayers.map(span), nav: marks.map(span), rule: span(rule) }; read();
  };
  Page.deskTop = () => (geo || (measure(), geo)).seat + geo.bh; Page.barBottom = () => (stuck ? geo.bh : 0);
  const read = () => {
    queued = false; const y = scrollY, h = geo.h, line = y + h * .45, now = y >= geo.seat - 1;
    if (now !== stuck) { stuck = now; bar.classList.toggle('up', now); } // on the desk, things can lie on the bar; once it sticks it stays clear of them
    let cur = null; for (const s of geo.say) if (s.a <= line && s.b > line) cur = s; const top = y < h * .5;
    const b = top ? 'New' : cur ? cur.el.dataset.say : saying.split('|')[0] || 'Work', e = top ? 'Everything on this desk works. Go on.' : cur ? cur.el.dataset.sub : saying.split('|')[1] || '';
    if (b + '|' + e !== saying) { saying = b + '|' + e; sayB.textContent = b; sayE.textContent = e; if (!calm) sayB.parentNode.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    fill.style.transform = `scaleX(${cur && !top ? ((line - cur.a) / (cur.b - cur.a)).toFixed(3) : 0})`;
    let at = 'top'; for (const s of geo.nav) if (s.a <= y + h * .5) at = s.el.dataset.navId;
    if (at !== here) { here = at; navs.forEach((a) => (a.dataset.nav === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
    // pinned words light up one by one; the room goes dark while you read them
    const r = geo.rule, n = calm ? spans.length : Math.floor(clamp((y - r.a) / (r.b - r.a - h), 0, 1) * 1.35 * spans.length);
    if (n !== lit) { lit = n; spans.forEach((s, i) => s.classList.toggle('lit', i < n)); }
    const inside = r.a - y < h * .45 && r.b - y > h * .55; if (inside !== flipped) { flipped = inside; applyLights(); }
  };
  addEventListener('scroll', () => { if (!queued && geo) { queued = true; requestAnimationFrame(read); } }, { passive: true });
  { let t; const later = () => { clearTimeout(t); t = setTimeout(measure, 80); }; addEventListener('resize', later); new ResizeObserver(later).observe(document.body); new ResizeObserver(later).observe(head); }

  /* footer logo: the tiles under the pointer swell, the rest settle back */
  if (!calm && matchMedia('(hover: hover)').matches) {
    const big = $('#bigname'), tiles = $$('#bigname rect'), was = tiles.map(() => ''); let at = null;
    const swell = () => { const e = at; at = null; const b = big.firstChild.getBoundingClientRect(), u = b.width / 19; tiles.forEach((t, i) => { const p = LOGO.tiles[i], d = Math.hypot(e.clientX - b.left - (p.x + .5) * u, e.clientY - b.top - (p.y + .5) * u) / u, v = `scale(${(.7 + .42 * Math.exp(-d * d / 7)).toFixed(2)})`; if (v !== was[i]) t.style.transform = was[i] = v; }); };
    big.addEventListener('pointermove', (e) => { if (!at) requestAnimationFrame(() => at && swell()); at = e; }, { passive: true });
    big.addEventListener('pointerleave', () => { at = null; tiles.forEach((t, i) => (t.style.transform = was[i] = '')); });
  }

  /* ---- intro: the name fills the window, then folds down into the bar ---- */
  async function intro() {
    const box = $('.intro'), svg = (box.innerHTML = LOGO.svg(), $('svg', box));
    let seen = false; try { seen = sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch (e) {}
    const skip = calm || seen || scrollY > 40 || location.hash.length > 1;
    try { await Promise.race([Promise.all([document.fonts.load('900 100px "Mona Sans"'), document.fonts.load('640 100px "Mona Sans"')]), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    applyLights(); measure();
    if (skip) { box.classList.add('done'); Page.ready = true; root.classList.add('ready'); return; }
    bar.style.opacity = 0;
    // tiles drop into place across the whole window, then the logo flies to its spot in the bar
    const spread = [...svg.querySelectorAll('rect')], seat = $('.bar .tiles').getBoundingClientRect();
    svg.style.opacity = 1; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await Promise.all(spread.map((t, i) => t.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 460, delay: LOGO.tiles[i].x * 17 + ((i * 7) % 5) * 26, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'both' }).finished));
    await new Promise((r) => setTimeout(r, 300));
    const from = svg.getBoundingClientRect(); box.style.background = 'transparent';
    const to = `translate(${seat.left - from.left}px, ${seat.top - from.top}px) scale(${seat.width / from.width}, ${seat.height / from.height})`;
    await svg.animate([{ transform: 'none' }, { transform: to }], { duration: 820, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'forwards' }).finished;
    Page.ready = true; root.classList.add('ready'); bar.style.opacity = '';
    bar.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 560, easing: 'cubic-bezier(.7,0,.2,1)' });
    await svg.animate([{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }).finished;
    box.classList.add('done');
  }
  const settle = () => { if (Page.ready) return; $('.intro').classList.add('done'); Page.ready = true; root.classList.add('ready'); bar.style.opacity = ''; };
  setTimeout(settle, 4800); // whatever happens, the page is usable by now
  intro().catch(settle);
})();
