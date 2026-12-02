// Tiny dependency-free SVG line chart.
export default function LineChart({ data, labels, height = 180, color = "#f5a524" }) {
  const W = 600;
  const H = height;
  const pad = 28;
  const max = Math.max(...data, 1);
  const stepX = (W - pad * 2) / Math.max(data.length - 1, 1);
  const pts = data.map((v, i) => [pad + i * stepX, H - pad - (v / max) * (H - pad * 2)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const area = `${pad},${H - pad} ${line} ${pad + (data.length - 1) * stepX},${H - pad}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img">
      {[0, 0.5, 1].map((t) => {
        const y = H - pad - t * (H - pad * 2);
        return (
          <g key={t}>
            <line x1={pad} x2={W - pad} y1={y} y2={y} className="chart-grid" />
            <text x={4} y={y + 4} className="chart-text">{Math.round(max * t)}</text>
          </g>
        );
      })}
      <polygon points={area} style={{ fill: color }} opacity="0.12" />
      <polyline points={line} fill="none" style={{ stroke: color }} strokeWidth="2.5" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="3.5" style={{ fill: color }} />
      ))}
      {labels && pts.map((p, i) => (
        <text key={i} x={p[0]} y={H - 8} textAnchor="middle" className="chart-text">{labels[i]}</text>
      ))}
    </svg>
  );
}
