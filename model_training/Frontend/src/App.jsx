
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LiveDetection from "./pages/LiveDetection.jsx";
import CountingResults from "./pages/CountingResults.jsx";
import SizeMeasurement from "./pages/SizeMeasurement.jsx";
import ModelEvaluation from "./pages/ModelEvaluation.jsx";
import Training from "./pages/Training.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />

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
