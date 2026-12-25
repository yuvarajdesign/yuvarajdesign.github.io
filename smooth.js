/* The feel of the scroll. Lenis (lenis.dev) eases the mouse wheel; touch, scrollbar and keyboard stay the browser's own.
   If Lenis can't load, or the visitor asked for less motion, the page scrolls the ordinary way. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  const plain = (to) => (typeof to === 'number' ? scrollTo({ top: to, behavior: calm ? 'auto' : 'smooth' }) : to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
  const Glide = window.Glide = { to: plain, hold() {}, free() {} };
  // a phone already glides under the finger, and does it off the main thread: leave it alone
  if (calm || !window.Lenis || matchMedia('(hover: none)').matches) return;

  // follows the wheel closely and lands softly: smooth, never late
  const lenis = new Lenis({ autoRaf: true, lerp: .14, wheelMultiplier: 1.05, gestureOrientation: 'vertical' });
  root.style.scrollBehavior = 'auto';

  // a jump takes longer the further it goes, but never drags
  const ease = (t) => (t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
  Glide.to = (to) => { const y = typeof to === 'number' ? to : scrollY + to.getBoundingClientRect().top, far = Math.abs(y - scrollY) / innerHeight; lenis.scrollTo(to, { duration: Math.min(2, .8 + far * .14), easing: ease }); };
  Glide.hold = () => lenis.stop(); Glide.free = () => lenis.start();

  addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || a.target === '_blank') return;
    const u = new URL(a.href); if (u.origin !== location.origin || u.pathname !== location.pathname || u.hash.length < 2) return;
    const goal = document.getElementById(decodeURIComponent(u.hash.slice(1))); if (!goal) return;
    e.preventDefault(); if (location.hash !== u.hash) history.pushState(null, '', u.hash);
    if (a.classList.contains('skip')) { goal.tabIndex = -1; goal.focus({ preventScroll: true }); }
    Glide.to(goal);
  });
})();
