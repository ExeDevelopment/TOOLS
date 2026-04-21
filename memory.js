const express = require("express");
const router = express.Router();

const store = {};

router.post("/save", (req, res) => {
  const { key, value, ttl } = req.body;

  if (!key || typeof key !== "string" || key.trim() === "") {
    return res.status(400).json({ error: "Field 'key' is required and must be a non-empty string." });
  }

  if (value === undefined) {
    return res.status(400).json({ error: "Field 'value' is required." });
  }

  const entry = {
    value,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ttl: ttl || null,
    expiresAt: ttl ? new Date(Date.now() + ttl * 1000).toISOString() : null,
  };

  store[key.trim()] = entry;

  if (ttl) {
    setTimeout(() => {
      delete store[key.trim()];
    }, ttl * 1000);
  }

  res.json({
    success: true,
    message: `Key '${key.trim()}' saved successfully.`,
    key: key.trim(),
    ttl: ttl || null,
    expiresAt: entry.expiresAt,
  });
});

router.get("/get/:key", (req, res) => {
  const { key } = req.params;

  if (!store[key]) {
    return res.status(404).json({ error: `Key '${key}' not found in memory.`, key });
  }

  res.json({
    success: true,
    key,
    value: store[key].value,
    metadata: {
      createdAt: store[key].createdAt,
      updatedAt: store[key].updatedAt,
      expiresAt: store[key].expiresAt,
    },
  });
});

router.get("/all", (req, res) => {
  const keys = Object.keys(store);

  res.json({
    success: true,
    total: keys.length,
    keys: keys.map((k) => ({
      key: k,
      type: typeof store[k].value,
      createdAt: store[k].createdAt,
      expiresAt: store[k].expiresAt,
    })),
  });
});

router.delete("/clear/:key", (req, res) => {
  const { key } = req.params;

  if (!store[key]) {
    return res.status(404).json({ error: `Key '${key}' not found in memory.`, key });
  }

  delete store[key];

  res.json({ success: true, message: `Key '${key}' deleted from memory.`, key });
});

router.delete("/clear", (req, res) => {
  const count = Object.keys(store).length;
  Object.keys(store).forEach((k) => delete store[k]);
  res.json({ success: true, message: `All memory cleared.`, deletedCount: count });
});

module.exports = router;
