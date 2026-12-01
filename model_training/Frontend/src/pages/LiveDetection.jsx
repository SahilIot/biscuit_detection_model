import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";
import { loadSettings } from "../services/settings";
import PageHeader from "../components/PageHeader";
import Card from "../components/Card";
import Field from "../components/Field";
import StatCard from "../components/StatCard";
import Badge from "../components/Badge";

const DIRECTIONS = ["BOTTOM TO TOP", "TOP TO BOTTOM", "LEFT TO RIGHT", "RIGHT TO LEFT"];

export default function LiveDetection() {
  const settings = loadSettings();
  const [cfg, setCfg] = useState({
    source: "video", // "video" or "hikvision"
    confidence: 0.5,
    direction: "BOTTOM TO TOP",
    line1: 0.4,
    line2: 0.6,
  });
  const [status, setStatus] = useState({ running: false, frame: 0, count: 0, line1: 0, line2: 0, unique: 0, fps: 0, status: "IDLE", conveyor: "EMPTY" });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);

  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }));

  // poll status while running
  useEffect(() => {
    if (!status.running) return;
    timer.current = setInterval(async () => {
      try {
        setStatus(await api.getLiveStatus());
      } catch (e) {
        setMessage({ tone: "bad", text: "Lost connection: " + e.message });
        setStatus((s) => ({ ...s, running: false, status: "ERROR" }));
      }
    }, 700);
    return () => clearInterval(timer.current);
  }, [status.running]);

  async function start() {
    setBusy(true);
    setMessage(null);
    try {
      await api.startDetection({ ...cfg, videoPath: settings.videoPath, modelPath: settings.modelPath });
      setStatus(await api.getLiveStatus());
    } catch (e) {
      setMessage({ tone: "bad", text: "Could not start: " + e.message });
    }
    setBusy(false);
  }

  async function stop() {
    await api.stopDetection();
    setStatus((s) => ({ ...s, running: false, status: "STOPPED" }));
  }

  async function checkCamera() {
    setBusy(true);
    setMessage({ tone: "info", text: "Testing Hikvision camera..." });
    try {
      const r = await api.testCamera(settings);
      setMessage({ tone: r.ok ? "good" : "bad", text: r.message });
    } catch (e) {
      setMessage({ tone: "bad", text: e.message });
    }
    setBusy(false);
  }

  const vertical = cfg.direction.includes("TOP") || cfg.direction.includes("BOTTOM");
  const lineStyle = (p) => (vertical ? { top: `${p * 100}%`, left: 0, right: 0, height: 0 } : { left: `${p * 100}%`, top: 0, bottom: 0, width: 0 });

  return (
    <>
      <PageHeader title="Live Detection" subtitle="Run detection, tracking and line counting on a video file or the Hikvision camera">
        <Badge tone={status.running ? "good" : "info"}>{status.status}</Badge>
      </PageHeader>

      {message && <div className={"alert alert-" + message.tone}>{message.text}</div>}

      <div className="live-layout">
        <div>
          <Card title="Video feed">
            <div className="video-box">
              {settings.useMock ? (
                status.running && (
                  <div className={"belt " + (vertical ? "belt-v" : "belt-h")}>
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span key={i} className="fake-biscuit" style={{ animationDelay: `${i * -0.7}s`, [vertical ? "left" : "top"]: `${10 + (i % 4) * 22}%` }}>
                        <i>{(0.7 + (i % 3) * 0.1).toFixed(2)}</i>
                      </span>
                    ))}
                  </div>
                )
              ) : (
                status.running && <img src={api.streamUrl()} alt="live stream" className="video-img" />
              )}
              {!status.running && <div className="video-placeholder">Press Start to begin</div>}
              <div className="count-line line-1" style={lineStyle(cfg.line1)}><span>LINE 1</span></div>
              <div className="count-line line-2" style={lineStyle(cfg.line2)}><span>LINE 2</span></div>
            </div>
            {settings.useMock && <p className="muted small">Mock preview. With the real backend this area shows the annotated MJPEG stream.</p>}
          </Card>

          <div className="grid-4 mt">
            <StatCard label="Final count" value={status.count} tone="good" />
            <StatCard label="Line 1 crossed" value={status.line1} />
            <StatCard label="Line 2 crossed" value={status.line2} />
            <StatCard label="FPS" value={status.fps} hint={`Frame ${status.frame}`} />
          </div>
        </div>

        <Card title="Controls">
          <Field label="Input source">
            <select value={cfg.source} onChange={(e) => set("source", e.target.value)} disabled={status.running}>
              <option value="video">Video file ({settings.videoPath})</option>
              <option value="hikvision">Hikvision CCTV (RTSP)</option>
            </select>
          </Field>

          <Field label={`Confidence: ${cfg.confidence.toFixed(2)}`}>
            <input type="range" min="0.1" max="0.95" step="0.05" value={cfg.confidence} onChange={(e) => set("confidence", Number(e.target.value))} disabled={status.running} />
          </Field>

          <Field label="Movement direction">
            <select value={cfg.direction} onChange={(e) => set("direction", e.target.value)} disabled={status.running}>
              {DIRECTIONS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>

          <Field label={`Line 1 position: ${Math.round(cfg.line1 * 100)}%`}>
            <input type="range" min="0.05" max="0.95" step="0.01" value={cfg.line1} onChange={(e) => set("line1", Number(e.target.value))} disabled={status.running} />
          </Field>

          <Field label={`Line 2 position: ${Math.round(cfg.line2 * 100)}%`}>
            <input type="range" min="0.05" max="0.95" step="0.01" value={cfg.line2} onChange={(e) => set("line2", Number(e.target.value))} disabled={status.running} />
          </Field>

          <div className="btn-row">
            {!status.running ? (
              <button className="btn btn-primary" onClick={start} disabled={busy}>▶ Start</button>
            ) : (
              <button className="btn btn-danger" onClick={stop}>■ Stop</button>
            )}
            <button className="btn btn-ghost" onClick={checkCamera} disabled={busy || status.running}>Test camera</button>
          </div>

          <div className="divider" />
          <div className="kv"><span>Conveyor</span><Badge tone={status.conveyor === "PRESENT" ? "good" : "warn"}>{status.conveyor}</Badge></div>
          <div className="kv"><span>Unique IDs</span><strong>{status.unique}</strong></div>
        </Card>
      </div>
    </>
  );
}
