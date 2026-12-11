// Fake backend. Numbers are taken from your outputs/diagnostic_results/summary.txt
// so the screens look realistic. api.js decides when to use it.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const gauss = (mean, sd) => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

/*Live detection state*/
let live = { running: false, frame: 0, count: 0, line1: 0, line2: 0, unique: 0, fps: 0, status: "IDLE", conveyor: "EMPTY" };

export async function health() {
  await sleep(150);
  return { ok: true, mode: "mock" };
}

export async function startDetection(cfg) {
  await sleep(400);
  live = { running: true, frame: 0, count: 0, line1: 0, line2: 0, unique: 0, fps: 0, status: "RUNNING", conveyor: "PRESENT", cfg };
  return { ok: true };
}

export async function stopDetection() {
  await sleep(200);
  live.running = false;
  live.status = "STOPPED";
  return { ok: true };
}

export async function getLiveStatus() {
  if (live.running) {
    live.frame += randInt(8, 14);
    const step = randInt(0, 2);
    live.line1 += step;
    live.line2 += step;
    live.count += step;
    live.unique += randInt(0, 3);
    live.fps = Number(rand(24, 30).toFixed(1));
  }
  return { ...live };
}

export async function testCamera(cfg) {
  await sleep(900);
  if (!cfg.cameraIp) return { ok: false, message: "Camera IP is empty. Fill it in Settings." };
  return { ok: true, message: `Connected to rtsp://${cfg.cameraIp}:554/Streaming/Channels/102 (mock)`, fps: 25 };
}

/*Size measurement*/
export const SIZE_STANDARD = { widthPx: 34, heightPx: 58, tolerance: 0.05 };

export async function getSizeResults() {
  await sleep(300);
  const { widthPx, heightPx, tolerance } = SIZE_STANDARD;
  const minW = widthPx * (1 - tolerance), maxW = widthPx * (1 + tolerance);
  const minH = heightPx * (1 - tolerance), maxH = heightPx * (1 + tolerance);
  const items = Array.from({ length: 80 }, (_, i) => {
    const w = Number(gauss(widthPx, 1.1).toFixed(1));
    const h = Number(gauss(heightPx, 1.8).toFixed(1));
    const ok = w >= minW && w <= maxW && h >= minH && h <= maxH;
    return { id: i + 1, width: w, height: h, status: ok ? "OK" : "REJECT" };
  });
  const ok = items.filter((x) => x.status === "OK").length;
  return {
    standard: SIZE_STANDARD,
    range: { minW, maxW, minH, maxH },
    items,
    summary: {
      measured: items.length,
      ok,
      reject: items.length - ok,
      passRate: Number(((ok / items.length) * 100).toFixed(1)),
      avgWidth: Number((items.reduce((a, b) => a + b.width, 0) / items.length).toFixed(1)),
      avgHeight: Number((items.reduce((a, b) => a + b.height, 0) / items.length).toFixed(1)),
    },
  };
}

/*Dashboard*/
export async function getDashboard() {
  await sleep(300);
  const sizes = await getSizeResults();
  return {
    finalCount: 388,
    uniqueIds: 565,
    framesProcessed: 483,
    sizePassRate: sizes.summary.passRate,
    conveyorStatus: "PRESENT",
    // biscuits counted per block of 40 frames
    history: [22, 35, 41, 38, 44, 36, 40, 33, 29, 37, 42, 31],
    model: { name: "biscuit_v3 / best.pt", classes: ["biscuit", "empty_conveyor"] },
  };
}

/*Counting*/
export async function getCountingSummary() {
  await sleep(300);
  return {
    model: "models/runs/detect/biscuit_v3/weights/best.pt",
    video: "data/videos/v1.mp4",
    confidence: 0.5,
    direction: "BOTTOM TO TOP",
    line1Y: 192,
    line2Y: 288,
    framesProcessed: 483,
    uniqueIds: 565,
    line1Crossed: 388,
    line2Crossed: 409,
    finalCount: 388,
  };
}

export async function getTrackingLog() {
  await sleep(400);
  const rows = [];
  let id = 1;
  for (let frame = 1; frame <= 60; frame++) {
    const n = randInt(3, 6);
    for (let k = 0; k < n; k++) {
      const y = Math.round(rand(100, 400));
      const l1 = y < 192;
      const l2 = y < 288;
      rows.push({
        frame,
        track_id: id + k,
        center_x: Math.round(rand(40, 600)),
        center_y: y,
        confidence: Number(rand(0.55, 0.99).toFixed(4)),
        state: l1 ? "COUNTED" : l2 ? "BETWEEN_LINES" : "BEFORE_LINE_2",
        line1_crossed: l1,
        line2_crossed: l2 || l1,
        counted: l1,
      });
    }
    if (frame % 4 === 0) id += 2;
  }
  return rows;
}

/*Evaluation*/
export async function getEvaluation() {
  await sleep(300);
  return {
    // PLACEHOLDER numbers - replace by real ones from the backend
    metrics: { precision: 0.94, recall: 0.92, map50: 0.96, map50_95: 0.78 },
    perClass: [
      { name: "biscuit", precision: 0.95, recall: 0.93, map50: 0.97 },
      { name: "empty_conveyor", precision: 0.93, recall: 0.91, map50: 0.95 },
    ],
  };
}

export async function testImage(file) {
  await sleep(900);
  const detections = Array.from({ length: randInt(3, 7) }, (_, i) => ({
    label: "biscuit",
    confidence: Number(rand(0.55, 0.98).toFixed(2)),
    x: rand(5, 75),
    y: rand(5, 70),
    w: rand(10, 16),
    h: rand(14, 22),
    id: i,
  }));
  return { filename: file.name, detections };
}

/*Training*/
let trainingJob = null;
let runs = [
  { id: "EXP-001", date: "2026-08-12", type: "train", base: "yolo26n.pt", epochs: 100, imgsz: 640, batch: 16, precision: 0.88, recall: 0.85, map50: 0.9, map50_95: 0.66 },
  { id: "EXP-002", date: "2026-09-03", type: "fine-tune", base: "biscuit_v2/best.pt", epochs: 50, imgsz: 640, batch: 16, precision: 0.92, recall: 0.9, map50: 0.94, map50_95: 0.74 },
];

export async function getTrainingRuns() {
  await sleep(200);
  return [...runs];
}

export async function startTraining(cfg) {
  await sleep(400);
  trainingJob = { running: true, epoch: 0, total: cfg.epochs, loss: 1.2, cfg };
  return { ok: true };
}

export async function getTrainingStatus() {
  if (!trainingJob) return { running: false, epoch: 0, total: 0, loss: 0 };
  if (trainingJob.running) {
    trainingJob.epoch = Math.min(trainingJob.total, trainingJob.epoch + Math.max(1, Math.round(trainingJob.total / 25)));
    trainingJob.loss = Number(Math.max(0.05, trainingJob.loss * 0.93).toFixed(3));
    if (trainingJob.epoch >= trainingJob.total) {
      trainingJob.running = false;
      runs = [...runs, {
        id: `EXP-${String(runs.length + 1).padStart(3, "0")}`,
        date: new Date().toISOString().slice(0, 10),
        type: trainingJob.cfg.mode,
        base: trainingJob.cfg.baseModel,
        epochs: trainingJob.cfg.epochs,
        imgsz: trainingJob.cfg.imgsz,
        batch: trainingJob.cfg.batch,
        precision: 0.93, recall: 0.91, map50: 0.95, map50_95: 0.76,
      }];
    }
  }
  return { running: trainingJob.running, epoch: trainingJob.epoch, total: trainingJob.total, loss: trainingJob.loss };
}

export async function stopTraining() {
  if (trainingJob) trainingJob.running = false;
  return { ok: true };
}
