import { useEffect, useRef, useState } from "react";

// Dependency-free SVG line chart that measures its own width, so the text
// stays readable on phones and on very large monitors.
export default function LineChart({ data, labels, height = 180, color = "var(--chart-1)" }) {
  const boxRef = useRef(null);
  const [W, setW] = useState(600);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setW(Math.max(240, Math.round(el.clientWidth)));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = Math.max(height, Math.min(340, Math.round(W * 0.3)));
  const pad = 30;
  const max = Math.max(...data, 1);
  const stepX = (W - pad * 2) / Math.max(data.length - 1, 1);
  const pts = data.map((v, i) => [pad + i * stepX, H - pad - (v / max) * (H - pad * 2)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const area = `${pad},${H - pad} ${line} ${pad + (data.length - 1) * stepX},${H - pad}`;
  const labelEvery = stepX < 36 ? 2 : 1; // skip every other label when it is crowded

  return (
    <div ref={boxRef} className="chart-box">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="chart" role="img">
        {[0, 0.5, 1].map((t) => {
          const y = H - pad - t * (H - pad * 2);
          return (
            <g key={t}>
              <line x1={pad} x2={W - pad} y1={y} y2={y} className="chart-grid" />
              <text x={2} y={y + 4} className="chart-text">{Math.round(max * t)}</text>
            </g>
          );
        })}
        <polygon points={area} style={{ fill: color }} opacity="0.14" />
        <polyline points={line} fill="none" style={{ stroke: color }} strokeWidth="3" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r="3.5" style={{ fill: color }} />
        ))}
        {labels && pts.map((p, i) => (i % labelEvery === 0 ? (
          <text key={i} x={p[0]} y={H - 8} textAnchor="middle" className="chart-text">{labels[i]}</text>
        ) : null))}
      </svg>
    </div>
  );
}