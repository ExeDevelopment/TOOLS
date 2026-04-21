const express = require("express");
const router = express.Router();

const searchRouter = require("./search");
const memoryRouter = require("./memory");
const executeRouter = require("./execute");
const terminalRouter = require("./terminal");

const TOOL_MAP = {
  search:   { router: searchRouter,   path: "/",         method: "POST", description: "Web search" },
  execute:  { router: executeRouter,  path: "/",         method: "POST", description: "Execute JavaScript code" },
  terminal: { router: terminalRouter, path: "/",         method: "POST", description: "Simulate terminal command" },
  "memory.save": { router: memoryRouter, path: "/save",  method: "POST", description: "Save data to memory" },
  "memory.get":  { router: memoryRouter, path: "/get",   method: "GET",  description: "Get data from memory" },
};

function callRouterAsync(router, method, path, body) {
  return new Promise((resolve, reject) => {
    const req = Object.assign(Object.create(require("http").IncomingMessage.prototype), {
      method: method.toUpperCase(),
      url: path,
      headers: { "content-type": "application/json" },
      body,
    });

    const chunks = [];
    let statusCode = 200;

    const res = {
      statusCode: 200,
      status(code) { statusCode = code; return this; },
      json(data) { resolve({ status: statusCode, data }); },
      setHeader() {},
      getHeader() {},
    };

    router(req, res, (err) => {
      if (err) reject(err);
      else reject(new Error("No route matched inside sub-router."));
    });
  });
}

router.post("/", async (req, res) => {
  const { action, payload = {} } = req.body;

  if (!action || typeof action !== "string") {
    return res.status(400).json({
      error: "Field 'action' is required.",
      availableActions: Object.keys(TOOL_MAP),
    });
  }

  const tool = TOOL_MAP[action.toLowerCase()];

  if (!tool) {
    return res.status(404).json({
      error: `Action '${action}' not found.`,
      availableActions: Object.keys(TOOL_MAP),
    });
  }

  try {
    const result = await callRouterAsync(tool.router, tool.method, tool.path, payload);
    res.status(result.status).json({
      success: result.status < 400,
      action,
      routed_to: tool.description,
      result: result.data,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      action,
      error: "Failed to route request to tool.",
      message: err.message,
    });
  }
});

router.get("/list", (req, res) => {
  const tools = Object.entries(TOOL_MAP).map(([name, t]) => ({
    action: name,
    method: t.method,
    description: t.description,
  }));

  res.json({ success: true, total: tools.length, tools });
});

module.exports = router;
