// src/features/HexagonJoiner/HexagonJoiner.jsx
import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  createElement,
} from "react";
import styles from "./HexagonJoiner.module.css";

const HEX_SIZE = 56;
const PILL_HEIGHT = 36;
const PILL_MARGIN = 18;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function hexPoints(cx, cy, size) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${cx + size * Math.cos(a)},${cy + size * Math.sin(a)}`);
  }
  return pts.join(" ");
}

function nodeRadius(n) {
  const v = HEX_SIZE + PILL_MARGIN + PILL_HEIGHT / 2;
  const w = (n._pw || 176) / 2;
  return Math.max(HEX_SIZE, v, w);
}

const pairTouchDistance = (a, b) => nodeRadius(a) + nodeRadius(b) - 6;

// (kept here in case you want to call later)
function resolveOverlaps(nodes, width, height, iterations = 100) {
  const pts = nodes.map((n) => ({ id: n.id, x: n.x, y: n.y, _pw: n._pw }));
  const minX = HEX_SIZE + 8,
    minY = HEX_SIZE + 8,
    maxX = Math.max(width - HEX_SIZE - 8, minX + 20),
    maxY = Math.max(height - HEX_SIZE - 8, minY + 20);
  for (let it = 0; it < iterations; it++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i],
          b = pts[j],
          dx = b.x - a.x,
          dy = b.y - a.y,
          dist = Math.hypot(dx, dy) || 0.0001,
          target = pairTouchDistance(a, b);
        if (dist < target) {
          const o = (target - dist) / 2,
            ux = dx / dist,
            uy = dy / dist;
          a.x -= ux * o;
          a.y -= uy * o;
          b.x += ux * o;
          b.y += uy * o;
          moved = true;
        }
      }
    }
    for (const p of pts) {
      p.x = Math.max(minX, Math.min(maxX, p.x));
      p.y = Math.max(minY, Math.min(maxY, p.y));
    }
    if (!moved) break;
  }
  return pts;
}

export default function HexagonJoiner() {
  const canvasRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [nodes, setNodes] = useState([
    { id: "A", x: 140, y: 140, title: "Product A", keys: ["user_id"], _pw: null },
    {
      id: "B",
      x: 420,
      y: 140,
      title: "Product B",
      keys: ["user_id", "email"],
      _pw: null,
    },
  ]);
  const [dragging, setDragging] = useState(null);
  const [hoverTarget, setHoverTarget] = useState(null);

  const zoomIn = useCallback(() => setScale((s) => clamp(s + 0.1, 0.6, 2)), []);
  const zoomOut = useCallback(() => setScale((s) => clamp(s - 0.1, 0.6, 2)), []);
  const zoomReset = useCallback(() => setScale(1), []);

  // Ctrl/Cmd + wheel zoom
  useEffect(() => {
    function onWheel(e) {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      setScale((s) => clamp(s + (e.deltaY > 0 ? -0.1 : 0.1), 0.6, 2));
    }
    const el = canvasRef.current;
    if (el) el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      if (el) el.removeEventListener("wheel", onWheel);
    };
  }, []);

  // Drag behavior
  useEffect(() => {
    function onMove(e) {
      if (!dragging) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const inv = 1 / scale;
      let x = (e.clientX - rect.left) * inv - dragging.offsetX;
      let y = (e.clientY - rect.top) * inv - dragging.offsetY;
      const dnode = nodes.find((n) => n.id === dragging.id);

      let closest = null,
        best = Infinity,
        targetDist = null;
      for (const n of nodes) {
        if (n.id === dnode.id) continue;
        const dist = Math.hypot(n.x - x, n.y - y),
          target = pairTouchDistance({ ...dnode, x, y }, n),
          delta = dist - target;
        if (delta < best) {
          best = delta;
          closest = n;
          targetDist = target;
        }
      }
      if (closest && Math.hypot(closest.x - x, closest.y - y) <= targetDist) {
        const vx = x - closest.x,
          vy = y - closest.y,
          vlen = Math.hypot(vx, vy) || 1;
        x = closest.x + (vx / vlen) * targetDist;
        y = closest.y + (vy / vlen) * targetDist;
        setHoverTarget(closest.id);
      } else setHoverTarget(null);

      setNodes((p) => p.map((n) => (n.id === dnode.id ? { ...n, x, y } : n)));
    }

    function onUp() {
      if (!dragging) return;
      setDragging(null);
      setHoverTarget(null);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, nodes, scale]);

  function startDrag(e, node) {
    const rect = canvasRef.current.getBoundingClientRect();
    const inv = 1 / scale;
    setDragging({
      id: node.id,
      offsetX: (e.clientX - rect.left) * inv - node.x,
      offsetY: (e.clientY - rect.top) * inv - node.y,
    });
    if (e.currentTarget.setPointerCapture) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }

  const connections = nodes
    .filter((n) => n.attachedTo)
    .map((n) => ({ from: n, to: nodes.find((x) => x.id === n.attachedTo) }))
    .filter(Boolean);

  function connectionPath(a, b) {
    const x1 = a.x,
      y1 = a.y,
      x2 = b.x,
      y2 = b.y,
      mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2,
      dx = x2 - x1,
      dy = y2 - y1,
      len = Math.hypot(dx, dy) || 1,
      px = -dy / len,
      py = dx / len,
      o = 20;
    const cx = mx + px * o,
      cy = my + py * o;
    return {
      d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
      labelX: mx + px * 14,
      labelY: my + py * 14,
    };
  }

  // --- Render pieces (no JSX) ---

  // Header with actions
  const header = createElement(
    "div",
    { className: styles.header },
    createElement("h3", null, "Hexagon Joiner"),
    createElement(
      "div",
      { className: styles.actions },
      createElement("button", { onClick: zoomOut }, "−"),
      createElement("button", { onClick: zoomReset }, "100%"),
      createElement("button", { onClick: zoomIn }, "＋")
    )
  );

  // Connections SVG
  const connectionsEls = connections.map((c) => {
    const p = connectionPath(c.from, c.to);
    return createElement(
      "g",
      { key: `${c.from.id}-${c.to.id}` },
      createElement("path", {
        d: p.d,
        fill: "none",
        stroke: "#94a3b8",
        strokeWidth: 2,
        strokeLinecap: "round",
      }),
      createElement("rect", {
        x: p.labelX - 44,
        y: p.labelY - 11,
        width: 88,
        height: 22,
        rx: 11,
        fill: "#fff",
        stroke: "#e2e8f0",
      }),
      createElement(
        "text",
        {
          x: p.labelX,
          y: p.labelY + 5,
          fontSize: 12,
          textAnchor: "middle",
          fill: "#0f172a",
        },
        `${c.from.id} → ${c.to.id}`
      )
    );
  });

  const svgLayer = createElement(
    "svg",
    { className: styles.svg, style: { pointerEvents: "none" } },
    connectionsEls
  );

  // Nodes
  const nodeEls = nodes.map((node) => {
    const containerStyle = { left: node.x - 56, top: node.y - 56 };
    const svg = createElement(
      "svg",
      {
        width: 112,
        height: 112,
        onPointerDown: (e) => {
          e.preventDefault();
          startDrag(e, node);
        },
      },
      createElement("polygon", {
        points: hexPoints(56, 56, 56),
        fill: "url(#grad)",
        stroke: "#e2e8f0",
        strokeWidth: 1,
        style: { filter: "drop-shadow(0 6px 12px rgba(15,23,42,.06))" },
      }),
      createElement(
        "defs",
        null,
        createElement(
          "linearGradient",
          { id: "grad", x1: "0", x2: "1" },
          createElement("stop", { offset: "0%", stopColor: "#ffffff" }),
          createElement("stop", { offset: "100%", stopColor: "#f0f9ff" })
        )
      ),
      createElement(
        "text",
        {
          x: 56,
          y: 50,
          textAnchor: "middle",
          fontSize: 13,
          fontWeight: 600,
          fill: "#0f172a",
        },
        node.id
      )
    );

    const pill = createElement(
      "div",
      { className: styles.pill, style: { top: 56 + 18 } },
      createElement(
        "div",
        {
          title: node.title,
          style: {
            maxWidth: 360,
            fontSize: 12,
            fontWeight: 600,
            color: "#374151",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          },
        },
        node.title
      )
    );

    return createElement(
      "div",
      { key: node.id, className: styles.node, style: containerStyle },
      svg,
      pill
    );
  });

  const zoomWrapStyle = {
    transform: `scale(${scale})`,
    transformOrigin: "top left",
    width: `${100 / scale}%`,
    height: `${100 / scale}%`,
    position: "relative",
  };

  const zoomWrap = createElement(
    "div",
    { className: "hj-zoom-wrap", style: zoomWrapStyle },
    svgLayer,
    ...nodeEls
  );

  const canvasScroll = createElement(
    "div",
    { className: styles.canvasScroll },
    zoomWrap
  );

  const canvas = createElement(
    "div",
    {
      ref: canvasRef,
      className: `${styles.canvas} ${styles.gridFixed}`,
    },
    canvasScroll
  );

  // Root
  return createElement(
    "div",
    { className: styles.root },
    header,
    canvas
  );
}
