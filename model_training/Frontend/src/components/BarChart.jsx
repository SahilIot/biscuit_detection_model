// Simple histogram / bar chart. bars: [{ label, value }]
export default function BarChart({ bars, height = 180, color = "#4cc38a" }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div className="bars" style={{ height }}>
      {bars.map((b) => (
        <div className="bar-col" key={b.label}>
          <span className="bar-val">{b.value}</span>
          <div className="bar" style={{ height: `${(b.value / max) * 100}%`, background: color }} />
          <span className="bar-label">{b.label}</span>
        </div>
      ))}
    </div>
  );
}
