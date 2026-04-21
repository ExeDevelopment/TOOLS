const express = require("express");
const router = express.Router();

const MOCK_COMMANDS = {
  ls: {
    output: "index.js  package.json  node_modules/  README.md  apis/  .env",
    exitCode: 0,
  },
  pwd: {
    output: "/home/user/ai-api-system",
    exitCode: 0,
  },
  whoami: {
    output: "ai-sandbox-user",
    exitCode: 0,
  },
  date: {
    output: () => new Date().toString(),
    exitCode: 0,
  },
  uptime: {
    output: () => `up ${Math.floor(process.uptime() / 60)} minutes`,
    exitCode: 0,
  },
  "node --version": {
    output: process.version,
    exitCode: 0,
  },
  "npm --version": {
    output: "10.2.4",
    exitCode: 0,
  },
  echo: {
    output: (args) => args.join(" "),
    exitCode: 0,
  },
  cat: {
    output: (args) => {
      const file = args[0];
      const files = {
        "package.json": '{\n  "name": "ai-api-system",\n  "version": "1.0.0"\n}',
        "README.md": "# AI API System\nModular API for AI-powered code development.",
        ".env": "[Permission denied]",
      };
      return files[file] || `cat: ${file}: No such file or directory`;
    },
    exitCode: 0,
  },
  ps: {
    output: "PID   CMD\n1     node server.js\n2     node apis/execute.js",
    exitCode: 0,
  },
  df: {
    output: "Filesystem  Size  Used Avail Use%\n/dev/sda1   50G   12G   38G  24%",
    exitCode: 0,
  },
  free: {
    output: "              total        used        free\nMem:        8388608     3145728     5242880\nSwap:       2097152           0     2097152",
    exitCode: 0,
  },
  env: {
    output: "NODE_ENV=production\nPORT=3000\nHOST=0.0.0.0",
    exitCode: 0,
  },
  help: {
    output: "Available commands: ls, pwd, whoami, date, uptime, node --version, npm --version, echo, cat, ps, df, free, env, help, clear",
    exitCode: 0,
  },
  clear: {
    output: "",
    exitCode: 0,
  },
};

const BLOCKED_COMMANDS = ["rm", "rmdir", "sudo", "su", "chmod", "chown", "kill", "pkill", "curl", "wget", "ssh", "scp", "nc", "ncat", "bash", "sh", "zsh", "python", "perl", "ruby"];

function parseCommand(raw) {
  const parts = raw.trim().split(/\s+/);
  const cmd = parts[0];
  const args = parts.slice(1);
  return { cmd, args, full: raw.trim() };
}

function resolveOutput(mock, args) {
  if (typeof mock.output === "function") {
    return mock.output(args);
  }
  return mock.output;
}

router.post("/", (req, res) => {
  const { command, cwd = "/home/user/ai-api-system" } = req.body;

  if (!command || typeof command !== "string" || command.trim() === "") {
    return res.status(400).json({ error: "Field 'command' is required and must be a non-empty string." });
  }

  const { cmd, args, full } = parseCommand(command);

  if (BLOCKED_COMMANDS.includes(cmd)) {
    return res.status(403).json({
      success: false,
      command: full,
      stdout: "",
      stderr: `bash: ${cmd}: command not permitted in sandbox`,
      exitCode: 126,
      cwd,
    });
  }

  const mock = MOCK_COMMANDS[full] || MOCK_COMMANDS[cmd];

  if (!mock) {
    return res.json({
      success: false,
      command: full,
      stdout: "",
      stderr: `bash: ${cmd}: command not found`,
      exitCode: 127,
      cwd,
      hint: "Type 'help' to see available commands.",
    });
  }

  const output = resolveOutput(mock, args);

  res.json({
    success: true,
    command: full,
    stdout: output,
    stderr: "",
    exitCode: mock.exitCode,
    cwd,
    mode: "sandbox",
  });
});

module.exports = router;
