const express = require("express");
const os = require("node:os");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

app.get("/metrics", (req, res) => {
  const metrics = {
    hostname: os.hostname(),
    os: `${os.type()} ${os.release()}`,
    webServer: os.hostname(),
    uptime: formatUptime(os.uptime()),
    cpuUsage: calculateCPUUsage(),
    memoryUsage: 1 - os.freemem() / os.totalmem(),
  };

  res.json(metrics);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m}m ${s}s`;
}

function calculateCPUUsage() {
  const cpus = os.cpus();

  let user = 0,
    nice = 0,
    sys = 0,
    idle = 0,
    irq = 0;
  for (let cpu of cpus) {
    user += cpu.times.user;
    nice += cpu.times.nice;
    sys += cpu.times.sys;
    idle += cpu.times.idle;
    irq += cpu.times.irq;
  }

  const total = user + nice + sys + idle + irq;
  return 1 - idle / total;
}
