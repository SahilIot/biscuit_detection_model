// Settings are kept in the browser. They mirror your backend .env / config.py
const KEY = "biscuit-settings";

export const defaultSettings = {
  useMock: true, // true = fake data (no backend). Set false once backend works.
  apiBaseUrl: "http://localhost:8000",
  modelPath: "models/best.pt",
  baseModelPath: "yolo26n.pt",
  videoPath: "data/videos/v1.mp4",
  cameraIp: "",
  cameraUsername: "admin",
  cameraPassword: "",
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}
