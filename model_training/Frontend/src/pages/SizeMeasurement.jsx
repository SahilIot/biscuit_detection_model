import { useEffect, useState } from "react";
import { api } from "../services/api";
import PageHeader from "../components/PageHeader";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import DataTable from "../components/DataTable";
import BarChart from "../components/BarChart";
import Badge from "../components/Badge";
import Loading from "../components/Loading";

function histogram(values, binSize) {
  const min = Math.floor(Math.min(...values));
  const max = Math.ceil(Math.max(...values));
  const bins = [];
  for (let s = min; s < max; s += binSize) {
    bins.push({ label: String(s), value: values.filter((v) => v >= s && v < s + binSize).length });
  }
  return bins;
}

export default function SizeMeasurement() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    api.getSizeResults().then(setData);
  }, []);

  if (!data) return <Loading />;

  const { standard, range, summary, items } = data;
  const rows = filter === "ALL" ? items : items.filter((i) => i.status === filter);

  const columns = [
    { key: "id", label: "Biscuit #" },
    { key: "width", label: "Width (px)" },
    { key: "height", label: "Height (px)" },
    { key: "status", label: "Result", render: (r) => <Badge tone={r.status === "OK" ? "good" : "bad"}>{r.status}</Badge> },
  ];

  return (
    <>
      <PageHeader title="Size Measurement" subtitle="Biscuit width and height compared with the standard size" />

      <div className="grid-4">
        <StatCard label="Measured" value={summary.measured} />
        <StatCard label="OK" value={summary.ok} tone="good" />
        <StatCard label="Rejected" value={summary.reject} tone={summary.reject ? "bad" : "good"} />
        <StatCard label="Pass rate" value={summary.passRate + "%"} />
      </div>

      <div className="grid-2 mt">
        <Card title="Standard & accepted range">
          <div className="kv"><span>Standard width / height</span><strong>{standard.widthPx} × {standard.heightPx} px</strong></div>
          <div className="kv"><span>Tolerance</span><strong>±{standard.tolerance * 100}%</strong></div>
          <div className="kv"><span>Accepted width</span><strong>{range.minW.toFixed(1)} – {range.maxW.toFixed(1)} px</strong></div>
          <div className="kv"><span>Accepted height</span><strong>{range.minH.toFixed(1)} – {range.maxH.toFixed(1)} px</strong></div>
          <div className="kv"><span>Average width / height</span><strong>{summary.avgWidth} × {summary.avgHeight} px</strong></div>
        </Card>
        <Card title="Width distribution (px)">
          <BarChart bars={histogram(items.map((i) => i.width), 1)} />
        </Card>
      </div>

      <Card title="Measurements" className="mt" action={
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="ALL">All</option>
          <option value="OK">OK only</option>
          <option value="REJECT">Rejected only</option>
        </select>
      }>
        <DataTable columns={columns} rows={rows} pageSize={10} />
      </Card>
    </>
  );
}
