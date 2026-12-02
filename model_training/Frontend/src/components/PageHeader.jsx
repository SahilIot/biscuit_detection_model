import ThemeToggle from "./ThemeToggle.jsx";

export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <span className="eyebrow">Biscuit Detection</span>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="page-actions">
        <ThemeToggle />
        {children}
      </div>
    </div>
  );
}