// THE ONLY FILE you edit when the backend is ready.
// 1) In the app go to Settings -> turn OFF "Use mock data" and set the API URL.
// 2) Make your backend (FastAPI / Flask) expose the endpoints below.
import { loadSettings } from "./settings";
import * as mock from "./mockData";

const base = () => loadSettings().apiBaseUrl.replace(/\/$/, "");

async function request(path, options = {}) {
  const res = await fetch(base() + path, {
    headers: options.body instanceof FormData ? {} : { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

const post = (path, data) => request(path, { method: "POST", body: JSON.stringify(data) });

// pick mock or real depending on Settings
const pick = (mockFn, realFn) => (...args) =>
  loadSettings().useMock ? mockFn(...args) : realFn(...args);

export const api = {
  health: pick(mock.health, () => request("/api/health")),

  // Live detection / counting  (deployment/video_detection.py, counting/*.py)
  startDetection: pick(mock.startDetection, (cfg) => post("/api/detection/start", cfg)),
  stopDetection: pick(mock.stopDetection, () => post("/api/detection/stop", {})),
  getLiveStatus: pick(mock.getLiveStatus, () => request("/api/detection/status")),
  testCamera: pick(mock.testCamera, (cfg) => post("/api/camera/test", cfg)), // deployment/cctv_check.py
  streamUrl: () => `${base()}/api/detection/stream`, // MJPEG stream shown in an <img>

  // Dashboard / counting results (outputs/diagnostic_results)
  getDashboard: pick(mock.getDashboard, () => request("/api/dashboard")),
  getCountingSummary: pick(mock.getCountingSummary, () => request("/api/counting/summary")),
  getTrackingLog: pick(mock.getTrackingLog, () => request("/api/counting/tracking-log")),

  // Size measurement (counting/size_measure.py)
  getSizeResults: pick(mock.getSizeResults, () => request("/api/size/results")),

  // Evaluation (evaluation/test_model.py, test_model_photos.py)
  getEvaluation: pick(mock.getEvaluation, () => request("/api/evaluation")),
  testImage: pick(mock.testImage, (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return request("/api/evaluation/image", { method: "POST", body: fd });
  }),

  // Training (training/train_model.py, fine_tuning.py)
  getTrainingRuns: pick(mock.getTrainingRuns, () => request("/api/training/runs")),
  startTraining: pick(mock.startTraining, (cfg) => post("/api/training/start", cfg)),
  getTrainingStatus: pick(mock.getTrainingStatus, () => request("/api/training/status")),
  stopTraining: pick(mock.stopTraining, () => post("/api/training/stop", {})),
};
