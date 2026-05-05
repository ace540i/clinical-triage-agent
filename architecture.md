# Clinical Triage Agent — Architecture

```mermaid
graph TB
    subgraph Inputs["Inputs"]
        IM[("Inbox Messages\n(Patient Messages)")]
    end

    subgraph Agent["Agent Orchestrator (agent/src/index.ts)"]
        direction TB
        AP["Anthropic Claude API\nclaude-sonnet-4-20250514"]
        SP["System Prompt\n(Triage Instructions)"]
        TR["Triage Result\nROUTINE | URGENT | CRITICAL"]
        SP --> AP
    end

    subgraph MCP["Patient Records MCP Server"]
        direction TB
        MT["MCP Transport\nstdio (local) | HTTP (prod)"]
        subgraph Tools["Registered Tools"]
            T1["patient_get"]
            T2["patient_search"]
            T3["patient_get_recent_labs"]
            T4["patient_get_medications"]
            T5["patient_list_all"]
        end
        ZV["Zod Validation\n(Input Schemas)"]
        DS["dataStore.ts\n(Query Layer)"]
        MT --> ZV --> Tools --> DS
    end

    subgraph DataLayer["Data Layer"]
        IMD[("In-Memory Fixtures\n5 patients · 13 labs · 8 meds")]
        ASD[("Azure SQL DB\n(Production - planned)")]
    end

    subgraph Downstream["Downstream (Planned)"]
        SB["Azure Service Bus\nEscalation + Audit Log"]
        NOTIFY["Provider / Patient\nNotifications"]
        FUTURE["Knowledge MCP Server\n(Clinical RAG via Azure AI Search)"]
    end

    IM -->|"patient msg + ID"| AP
    AP <-->|"Tool calls (JSON-RPC)"| MT
    DS --> IMD
    DS -.->|"prod swap"| ASD
    AP --> TR
    TR -.->|"planned"| SB
    SB -.-> NOTIFY
    AP -.->|"planned"| FUTURE

    style Inputs fill:#e8f4f8,stroke:#2980b9
    style Agent fill:#eaf5ea,stroke:#27ae60
    style MCP fill:#fef9e7,stroke:#f39c12
    style DataLayer fill:#f5eef8,stroke:#8e44ad
    style Downstream fill:#fdebd0,stroke:#e67e22,stroke-dasharray: 5 5
```

## Key Architectural Flows

1. **Inbox → Agent**: Patient messages are fed to Claude with a triage system prompt
2. **Agent → MCP**: Claude makes tool calls (JSON-RPC) to look up patient labs, meds, and demographics
3. **MCP → Data**: Tools are validated with Zod, then resolved against in-memory fixtures (or Azure SQL in prod)
4. **Agent → Decision**: Claude synthesizes a `ROUTINE | URGENT | CRITICAL` triage result with reasoning
5. **Dashed lines**: Planned but not yet implemented — Azure Service Bus routing, notifications, and a knowledge/RAG MCP server

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Language | TypeScript 5.7 |
| Runtime | Node.js 20+ |
| LLM | Anthropic Claude API (`@anthropic-ai/sdk`) |
| Protocol | Model Context Protocol (MCP SDK) |
| Web Framework | Express.js (HTTP transport) |
| Validation | Zod |
| Compute (prod) | Azure Container Apps |
| Database (prod) | Azure SQL Database |
| Search (prod) | Azure AI Search |
| Messaging (prod) | Azure Service Bus |
