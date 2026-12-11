import { useEffect, useState } from "react";
import { api } from "../services/api";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import Card from "../components/Card";
import LineChart from "../components/LineChart";
import Badge from "../components/Badge";
import Loading from "../components/Loading";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [backend, setBackend] = useState("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    api.getDashboard().then(setData).catch((e) => setError(e.message));
    api.health().then((h) => setBackend(h.mode === "mock" ? "mock" : "online")).catch(() => setBackend("offline"));
  }, []);

  if (error) return <div className="alert alert-bad">Could not load dashboard: {error}</div>;
  if (!data) return <Loading />;

  const backendTone = { online: "good", mock: "warn", offline: "bad", checking: "info" }[backend];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Overview of the latest counting run">
        <Badge tone={backendTone}>Backend: {backend}</Badge>
      </PageHeader>

      <div className="grid-4">
        <StatCard icon="box" label="Final count" value={data.finalCount} hint="Biscuits counted at Line 1" tone="good" />
        <StatCard icon="tag" label="Unique tracker IDs" value={data.uniqueIds} hint="ByteTrack IDs" />
        <StatCard icon="film" label="Frames processed" value={data.framesProcessed} />
        <StatCard
          icon="target"
          label="Size pass rate"
          value={data.sizePassRate + "%"}
          tone={data.sizePassRate >= 90 ? "good" : "warn"}
          hint="Within tolerance"
        />
      </div>
      <div className="grid-2">
        <Card title="Biscuits counted over time (per 40 frames)">
          <LineChart data={data.history} labels={data.history.map((_, i) => `B${i + 1}`)} />
        </Card>
        <Card title="System status">
          <ul className="status-list">
            <li><span>Conveyor</span><Badge tone={data.conveyorStatus === "PRESENT" ? "good" : "warn"}>{data.conveyorStatus}</Badge></li>
            <li><span>Model</span><strong>{data.model.name}</strong></li>
            <li><span>Classes</span><strong>{data.model.classes.join(", ")}</strong></li>
            <li><span>PLC link</span><Badge tone="warn">Not connected</Badge></li>
          </ul>
        </Card>
      </div>
    </>
  );
}
