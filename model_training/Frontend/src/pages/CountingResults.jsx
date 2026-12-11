import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import PageHeader from "../components/PageHeader";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import DataTable from "../components/DataTable";
import Badge from "../components/Badge";
import Loading from "../components/Loading";

export default function CountingResults() {
  const [summary, setSummary] = useState(null);
  const [rows, setRows] = useState([]);
  const [onlyCounted, setOnlyCounted] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getCountingSummary().then(setSummary);
    api.getTrackingLog().then(setRows);
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((r) => (!onlyCounted || r.counted) && (search === "" || String(r.track_id).includes(search))),
    [rows, onlyCounted, search]
  );

  function downloadCsv() {
    if (!rows.length) return;
    const head = Object.keys(rows[0]).join(",");
    const body = filtered.map((r) => Object.values(r).join(",")).join("\n");
    const blob = new Blob([head + "\n" + body], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tracking_log.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (!summary) return <Loading />;

  const columns = [
    { key: "frame", label: "Frame" },
    { key: "track_id", label: "Track ID" },
    { key: "center_x", label: "Center X" },
    { key: "center_y", label: "Center Y" },
    { key: "confidence", label: "Conf." },
    { key: "state", label: "State", render: (r) => <Badge tone={r.counted ? "good" : "info"}>{r.state}</Badge> },
    { key: "line1_crossed", label: "Line 1", render: (r) => (r.line1_crossed ? "✓" : "–") },
    { key: "line2_crossed", label: "Line 2", render: (r) => (r.line2_crossed ? "✓" : "–") },
    { key: "counted", label: "Counted", render: (r) => (r.counted ? "Yes" : "No") },
  ];

  return (
    <>
      <PageHeader title="Counting Results" subtitle="Two-line biscuit tracking summary and tracking log">
        <button className="btn btn-ghost" onClick={downloadCsv}>⬇ Download CSV</button>
      </PageHeader>

      <div className="grid-4">
        <StatCard label="Final count" value={summary.finalCount} tone="good" />
        <StatCard label="Line 1 crossed" value={summary.line1Crossed} />
        <StatCard label="Line 2 crossed" value={summary.line2Crossed} />
        <StatCard label="Unique tracker IDs" value={summary.uniqueIds} hint={`${summary.framesProcessed} frames`} />
      </div>

      <Card title="Run configuration" className="mt">
        <div className="kv-grid">
          <div className="kv"><span>Model</span><strong className="break">{summary.model}</strong></div>
          <div className="kv"><span>Video</span><strong className="break">{summary.video}</strong></div>
          <div className="kv"><span>Confidence</span><strong>{summary.confidence}</strong></div>
          <div className="kv"><span>Direction</span><strong>{summary.direction}</strong></div>
          <div className="kv"><span>Line 1 Y</span><strong>{summary.line1Y}</strong></div>
          <div className="kv"><span>Line 2 Y</span><strong>{summary.line2Y}</strong></div>
        </div>
      </Card>

      <Card title="Tracking log" className="mt">
        <div className="toolbar">
          <input placeholder="Search track ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <label className="check">
            <input type="checkbox" checked={onlyCounted} onChange={(e) => setOnlyCounted(e.target.checked)} />
            Only counted
          </label>
        </div>
        <DataTable columns={columns} rows={filtered} pageSize={12} />
      </Card>
    </>
  );
}
