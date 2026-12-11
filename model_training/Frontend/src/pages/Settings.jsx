import { useState } from "react";
import { loadSettings, saveSettings } from "../services/settings";
import { api } from "../services/api";
import PageHeader from "../components/PageHeader";
import Card from "../components/Card";
import Field from "../components/Field";

export default function Settings() {
  const [s, setS] = useState(loadSettings());
  const [msg, setMsg] = useState(null);
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));

  function save() {
    saveSettings(s);
    setMsg({ tone: "good", text: "Settings saved." });
  }

  async function testBackend() {
    saveSettings(s);
    setMsg({ tone: "info", text: "Testing connection..." });
    try {
      const r = await api.health();
      setMsg({ tone: "good", text: "Backend reachable: " + JSON.stringify(r) });
    } catch (e) {
      setMsg({ tone: "bad", text: "Cannot reach backend: " + e.message });
    }
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Mirrors your backend config.py / .env" />
      {msg && <div className={"alert alert-" + msg.tone}>{msg.text}</div>}

      <div className="grid-2">
        <Card title="Backend connection">
          <label className="check">
            <input type="checkbox" checked={s.useMock} onChange={(e) => set("useMock", e.target.checked)} />
            Use mock data (no backend needed)
          </label>
          <Field label="API base URL" hint="Example: http://localhost:8000">
            <input value={s.apiBaseUrl} onChange={(e) => set("apiBaseUrl", e.target.value)} />
          </Field>
          <div className="btn-row">
            <button className="btn btn-ghost" onClick={testBackend}>Test connection</button>
          </div>
        </Card>

        <Card title="Model & video">
          <Field label="MODEL_PATH"><input value={s.modelPath} onChange={(e) => set("modelPath", e.target.value)} /></Field>
          <Field label="BASE_MODEL_PATH"><input value={s.baseModelPath} onChange={(e) => set("baseModelPath", e.target.value)} /></Field>
          <Field label="VIDEO_PATH"><input value={s.videoPath} onChange={(e) => set("videoPath", e.target.value)} /></Field>
        </Card>

        <Card title="Hikvision camera">
          <Field label="CAMERA_IP"><input value={s.cameraIp} onChange={(e) => set("cameraIp", e.target.value)} placeholder="192.168.1.64" /></Field>
          <Field label="CAMERA_USERNAME"><input value={s.cameraUsername} onChange={(e) => set("cameraUsername", e.target.value)} /></Field>
          <Field label="CAMERA_PASSWORD" hint="Stored only in this browser. Better: keep it in the backend .env.">
            <input type="password" value={s.cameraPassword} onChange={(e) => set("cameraPassword", e.target.value)} />
          </Field>
        </Card>
      </div>

      <div className="btn-row mt">
        <button className="btn btn-primary" onClick={save}>Save settings</button>
      </div>
    </>
  );
}
