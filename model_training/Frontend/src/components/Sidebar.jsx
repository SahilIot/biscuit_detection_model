import { NavLink } from "react-router-dom";
import Icon from "./Icon.jsx";

const sections = [
  { title: "Monitoring", links: [
    { to: "/", label: "Dashboard", icon: "dashboard" },
    { to: "/live", label: "Live Detection", icon: "live" },
    { to: "/counting", label: "Counting Results", icon: "counting" },
    { to: "/size", label: "Size Measurement", icon: "size" },
  ]},
  { title: "Model", links: [
    { to: "/evaluation", label: "Model Evaluation", icon: "evaluation" },
    { to: "/training", label: "Training", icon: "training" },
  ]},
  { title: "System", links: [{ to: "/settings", label: "Settings", icon: "settings" }] },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-logo">🍪</span>
        <div><strong>Biscuit Detection</strong><small>Conveyor monitoring</small></div>
      </div>

      <nav>
        {sections.map((sec) => (
          <div className="nav-section" key={sec.title}>
            <span className="nav-section-title">{sec.title}</span>
            {sec.links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === "/"}
                className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
                <span className="nav-icon"><Icon name={l.icon} /></span>
                {l.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}