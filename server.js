const express = require("express");
const cors = require("cors");

const searchRouter = require("./search");
const memoryRouter = require("./memory");
const executeRouter = require("./execute");
const terminalRouter = require("./terminal");
const toolRouter = require("./tool");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/search", searchRouter);
app.use("/memory", memoryRouter);
app.use("/execute", executeRouter);
app.use("/terminal", terminalRouter);
app.use("/tool", toolRouter);
app.use("/manual", require("./manual"));

app.get("/", (req, res) => {
  res.json({
    status: "online",
    version: "1.0.0",
    endpoints: [
      { method: "POST", path: "/search", description: "Web search (mock)" },
      { method: "POST", path: "/memory/save", description: "Save data to memory" },
      { method: "GET",  path: "/memory/get/:key", description: "Get data from memory" },
      { method: "GET",  path: "/memory/all", description: "List all memory keys" },
      { method: "DELETE", path: "/memory/clear/:key", description: "Delete a memory key" },
      { method: "POST", path: "/execute", description: "Execute JavaScript code" },
      { method: "POST", path: "/terminal", description: "Simulate terminal command" },
      { method: "POST", path: "/tool", description: "Route to a specific tool" },
    ],
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error", message: err.message });
});

app.listen(PORT, () => {
  console.log(`AI API System running on http://localhost:${PORT}`);
});

module.exports = app;
