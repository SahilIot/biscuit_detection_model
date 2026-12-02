import ThemeToggle from "./ThemeToggle.jsx";

// Bar at the top of every page. Theme icons are on the left side.
export default function TopBar() {
  return (
    <header className="topbar">
      <ThemeToggle />
    </header>
  );
}