// Hero knowledge graph: lazy-loaded three.js renderer via 3d-force-graph, with the
// accessible text list served as static HTML by Graph.astro. If WebGL or the
// network is unavailable (or Save-Data is on), the figure stays as text only.

type NodeType = 'person' | 'project' | 'pub' | 'org' | 'skill';

interface KNode {
  id: string;
  type: NodeType;
  label: string;
  desc: string;
  href?: string;
  x?: number;
  y?: number;
  z?: number;
}

interface KLink {
  source: string | KNode;
  target: string | KNode;
  pred: string;
}

interface Payload {
  nodes: KNode[];
  links: KLink[];
  weights: Record<NodeType, number>;
  types: Record<string, string>;
  goSection: string;
}

const COLORS: Record<NodeType, string> = {
  person: '#e9d5ff',
  project: '#22d3ee',
  pub: '#e6eef3',
  org: '#a7f3d0',
  skill: '#fbbf24',
};

function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

export function initKnowledgeGraph(): void {
  const dataEl = document.getElementById('kg-data');
  const host = document.getElementById('kg-graph');
  if (!dataEl || !host) return;

  const payload = JSON.parse(dataEl.textContent || '{}') as Payload;
  const panel = document.getElementById('kg-panel') as HTMLElement | null;
  const typeEl = document.getElementById('kg-type');
  const titleEl = document.getElementById('kg-title');
  const descEl = document.getElementById('kg-desc');
  const relEl = document.getElementById('kg-rel');
  const linkEl = document.getElementById('kg-link') as HTMLAnchorElement | null;
  const closeBtn = document.getElementById('kg-close');
  const hint = document.getElementById('kg-hint');
  const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-kg-filter]'));

  const byId = new Map(payload.nodes.map((n) => [n.id, n]));
  const neighbors = new Map<string, Set<string>>(payload.nodes.map((n) => [n.id, new Set()]));
  for (const l of payload.links) {
    const s = typeof l.source === 'string' ? l.source : l.source.id;
    const t = typeof l.target === 'string' ? l.target : l.target.id;
    neighbors.get(s)?.add(t);
    neighbors.get(t)?.add(s);
  }

  let graph: any = null;
  let selected: KNode | null = null;
  let hovered: KNode | null = null;
  let filter: NodeType | null = null;
  let loadStarted = false;
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const focusNode = () => selected || hovered;

  function matches(n: KNode): boolean {
    const f = focusNode();
    if (f) return n.id === f.id || !!neighbors.get(f.id)?.has(n.id);
    if (filter) return n.type === filter || n.type === 'person';
    return true;
  }

  function linkActive(l: KLink): boolean {
    const f = focusNode();
    if (f) return l.source === f || l.target === f;
    if (filter) return matches(l.source as KNode) && matches(l.target as KNode);
    return true;
  }

  function refreshStyles(): void {
    if (!graph) return;
    const dimmed = !!(focusNode() || filter);
    graph.nodeColor((n: KNode) => (matches(n) ? COLORS[n.type] : rgba(COLORS[n.type], 0.22)));
    graph.linkColor((l: KLink) => {
      if (!dimmed) return '#cbd5e1';
      return linkActive(l) ? '#22d3ee' : 'rgba(148,163,184,0.45)';
    });
    // Width > 0 renders cylinders: radius = width/2 in world units (node radius is ~8.5-12.6).
    graph.linkWidth((l: KLink) => (dimmed ? (linkActive(l) ? 3.5 : 1.2) : 2));
  }

  function relationsOf(n: KNode) {
    return payload.links
      .filter((l) => l.source === n.id || l.target === n.id)
      .map((l) => {
        const out = l.source === n.id;
        const otherId = out ? (l.target as string) : (l.source as string);
        return { pred: l.pred, out, other: byId.get(otherId) };
      })
      .filter((r) => r.other);
  }

  function renderPanel(n: KNode | null): void {
    if (!panel) return;
    if (!n) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    if (typeEl) typeEl.textContent = payload.types[n.type] ?? n.type;
    if (titleEl) titleEl.textContent = n.label;
    if (descEl) descEl.textContent = n.desc;
    if (relEl) {
      relEl.replaceChildren(
        ...relationsOf(n).map((r) => {
          const li = document.createElement('li');
          li.textContent = r.out ? `${r.pred} → ${r.other!.label}` : `${r.other!.label} → ${r.pred}`;
          return li;
        }),
      );
    }
    if (linkEl) {
      if (n.href) {
        linkEl.hidden = false;
        linkEl.href = n.href;
        linkEl.textContent = payload.goSection;
      } else {
        linkEl.hidden = true;
      }
    }
  }

  function select(n: KNode | null): void {
    selected = n;
    renderPanel(selected);
    refreshStyles();
    if (graph && n && typeof n.x === 'number') {
      const d = 90;
      const r = 1 + d / Math.max(1, Math.hypot(n.x, n.y ?? 0, n.z ?? 0));
      graph.cameraPosition(
        { x: n.x * r, y: (n.y ?? 0) * r, z: (n.z ?? 0) * r },
        n,
        prefersReduced() ? 0 : 700,
      );
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.kgFilter || null;
      filter = (key as NodeType | null) || null;
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      select(null);
    });
  });

  closeBtn?.addEventListener('click', () => select(null));

  function markUnavailable(): void {
    host!.dataset.unavailable = 'true';
    if (hint) hint.textContent = host!.dataset.msgUnavailable || '';
  }

  function load(): void {
    if (loadStarted || graph) return;
    loadStarted = true;

    const connection = (navigator as any).connection;
    if (connection?.saveData) {
      markUnavailable();
      return;
    }
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) {
      markUnavailable();
      return;
    }

    import('3d-force-graph')
      .then(({ default: ForceGraph3D }) => {
        const reduced = prefersReduced();
        // v1.80 API: new ForceGraph3D(element, configOptions)
        const Ctor = ForceGraph3D as unknown as new (el: HTMLElement, cfg?: Record<string, unknown>) => any;
        const g = new Ctor(host!, { controlType: 'orbit', rendererConfig: { antialias: true, alpha: true } });
        graph = g;

        g.width(host!.clientWidth || 600)
          .height(host!.clientHeight || 480)
          .backgroundColor('rgba(0,0,0,0)')
          .showNavInfo(false)
          .graphData(payload)
          .nodeVal((n: KNode) => payload.weights[n.type] ?? 4)
          .nodeRelSize(5)
          .nodeResolution(12)
          .nodeOpacity(1)
          .nodeLabel((n: KNode) => n.label)
          .nodeColor((n: KNode) => (matches(n) ? COLORS[n.type] : rgba(COLORS[n.type], 0.22)))
          .linkColor(() => '#cbd5e1')
          .linkWidth(() => 2)
          .linkOpacity(1)
          .linkResolution(6)
          .enableNodeDrag(false)
          .warmupTicks(reduced ? 80 : 40)
          .cooldownTicks(reduced ? 0 : 90)
          .cooldownTime(reduced ? 0 : 3000)
          .onNodeHover((node: KNode | null) => {
            host!.style.cursor = node ? 'pointer' : 'grab';
            if ((hovered?.id ?? null) !== (node?.id ?? null)) {
              hovered = node || null;
              refreshStyles();
            }
          })
          .onNodeClick((node: KNode) => select(node === selected ? null : node))
          .onBackgroundClick(() => select(null));

        let fitted = false;
        const fit = () => {
          if (fitted) return;
          fitted = true;
          g.zoomToFit(reduced ? 0 : 500, 42);
        };
        g.onEngineStop(fit);
        window.setTimeout(fit, 1200);

        if (typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(() => {
            const w = host!.clientWidth;
            const h = host!.clientHeight;
            if (w > 0 && h > 0) g.width(w).height(h);
          }).observe(host!);
        }
      })
      .catch(() => markUnavailable());
  }

  if (typeof IntersectionObserver === 'undefined') {
    load();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(host);
  }
}
