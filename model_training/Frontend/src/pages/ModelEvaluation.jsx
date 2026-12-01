import { useEffect, useState } from "react";
import { api } from "../services/api";
import PageHeader from "../components/PageHeader";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import DataTable from "../components/DataTable";
import Loading from "../components/Loading";

const pct = (v) => (v * 100).toFixed(1) + "%";

export default function ModelEvaluation() {
  const [ev, setEv] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getEvaluation().then(setEv);
  }, []);

  function onPick(e) {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setPreview(URL.createObjectURL(f));
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      setResult(await api.testImage(file));
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  if (!ev) return <Loading />;

  const classCols = [
    { key: "name", label: "Class" },
    { key: "precision", label: "Precision", render: (r) => pct(r.precision) },
    { key: "recall", label: "Recall", render: (r) => pct(r.recall) },
    { key: "map50", label: "mAP50", render: (r) => pct(r.map50) },
  ];

  return (
    <>
      <PageHeader title="Model Evaluation" subtitle="Validation metrics and a quick photo test" />

      <div className="grid-4">
        <StatCard label="Precision" value={pct(ev.metrics.precision)} />
        <StatCard label="Recall" value={pct(ev.metrics.recall)} />
        <StatCard label="mAP50" value={pct(ev.metrics.map50)} tone="good" />
        <StatCard label="mAP50-95" value={pct(ev.metrics.map50_95)} />
      </div>

      <div className="grid-2 mt">
        <Card title="Per-class results">
          <DataTable columns={classCols} rows={ev.perClass} pageSize={5} />
        </Card>

        <Card title="Test a photo">
          <input type="file" accept="image/*" onChange={onPick} />
          <div className="btn-row">
            <button className="btn btn-primary" onClick={run} disabled={!file || busy}>
              {busy ? "Detecting..." : "Run detection"}
            </button>
          </div>
          {error && <div className="alert alert-bad">{error}</div>}
          {preview && (
            <div className="photo-box">
              <img src={preview} alt="uploaded" />
              {result && result.detections.map((d) => (
                <div key={d.id} className="det-box" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, height: `${d.h}%` }}>
                  <span>{d.label} {d.confidence}</span>
                </div>
              ))}
            </div>
          )}
          {result && <p className="muted">{result.detections.length} biscuits detected in {result.filename}</p>}
        </Card>
      </div>
    </>
  );
}
