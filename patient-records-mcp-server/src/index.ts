import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { registerPatientTools } from "./tools/patientTools.js";

function createServer(): McpServer {
  const server = new McpServer({
    name: "patient-records-mcp-server",
    version: "1.0.0"
  });
  registerPatientTools(server);
  return server;
}

// ── stdio transport (local / Claude Desktop / Claude Code) ────────
async function runStdio(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("patient-records-mcp-server running on stdio");
}

// ── HTTP transport (remote / Container Apps) ──────────────────────
async function runHTTP(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.post("/mcp", async (req, res) => {
    const server = createServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true
    });
    res.on("close", () => transport.close());
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  const port = parseInt(process.env.PORT || "3001");
  app.listen(port, () => {
    console.error(`patient-records-mcp-server running on http://localhost:${port}/mcp`);
  });
}

// ── Entry point ───────────────────────────────────────────────────
const transport = process.env.TRANSPORT || "stdio";
if (transport === "http") {
  runHTTP().catch(err => { console.error(err); process.exit(1); });
} else {
  runStdio().catch(err => { console.error(err); process.exit(1); });
}
