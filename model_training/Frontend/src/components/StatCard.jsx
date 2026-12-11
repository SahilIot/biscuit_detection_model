import Icon from "./Icon.jsx";

export default function StatCard({ label, value, hint, tone = "default", icon }) {
  return (
    <div className={"stat tone-" + tone}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {icon && <span className="stat-icon"><Icon name={icon} size={18} /></span>}
      </div>
      <span className="stat-value">{value}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}