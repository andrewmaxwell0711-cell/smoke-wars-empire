// Shared DOM helpers: formatting, escaping, animated counters.
export const money = (n) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

export function compact(n) {
  const a = Math.abs(n), sign = n < 0 ? '-' : '';
  if (a >= 1e6) return sign + '$' + (a / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M';
  if (a >= 1e4) return sign + '$' + (a / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K';
  return money(n);
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const $ = (sel, root = document) => root.querySelector(sel);

const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const prefersReducedMotion = () => reduced;

// Animate a numeric text node from its last value to a new one.
const tweens = new WeakMap();
export function countTo(el, value, format = money, ms = 650) {
  if (!el) return;
  const from = tweens.has(el) ? tweens.get(el).value : value;
  const prev = tweens.get(el);
  if (prev && prev.raf) cancelAnimationFrame(prev.raf);
  const state = { value, raf: 0 };
  tweens.set(el, state);
  if (reduced || from === value) {
    el.textContent = format(value);
    return;
  }
  el.classList.remove('tick-up', 'tick-down');
  void el.offsetWidth;
  el.classList.add(value > from ? 'tick-up' : 'tick-down');
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = format(from + (value - from) * e);
    if (k < 1) state.raf = requestAnimationFrame(step);
  };
  state.raf = requestAnimationFrame(step);
}
