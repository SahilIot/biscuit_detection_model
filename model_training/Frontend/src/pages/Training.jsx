import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";
import { loadSettings } from "../services/settings";
import PageHeader from "../components/PageHeader";
import Card from "../components/Card";
import Field from "../components/Field";
import DataTable from "../components/DataTable";
import Badge from "../components/Badge";

export default function Training() {
  const settings = loadSettings();
  const [form, setForm] = useState({ mode: "train", baseModel: settings.baseModelPath, epochs: 50, imgsz: 640, batch: 16 });
  const [job, setJob] = useState({ running: false, epoch: 0, total: 0, loss: 0 });
  const [runs, setRuns] = useState([]);
  const [error, setError] = useState("");
  const timer = useRef(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const loadRuns = () => api.getTrainingRuns().then(setRuns);

  useEffect(() => {
    loadRuns();
  }, []);

  useEffect(() => {
    if (!job.running) return;
    timer.current = setInterval(async () => {
      try {
        const s = await api.getTrainingStatus();
        setJob(s);
        if (!s.running) loadRuns();
      } catch (e) {
        setError(e.message);
      }
    }, 800);
    return () => clearInterval(timer.current);
  }, [job.running]);

  async function start() {
    setError("");
    try {
      await api.startTraining(form);
      setJob({ running: true, epoch: 0, total: form.epochs, loss: 0 });
    } catch (e) {
      setError("Could not start training: " + e.message);
    }
  }

  async function stop() {
    await api.stopTraining();
    setJob((j) => ({ ...j, running: false }));
  }

  const percent = job.total ? Math.round((job.epoch / job.total) * 100) : 0;
  const pct = (v) => (v * 100).toFixed(1) + "%";

  const cols = [
    { key: "id", label: "ID" },
    { key: "date", label: "Date" },
    { key: "type", label: "Type" },
    { key: "base", label: "Base model" },
    { key: "epochs", label: "Epochs" },
    { key: "imgsz", label: "Img" },
    { key: "batch", label: "Batch" },
    { key: "precision", label: "Precision", render: (r) => pct(r.precision) },
    { key: "recall", label: "Recall", render: (r) => pct(r.recall) },
    { key: "map50", label: "mAP50", render: (r) => pct(r.map50) },
    { key: "map50_95", label: "mAP50-95", render: (r) => pct(r.map50_95) },
  ];

  return (
    <>
      <PageHeader title="Training" subtitle="Train or fine-tune the YOLO model and compare experiments" />
      {error && <div className="alert alert-bad">{error}</div>}

      <div className="grid-2">
        <Card title="New training run">
          <Field label="Mode">
            <select value={form.mode} onChange={(e) => set("mode", e.target.value)} disabled={job.running}>
              <option value="train">Train from base model</option>
              <option value="fine-tune">Fine-tune existing model</option>
            </select>
          </Field>
          <Field label="Base model"><input value={form.baseModel} onChange={(e) => set("baseModel", e.target.value)} disabled={job.running} /></Field>
          <div className="grid-3">
            <Field label="Epochs"><input type="number" min="1" value={form.epochs} onChange={(e) => set("epochs", Number(e.target.value))} disabled={job.running} /></Field>
            <Field label="Image size"><input type="number" step="32" value={form.imgsz} onChange={(e) => set("imgsz", Number(e.target.value))} disabled={job.running} /></Field>
            <Field label="Batch"><input type="number" min="1" value={form.batch} onChange={(e) => set("batch", Number(e.target.value))} disabled={job.running} /></Field>
          </div>
          <div className="btn-row">
            {!job.running ? <button className="btn btn-primary" onClick={start}>▶ Start training</button> : <button className="btn btn-danger" onClick={stop}>■ Stop</button>}
          </div>
        </Card>

        <Card title="Progress">
          <div className="kv"><span>Status</span><Badge tone={job.running ? "good" : "info"}>{job.running ? "TRAINING" : "IDLE"}</Badge></div>
          <div className="kv"><span>Epoch</span><strong>{job.epoch} / {job.total}</strong></div>
          <div className="kv"><span>Loss</span><strong>{job.loss}</strong></div>
          <div className="progress"><div className="progress-fill" style={{ width: percent + "%" }} /></div>
          <p className="muted small">{percent}% complete</p>
        </Card>
      </div>

      <Card title="Experiment history" className="mt">
        <DataTable columns={cols} rows={[...runs].reverse()} pageSize={8} />
      </Card>
    </>
  );
}
