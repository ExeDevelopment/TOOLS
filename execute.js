const express = require("express");
const vm = require("vm");
const router = express.Router();

const BLOCKED_PATTERNS = [
  /require\s*\(/,
  /process\./,
  /global\./,
  /__dirname/,
  /__filename/,
  /fs\./,
  /child_process/,
  /exec\s*\(/,
  /spawn\s*\(/,
  /eval\s*\(/,
  /Function\s*\(/,
  /fetch\s*\(/,
  /XMLHttpRequest/,
  /import\s*\(/,
  /Deno\./,
];

const DEFAULT_TIMEOUT_MS = 3000;
const MAX_CODE_LENGTH = 5000;

function isSafe(code) {
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(code)) {
      return { safe: false, reason: `Blocked pattern detected: ${pattern.toString()}` };
    }
  }
  return { safe: true };
}

function runCode(code, timeout) {
  const logs = [];

  const sandbox = {
    console: {
      log: (...args) => logs.push(args.map(String).join(" ")),
      error: (...args) => logs.push(`[error] ${args.map(String).join(" ")}`),
      warn: (...args) => logs.push(`[warn] ${args.map(String).join(" ")}`),
      info: (...args) => logs.push(`[info] ${args.map(String).join(" ")}`),
    },
    Math,
    JSON,
    Date,
    Array,
    Object,
    String,
    Number,
    Boolean,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout: undefined,
    setInterval: undefined,
    clearTimeout: undefined,
    clearInterval: undefined,
  };

  vm.createContext(sandbox);

  const result = vm.runInContext(code, sandbox, {
    timeout,
    displayErrors: true,
  });

  return { result, logs };
}

router.post("/", (req, res) => {
  const { code, timeout = DEFAULT_TIMEOUT_MS, language = "javascript" } = req.body;

  if (!code || typeof code !== "string" || code.trim() === "") {
    return res.status(400).json({ error: "Field 'code' is required and must be a non-empty string." });
  }

  if (language !== "javascript") {
    return res.status(400).json({ error: `Language '${language}' is not supported. Only 'javascript' is supported.` });
  }

  if (code.length > MAX_CODE_LENGTH) {
    return res.status(400).json({ error: `Code exceeds maximum length of ${MAX_CODE_LENGTH} characters.` });
  }

  const safeCheck = isSafe(code);
  if (!safeCheck.safe) {
    return res.status(403).json({
      error: "Code contains blocked patterns and cannot be executed.",
      reason: safeCheck.reason,
    });
  }

  const startTime = Date.now();

  try {
    const { result, logs } = runCode(code.trim(), Math.min(timeout, DEFAULT_TIMEOUT_MS));
    const executionTime = Date.now() - startTime;

    res.json({
      success: true,
      result: result !== undefined ? result : null,
      output: logs,
      executionTime: `${executionTime}ms`,
      language,
    });
  } catch (err) {
    const executionTime = Date.now() - startTime;
    const isTimeout = err.message.includes("Script execution timed out");

    res.status(isTimeout ? 408 : 400).json({
      success: false,
      error: isTimeout ? "Execution timed out." : "Runtime error.",
      message: err.message,
      executionTime: `${executionTime}ms`,
    });
  }
});

module.exports = router;
