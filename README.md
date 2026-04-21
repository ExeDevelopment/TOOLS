# AI API System

Modular REST API system in Node.js + Express for AI-powered code development.

## Setup

```bash
npm install
npm start        # production
npm run dev      # development (nodemon)
```

Server runs on `http://localhost:3000`

---

## Endpoints

### `GET /`
Returns all available endpoints.

---

### `POST /search`
Web search (mock).

```json
{ "query": "nodejs express tutorial", "limit": 3 }
```

---

### `POST /memory/save`
Save a key/value to in-memory store.

```json
{ "key": "myVar", "value": { "name": "AI" }, "ttl": 60 }
```
> `ttl` (optional): seconds until auto-deletion.

### `GET /memory/get/:key`
Retrieve a saved key.

### `GET /memory/all`
List all keys in memory.

### `DELETE /memory/clear/:key`
Delete a specific key.

### `DELETE /memory/clear`
Clear all memory.

---

### `POST /execute`
Execute JavaScript in a sandboxed VM.

```json
{ "code": "const x = [1,2,3]; console.log(x.map(n => n * 2));", "timeout": 2000 }
```

**Blocked:** `require`, `process`, `fs`, `child_process`, `eval`, `fetch`, `import`

---

### `POST /terminal`
Simulated terminal command execution (sandbox mode).

```json
{ "command": "ls", "cwd": "/home/user/project" }
```

**Available commands:** `ls`, `pwd`, `whoami`, `date`, `uptime`, `node --version`,
`npm --version`, `echo`, `cat`, `ps`, `df`, `free`, `env`, `help`, `clear`

---

### `POST /tool`
Routes to the correct tool by action name.

```json
{ "action": "search", "payload": { "query": "javascript async await" } }
```

```json
{ "action": "execute", "payload": { "code": "console.log(2 + 2)" } }
```

```json
{ "action": "memory.save", "payload": { "key": "session", "value": "abc123" } }
```

### `GET /tool/list`
Lists all available tool actions.

---

## Available Actions (`/tool`)

| Action          | Routes To    | Description              |
|-----------------|-------------|--------------------------|
| `search`        | /search      | Web search               |
| `execute`       | /execute     | JavaScript execution     |
| `terminal`      | /terminal    | Terminal simulation      |
| `memory.save`   | /memory/save | Save to memory           |
| `memory.get`    | /memory/get  | Retrieve from memory     |

---

## Project Structure

```
ai-api-system/
├── server.js          # Main entry point
├── package.json
├── README.md
└── apis/
    ├── search.js      # Web Search API
    ├── memory.js      # Memory API
    ├── execute.js     # Code Execution API (VM sandbox)
    ├── terminal.js    # Terminal Simulation API
    └── tool.js        # Tool Router API
```
