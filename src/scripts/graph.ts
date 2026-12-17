// Hero knowledge graph: a lightweight pseudo-3D canvas renderer (no three.js).
// Deterministic force layout in 3D, slow rotation with perspective projection on a
// 2D canvas, depth-faded edges, labels and neighbour highlighting. The accessible
// relation list is rendered as static HTML by Graph.astro.

type NodeType = 'person' | 'project' | 'pub' | 'org' | 'skill';

interface PayloadNode {
  id: string;
  type: NodeType;
  label: string;
  short?: string;
  desc: string;
  href?: string;
}

interface PayloadLink {
  source: string;
  target: string;
  pred: string;
}

interface Payload {
  nodes: PayloadNode[];
  links: PayloadLink[];
  types: Record<string, string>;
  goSection: string;
}

interface GNode extends PayloadNode {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  px: number;
  py: number;
  pz: number;
  ps: number;
}

interface GLink {
  s: GNode;
  t: GNode;
  pred: string;
}

const COLORS: Record<NodeType, string> = {
  person: '#e9d5ff',
  project: '#22d3ee',
  pub: '#e6eef3',
  org: '#a7f3d0',
  skill: '#fbbf24',
};
const RADIUS: Record<NodeType, number> = { person: 11, project: 8.5, pub: 7.5, org: 6, skill: 5 };
const ALWAYS_LABEL = new Set<NodeType>(['person', 'project', 'pub']);
const BG = '#0b1220';
const TEXT = '#e6eef3';
const MUTED = '#a8b3bf';
const ACCENT = '#22d3ee';

function layout(nodes: GNode[], links: GLink[], centerId: string): void {
  // Seeded PRNG so the layout is identical on every load.
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (const n of nodes) {
    n.x = (rnd() - 0.5) * 200;
    n.y = (rnd() - 0.5) * 200;
    n.z = (rnd() - 0.5) * 200;
    n.vx = n.vy = n.vz = 0;
  }
  const center = nodes.find((n) => n.id === centerId);
  const STEPS = 420;
  for (let it = 0; it < STEPS; it++) {
    const alpha = 1 - it / STEPS;
    for (let a = 0; a < nodes.length; a++) {
      for (let b = a + 1; b < nodes.length; b++) {
        const A = nodes[a];
        const B = nodes[b];
        let dx = A.x - B.x;
        let dy = A.y - B.y;
        let dz = A.z - B.z;
        const d2 = dx * dx + dy * dy + dz * dz + 0.01;
        const d = Math.sqrt(d2);
        const f = (1100 / d2) * alpha;
        dx /= d;
        dy /= d;
        dz /= d;
        A.vx += dx * f;
        A.vy += dy * f;
        A.vz += dz * f;
        B.vx -= dx * f;
        B.vy -= dy * f;
        B.vz -= dz * f;
      }
    }
    for (const { s: A, t: B } of links) {
      let dx = B.x - A.x;
      let dy = B.y - A.y;
      let dz = B.z - A.z;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.01;
      const f = (d - 62) * 0.03 * alpha;
      dx /= d;
      dy /= d;
      dz /= d;
      A.vx += dx * f;
      A.vy += dy * f;
      A.vz += dz * f;
      B.vx -= dx * f;
      B.vy -= dy * f;
      B.vz -= dz * f;
    }
    for (const n of nodes) {
      n.vx -= n.x * 0.004;
      n.vy -= n.y * 0.004;
      n.vz -= n.z * 0.004;
      n.x += n.vx;
      n.y += n.vy;
      n.z += n.vz;
      n.vx *= 0.6;
      n.vy *= 0.6;
      n.vz *= 0.6;
    }
    if (center) center.x = center.y = center.z = 0;
  }
  // Normalise to the unit sphere so fitting only depends on the canvas size.
  const R = Math.max(...nodes.map((n) => Math.hypot(n.x, n.y, n.z))) || 1;
  for (const n of nodes) {
    n.x /= R;
    n.y /= R;
    n.z /= R;
  }
}

export function initKnowledgeGraph(): void {
  const dataEl = document.getElementById('kg-data');
  const canvas = document.getElementById('kg-graph') as HTMLCanvasElement | null;
  if (!dataEl || !canvas || typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const payload = JSON.parse(dataEl.textContent || '{}') as Payload;
  const nodes: GNode[] = payload.nodes.map((n) => ({ ...n, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, px: 0, py: 0, pz: 0, ps: 1 }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const links: GLink[] = payload.links
    .map((l) => ({ s: byId.get(l.source)!, t: byId.get(l.target)!, pred: l.pred }))
    .filter((l) => l.s && l.t);
  const neighbors = new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set<string>()]));
  for (const l of links) {
    neighbors.get(l.s.id)!.add(l.t.id);
    neighbors.get(l.t.id)!.add(l.s.id);
  }
  layout(nodes, links, 'elena');

  const panel = document.getElementById('kg-panel') as HTMLElement | null;
  const typeEl = document.getElementById('kg-type');
  const titleEl = document.getElementById('kg-title');
  const descEl = document.getElementById('kg-desc');
  const relEl = document.getElementById('kg-rel');
  const linkEl = document.getElementById('kg-link') as HTMLAnchorElement | null;
  const closeBtn = document.getElementById('kg-close');
  const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-kg-filter]'));

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bodyFont = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  const monoFont = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';

  let W = 0;
  let H = 0;
  let S = 0;
  let dpr = 1;
  let rotY = 0.6;
  let rotX = -0.22;
  let hover: GNode | null = null;
  let selected: GNode | null = null;
  let filter: NodeType | null = null;
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let visible = true;
  let rafId = 0;
  // Motion model: slow automatic turn; while the pointer is over the canvas the graph
  // turns towards it (faster near the edges, still in the centre or over a node).
  // With prefers-reduced-motion it starts paused; the play button opts in.
  const AUTO_SPEED = 0.00016; // rad per ms, about 40 s per turn
  const HOVER_SPEED = 0.0018; // rad per ms per unit of pointer offset
  const TILT_RANGE = 0.8;
  const DEAD_ZONE = 0.08;
  const clampTilt = (v: number) => Math.max(-1.2, Math.min(1.2, v));
  let motionOn = !reducedQuery.matches;
  let pointerInside = false;
  let pointerNX = 0;
  let pointerNY = 0;
  let velY = AUTO_SPEED;
  let baseTilt = rotX;

  const label = (n: GNode) => n.short || n.label;
  const focusNode = () => selected || hover;
  const isActive = (n: GNode) => {
    const f = focusNode();
    if (f) return n === f || neighbors.get(f.id)!.has(n.id);
    if (filter) return n.type === filter || n.type === 'person';
    return true;
  };

  function resize(): void {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas!.clientWidth;
    H = canvas!.clientHeight;
    canvas!.width = Math.round(W * dpr);
    canvas!.height = Math.round(H * dpr);
    // Fit: the unit sphere (plus perspective growth and label room) stays inside the canvas.
    S = Math.max(40, Math.min(W * 0.39, H * 0.42));
  }

  function project(n: GNode): void {
    const cy = Math.cos(rotY);
    const sy = Math.sin(rotY);
    const cx = Math.cos(rotX);
    const sx = Math.sin(rotX);
    const x = n.x * cy - n.z * sy;
    let z = n.x * sy + n.z * cy;
    const y = n.y * cx - z * sx;
    z = n.y * sx + z * cx;
    const persp = 3.2 / (3.2 + z);
    n.px = W / 2 + x * S * persp;
    n.py = H / 2 + y * S * persp;
    n.pz = z;
    n.ps = persp;
  }

  function haloText(text: string, x: number, y: number, color: string): void {
    ctx!.lineWidth = 4;
    ctx!.lineJoin = 'round';
    ctx!.strokeStyle = BG;
    ctx!.strokeText(text, x, y);
    ctx!.fillStyle = color;
    ctx!.fillText(text, x, y);
  }

  function draw(): void {
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, W, H);
    nodes.forEach(project);
    const f = focusNode();
    const emphasis = !!(f || filter);

    // Edges, depth-faded: nearer edges are brighter.
    for (const l of links) {
      const on = f ? l.s === f || l.t === f : filter ? isActive(l.s) && isActive(l.t) : true;
      const depth = 0.5 + 0.5 * (1 - (l.s.pz + l.t.pz + 2) / 4);
      ctx!.strokeStyle = on && emphasis ? ACCENT : MUTED;
      ctx!.globalAlpha = (on ? (emphasis ? 0.95 : 0.55) : 0.1) * depth;
      ctx!.lineWidth = on && emphasis ? 1.6 : 1;
      ctx!.beginPath();
      ctx!.moveTo(l.s.px, l.s.py);
      ctx!.lineTo(l.t.px, l.t.py);
      ctx!.stroke();
    }

    // Nodes, back to front, with a soft glow and a light rim.
    const order = [...nodes].sort((a, b) => b.pz - a.pz);
    for (const n of order) {
      const act = isActive(n);
      const r = RADIUS[n.type] * n.ps * (n === f ? 1.3 : 1);
      ctx!.globalAlpha = act ? 1 : 0.18;
      if (act) {
        ctx!.shadowColor = COLORS[n.type];
        ctx!.shadowBlur = n === f ? 18 : 8;
      }
      ctx!.fillStyle = COLORS[n.type];
      ctx!.beginPath();
      ctx!.arc(n.px, n.py, r, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.shadowBlur = 0;
      if (n === selected) {
        ctx!.lineWidth = 2;
        ctx!.strokeStyle = TEXT;
        ctx!.beginPath();
        ctx!.arc(n.px, n.py, r + 4, 0, Math.PI * 2);
        ctx!.stroke();
      }
    }

    // Node labels.
    ctx!.font = `500 12.5px ${bodyFont}`;
    ctx!.textBaseline = 'middle';
    ctx!.textAlign = 'start';
    // Front-most and most important labels win; a label overlapping one already
    // placed is skipped for this frame (it reappears as the graph rotates).
    const PRIORITY: Record<NodeType, number> = { person: 0, project: 1, pub: 2, org: 3, skill: 4 };
    const placed: { x: number; y: number; w: number; h: number }[] = [];
    const labelOrder = [...nodes].sort((a, b) =>
      a === f ? -1 : b === f ? 1 : PRIORITY[a.type] - PRIORITY[b.type] || a.pz - b.pz,
    );
    for (const n of labelOrder) {
      const act = isActive(n);
      if (!act || !(ALWAYS_LABEL.has(n.type) || f || filter)) continue;
      const text = label(n);
      const gap = RADIUS[n.type] * n.ps + 6;
      const w = ctx!.measureText(text).width;
      // Keep labels inside the canvas: flip to the left side near the right edge.
      const flip = n.px + gap + w > W - 8;
      const x = flip ? n.px - gap - w : n.px + gap;
      const box = { x: x - 3, y: n.py - 9, w: w + 6, h: 18 };
      if (n !== f && placed.some((p) => box.x < p.x + p.w && box.x + box.w > p.x && box.y < p.y + p.h && box.y + box.h > p.y)) continue;
      placed.push(box);
      ctx!.globalAlpha = n.pz > 0.55 && !f ? 0.6 : 1;
      haloText(text, x, n.py, TEXT);
    }

    // Predicates on the focused node's edges.
    if (f) {
      ctx!.font = `11px ${monoFont}`;
      ctx!.textAlign = 'center';
      ctx!.globalAlpha = 1;
      for (const l of links) {
        if (l.s !== f && l.t !== f) continue;
        haloText(l.pred, (l.s.px + l.t.px) / 2, (l.s.py + l.t.py) / 2, MUTED);
      }
      ctx!.textAlign = 'start';
    }
    ctx!.globalAlpha = 1;
  }

  function hit(x: number, y: number): GNode | null {
    let best: GNode | null = null;
    let bd = Infinity;
    for (const n of nodes) {
      const d = Math.hypot(n.px - x, n.py - y);
      if (d < RADIUS[n.type] * n.ps + 8 && (d < bd || (best && n.pz < best.pz && d < bd + 4))) {
        best = n;
        bd = d;
      }
    }
    return best;
  }

  function relationsOf(n: GNode) {
    return links
      .filter((l) => l.s === n || l.t === n)
      .map((l) => (l.s === n ? { pred: l.pred, other: l.t, out: true } : { pred: l.pred, other: l.s, out: false }));
  }

  function renderPanel(): void {
    if (!panel) return;
    if (!selected) {
      panel.hidden = true;
      return;
    }
    const n = selected;
    panel.hidden = false;
    if (typeEl) typeEl.textContent = payload.types[n.type] ?? n.type;
    if (titleEl) titleEl.textContent = n.label;
    if (descEl) descEl.textContent = n.desc;
    if (relEl) {
      relEl.replaceChildren(
        ...relationsOf(n).map((r) => {
          const li = document.createElement('li');
          li.textContent = r.out ? `${r.pred} → ${r.other.label}` : `${r.other.label} → ${r.pred}`;
          return li;
        }),
      );
    }
    if (linkEl) {
      linkEl.hidden = !n.href;
      if (n.href) {
        linkEl.href = n.href;
        linkEl.textContent = payload.goSection;
      }
    }
  }

  function select(n: GNode | null): void {
    selected = n;
    renderPanel();
    draw();
  }

  const animated = () => motionOn;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = 0;
    velY = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      rotY += dx * 0.008;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    } else {
      hover = hit(e.clientX - rect.left, e.clientY - rect.top);
      canvas.style.cursor = hover ? 'pointer' : 'grab';
      // Remember where the pointer is; the animation loop turns the graph towards it.
      pointerInside = true;
      pointerNX = (e.clientX - rect.left) / rect.width - 0.5;
      pointerNY = (e.clientY - rect.top) / rect.height - 0.5;
    }
    if (!animated()) draw();
  });
  canvas.addEventListener('pointerup', (e) => {
    dragging = false;
    // Keep the tilt the user dragged to instead of drifting back.
    if (moved >= 5) baseTilt = clampTilt(rotX - (pointerInside ? pointerNY * TILT_RANGE : 0));
    canvas.style.cursor = 'grab';
    if (moved < 5) {
      const rect = canvas.getBoundingClientRect();
      const n = hit(e.clientX - rect.left, e.clientY - rect.top);
      select(n && n !== selected ? n : null);
    } else if (!animated()) draw();
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
    pointerInside = false;
    if (!animated()) draw();
  });
  canvas.addEventListener('keydown', (e) => {
    const step: Record<string, () => void> = {
      ArrowLeft: () => (rotY -= 0.15),
      ArrowRight: () => (rotY += 0.15),
      ArrowUp: () => (baseTilt = rotX = clampTilt(rotX - 0.12)),
      ArrowDown: () => (baseTilt = rotX = clampTilt(rotX + 0.12)),
      Escape: () => select(null),
    };
    const action = step[e.key];
    if (!action) return;
    e.preventDefault();
    action();
    draw();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = (btn.dataset.kgFilter as NodeType) || null;
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      select(null);
    });
  });
  closeBtn?.addEventListener('click', () => {
    select(null);
    canvas.focus();
  });

  // Play/pause control (also the opt-in when the system asks to reduce motion).
  const motionBtn = document.getElementById('kg-motion') as HTMLButtonElement | null;
  const hintEl = document.getElementById('kg-hint');
  const hintDefault = hintEl?.textContent ?? '';
  function syncMotionUi(): void {
    if (motionBtn) {
      const label = (motionOn ? motionBtn.dataset.labelPause : motionBtn.dataset.labelPlay) ?? '';
      motionBtn.dataset.state = motionOn ? 'playing' : 'paused';
      motionBtn.setAttribute('aria-label', label);
      motionBtn.title = label;
    }
    if (hintEl) {
      hintEl.textContent = !motionOn && reducedQuery.matches ? (hintEl.dataset.reduced ?? hintDefault) : hintDefault;
    }
  }
  motionBtn?.addEventListener('click', () => {
    motionOn = !motionOn;
    velY = 0;
    syncMotionUi();
    draw();
  });
  reducedQuery.addEventListener?.('change', () => {
    motionOn = !reducedQuery.matches;
    syncMotionUi();
    draw();
  });
  syncMotionUi();

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      resize();
      draw();
    }).observe(canvas);
  }
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    }).observe(canvas);
  }

  let lastFrame = performance.now();
  function loop(now: number): void {
    const dt = Math.min(64, Math.max(0, now - lastFrame));
    lastFrame = now;
    if (visible && motionOn) {
      if (!dragging) {
        let targetVel = selected ? 0 : AUTO_SPEED;
        let targetTilt = baseTilt;
        if (pointerInside) {
          const offset = Math.abs(pointerNX) < DEAD_ZONE ? 0 : pointerNX - Math.sign(pointerNX) * DEAD_ZONE;
          targetVel = hover ? 0 : offset * HOVER_SPEED;
          targetTilt = clampTilt(baseTilt + pointerNY * TILT_RANGE);
        }
        velY += (targetVel - velY) * (1 - Math.exp(-dt / 220));
        rotY += velY * dt;
        rotX += (targetTilt - rotX) * (1 - Math.exp(-dt / 320));
      }
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  resize();
  draw();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
  // Fonts may finish loading after the first frame; redraw labels with the final font.
  document.fonts?.ready.then(() => draw());
}
