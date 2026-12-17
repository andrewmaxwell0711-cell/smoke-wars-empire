// Particle effects on a single full-screen canvas. The loop only runs while particles exist,
// so an idle game costs no frames. Respects prefers-reduced-motion and the low-effects setting.
export class Particles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = [];
    this.running = false;
    this.enabled = true;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.step = this.step.bind(this);
  }

  resize() {
    this.canvas.width = innerWidth * this.dpr;
    this.canvas.height = innerHeight * this.dpr;
  }

  burst(x, y, { count = 36, colors = ['#ffe3a1', '#e2b04f', '#fff6d8'], speed = 6, gravity = 0.18, kind = 'spark', life = 60 } = {}) {
    if (!this.enabled) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
      this.items.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.4, life: life * (0.6 + Math.random() * 0.6), age: 0, size: 1.5 + Math.random() * 2.5, color: colors[i % colors.length], gravity, kind, rot: Math.random() * 6 });
    }
    this.start();
  }

  coins(fromEl, toEl, count = 10) {
    if (!this.enabled || !fromEl || !toEl) return;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      this.items.push({ x: a.left + a.width / 2 + (Math.random() - 0.5) * 60, y: a.top + a.height / 2, tx: b.left + b.width / 2, ty: b.top + b.height / 2, age: -i * 3, life: 50, kind: 'coin', size: 5, color: '#e2b04f' });
    }
    this.start();
  }

  smoke(x, y, count = 14) {
    if (!this.enabled) return;
    for (let i = 0; i < count; i++) {
      this.items.push({ x: x + (Math.random() - 0.5) * 40, y, vx: (Math.random() - 0.5) * 0.6, vy: -0.6 - Math.random() * 0.8, life: 120, age: 0, size: 10 + Math.random() * 16, color: '200,195,186', gravity: 0, kind: 'smoke' });
    }
    this.start();
  }

  start() {
    if (!this.running) {
      this.running = true;
      requestAnimationFrame(this.step);
    }
  }

  step() {
    const c = this.ctx, d = this.dpr;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    this.items = this.items.filter((p) => p.age < p.life);
    for (const p of this.items) {
      p.age++;
      if (p.age < 0) continue;
      const t = p.age / p.life;
      if (p.kind === 'coin') {
        const e = t * t * (3 - 2 * t);
        const x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e - Math.sin(Math.PI * e) * 80;
        c.globalAlpha = 1 - Math.max(0, t - 0.85) * 6;
        c.fillStyle = p.color;
        c.beginPath();
        c.ellipse(x, y, p.size * Math.abs(Math.cos(p.age * 0.3)) + 1, p.size, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#7d5314';
        c.stroke();
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.98;
      if (p.kind === 'smoke') {
        const r = p.size * (1 + t * 2);
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(${p.color},${0.18 * (1 - t)})`);
        g.addColorStop(1, `rgba(${p.color},0)`);
        c.globalAlpha = 1;
        c.fillStyle = g;
        c.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      } else {
        c.globalAlpha = 1 - t;
        c.fillStyle = p.color;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot + p.age * 0.1);
        c.fillRect(-p.size, -p.size / 3, p.size * 2, p.size / 1.5);
        c.restore();
      }
    }
    c.globalAlpha = 1;
    if (this.items.length) requestAnimationFrame(this.step);
    else {
      c.clearRect(0, 0, innerWidth, innerHeight);
      this.running = false;
    }
  }
}

// Ambient smoke for the intro screen: a lightweight looping canvas that stops when hidden.
export function ambientSmoke(canvas) {
  const c = canvas.getContext('2d');
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  let w, h, raf = 0, stopped = false;
  const puffs = [];
  const size = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  };
  size();
  for (let i = 0; i < 26; i++) puffs.push({ x: Math.random() * w, y: h * (0.5 + Math.random() * 0.6), r: 60 + Math.random() * 120, v: 0.1 + Math.random() * 0.35, a: Math.random() * 6 });
  const frame = () => {
    if (stopped) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    for (const p of puffs) {
      p.y -= p.v;
      p.a += 0.004;
      p.x += Math.sin(p.a) * 0.3;
      if (p.y < -p.r) {
        p.y = h + p.r;
        p.x = Math.random() * w;
      }
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, 'rgba(214,204,190,0.07)');
      g.addColorStop(1, 'rgba(214,204,190,0)');
      c.fillStyle = g;
      c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    raf = requestAnimationFrame(frame);
  };
  frame();
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
}
