/* The logo: "urek" laid in small square tiles, on a grid of 19 by 6. Drawn from this one map everywhere it appears. */
window.LOGO = (() => {
  const MAP = ['...............#...', '#..#.#.##..##..#..+', '#..#.##...#..#.#.+.', '#..#.#....####.#+..', '#..#.#....#....#.+.', '.###.#.....###.#..+'];
  const tiles = MAP.flatMap((row, y) => [...row].map((c, x) => (c === '.' ? null : { x, y, red: c === '+' })).filter(Boolean));
  const svg = (attrs = '') => `<svg class="tiles" viewBox="0 0 190 60" fill="currentColor" ${attrs}>${tiles.map((t) => `<rect x="${t.x * 10 + .6}" y="${t.y * 10 + .6}" width="8.8" height="8.8" rx="1.6"${t.red ? ' class="r"' : ''}/>`).join('')}</svg>`;
  document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = svg('aria-hidden="true"'); });
  return { tiles, svg };
})();
