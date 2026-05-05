# Clinical Inbox Triage Agent

A portfolio project demonstrating AI agent orchestration with MCP (Model Context Protocol) servers in a healthcare context.

## Architecture

```
Patient Message
       │
       ▼
┌──────────────────────┐
│  Agent Orchestrator   │
│  (Node.js/TypeScript) │
│  Claude API           │
│                       │
│  ┌─── MCP: Patient Records (Azure SQL)
│  ├─── MCP: Clinical Knowledge (Azure AI Search)
│  └─── MCP: Notifications (Azure Service Bus)
└──────────────────────┘
       │
       ▼
  Triage Decision + Audit Log
```

## Components

| Component | Description | Stack |
|-----------|-------------|-------|
| `patient-records-mcp-server` | Patient demographics, labs, medications | Node.js, TypeScript, MCP SDK, Azure SQL |
| `knowledge-mcp-server` | Clinical reference search (RAG-lite) | Node.js, TypeScript, MCP SDK, Azure AI Search |
| `notification-mcp-server` | Escalation, ack, audit logging | Node.js, TypeScript, MCP SDK, Azure Service Bus |
| `agent` | Orchestrator calling Claude API with MCP servers | Node.js, TypeScript, Anthropic SDK |
| `frontend` | Inbox UI showing triage results + reasoning trace | React, TypeScript, Vite |

## Getting Started

### Prerequisites
- Node.js 20+
- Azure subscription (for deployed version)
- Anthropic API key

### Local Development (with mock data)

```bash
# 1. Install and build the patient records MCP server
cd patient-records-mcp-server
npm install
npm run build

# 2. Test with MCP Inspector
npx @modelcontextprotocol/inspector node dist/index.js

# 3. Run the agent orchestrator
cd ../agent
npm install
ANTHROPIC_API_KEY=your-key npm start
```

## Infrastructure (Terraform)

The `infra/` directory contains Terraform modules for:
- Azure Container Apps (each MCP server + agent)
- Azure SQL Database (patient records)
- Azure AI Search (knowledge base)
- Azure Service Bus (notifications)
- Azure Key Vault (secrets)
- Azure Log Analytics (observability)

## HIPAA Design Considerations

- No PHI passes through the LLM — agent receives only de-identified summaries
- All triage decisions are audit-logged via Service Bus
- Queue-based escalation (no direct patient notification from LLM)
- Infrastructure encrypted at rest and in transit
