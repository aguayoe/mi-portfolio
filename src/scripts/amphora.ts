// Small decorative amphora drawn as a rotating point cloud on a <canvas data-amphora>.
// Static with prefers-reduced-motion; paused while off-screen.

function profile(y: number): number {
  if (y > 0.92) return 0.16;
  if (y > 0.62) return 0.12 + 0.02 * Math.sin((y - 0.62) * 10);
  if (y > 0.4) return 0.12 + ((0.62 - y) / 0.22) * 0.28;
  if (y > -0.45) return 0.4 + 0.06 * Math.cos((y + 0.02) * 3.2);
  if (y > -0.88) return (0.4 * (y + 0.88)) / 0.43 + 0.05;
  return 0.05;
}

function buildPoints(count: number) {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pts: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - 2 * rnd();
    const a = rnd() * Math.PI * 2;
    const r = profile(y);
    pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
  }
  // Handles: half-ellipses from the neck down to the shoulder, outside the body.
  for (const side of [-1, 1]) {
    for (let i = 0; i < count / 10; i++) {
      const t = rnd() * Math.PI;
      pts.push({ x: side * (0.14 + Math.sin(t) * 0.16), y: 0.72 - (1 - Math.cos(t)) * 0.1, z: (rnd() - 0.5) * 0.02 });
    }
  }
  return pts;
}

function mix(t: number): string {
  // amber (base) → cyan (rim)
  const r = Math.round(251 + (34 - 251) * t);
  const g = Math.round(191 + (211 - 191) * t);
  const b = Math.round(36 + (238 - 36) * t);
  return `rgb(${r},${g},${b})`;
}

export function initAmphoras(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-amphora]').forEach((cv) => {
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const pts = buildPoints(900);
    let rot = 0.5;
    let speed = 0.0009;
    let visible = true;
    let clock = 0;
    cv.addEventListener('pointerenter', () => (speed = 0.0026));
    cv.addEventListener('pointerleave', () => (speed = 0.0009));
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr)) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
      }
      const S = Math.min(W, H) * 0.44;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      // Tilt towards the viewer so the turn reads clearly on a body of revolution.
      const tilt = 0.32 + Math.sin(clock * 0.0007) * 0.08;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const X = p.x * c - p.z * s;
        let Z = p.x * s + p.z * c;
        const Y = p.y * ct - Z * st;
        Z = p.y * st + Z * ct;
        const k = 2.6 / (2.6 + Z);
        const twinkle = 0.75 + 0.25 * Math.sin(clock * 0.004 + i * 1.7);
        ctx.globalAlpha = (0.35 + 0.65 * (1 - (Z + 0.5))) * twinkle;
        ctx.fillStyle = mix((p.y + 1) / 2);
        const size = 1.5 * k;
        ctx.fillRect(W / 2 + X * S * k - size / 2, H / 2 - Y * S * k - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };
    draw();
    if (reduced) return;
    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver((es) => (visible = es.some((e) => e.isIntersecting))).observe(cv);
    }
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (visible) {
        rot += dt * speed;
        clock += dt;
        draw();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
}
