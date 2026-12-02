import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LiveDetection from "./pages/LiveDetection.jsx";
import CountingResults from "./pages/CountingResults.jsx";
import SizeMeasurement from "./pages/SizeMeasurement.jsx";
import ModelEvaluation from "./pages/ModelEvaluation.jsx";
import Training from "./pages/Training.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // close the phone menu after choosing a page
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Esc closes the menu
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={"app-shell" + (menuOpen ? " menu-open" : "")}>
      {/* shown only on tablets / phones */}
      <header className="mobile-header">
        <button
          type="button"
          className="menu-btn"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        <span className="mobile-title">🍪 Biscuit Vision</span>
      </header>

      <Sidebar />
      <div className="backdrop" onClick={() => setMenuOpen(false)} />

      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/live" element={<LiveDetection />} />
          <Route path="/counting" element={<CountingResults />} />
          <Route path="/size" element={<SizeMeasurement />} />
          <Route path="/evaluation" element={<ModelEvaluation />} />
          <Route path="/training" element={<Training />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}