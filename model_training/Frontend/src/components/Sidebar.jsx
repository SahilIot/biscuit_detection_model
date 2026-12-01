import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "▦" },
  { to: "/live", label: "Live Detection", icon: "◉" },
  { to: "/counting", label: "Counting Results", icon: "#" },
  { to: "/size", label: "Size Measurement", icon: "↔" },
  { to: "/evaluation", label: "Model Evaluation", icon: "✓" },
  { to: "/training", label: "Training", icon: "⚙" },
  { to: "/settings", label: "Settings", icon: "☰" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-logo">🍪</span>
        <div>
          <strong>Biscuit Detection</strong>
          <small>Conveyor monitoring</small>
        </div>
      </div>
      <nav>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === "/"}
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            <span className="nav-icon">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
