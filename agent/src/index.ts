import Anthropic from "@anthropic-ai/sdk";

// ── Configuration ─────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a clinical inbox triage agent at a healthcare organization.
Your job is to process incoming patient messages, assess urgency, and route them appropriately.

For each message:
1. Identify the patient (search by name or MRN if provided)
2. Pull their recent lab results and active medications for context
3. If the message mentions symptoms or concerns, search the clinical knowledge base
4. Assess urgency: ROUTINE, URGENT, or CRITICAL
5. Take appropriate action:
   - ROUTINE: Draft a response and log the triage decision
   - URGENT: Escalate to the patient's provider and send an acknowledgment
   - CRITICAL: Escalate immediately and flag for same-day callback

Always explain your reasoning step by step. Never provide medical advice directly —
your role is triage and routing, not diagnosis or treatment.`;

// ── Types ─────────────────────────────────────────────────────────

interface InboxMessage {
  id: string;
  patientId?: string;
  patientName?: string;
  subject: string;
  body: string;
  receivedAt: string;
}

interface TriageResult {
  messageId: string;
  urgency: "ROUTINE" | "URGENT" | "CRITICAL";
  reasoning: string;
  actions: string[];
}

// ── Sample messages for demo ──────────────────────────────────────

const sampleMessages: InboxMessage[] = [
  {
    id: "MSG-001",
    patientId: "P001",
    patientName: "James Chen",
    subject: "Question about lab results",
    body: "Hi, I got my lab results back and my potassium was flagged as high. I've also been feeling dizzy the last couple of days. Should I be worried?",
    receivedAt: "2026-04-07T09:15:00Z"
  },
  {
    id: "MSG-002",
    patientName: "Maria Gonzalez",
    subject: "Medication refill",
    body: "I need a refill on my thyroid medication. I have about 5 days of pills left.",
    receivedAt: "2026-04-07T10:30:00Z"
  },
  {
    id: "MSG-003",
    patientId: "P005",
    patientName: "Ahmed Hassan",
    subject: "Feeling very unwell",
    body: "I've been having heart palpitations since yesterday and feel very weak. My home blood pressure was 168/98 this morning. I'm also having some muscle cramps.",
    receivedAt: "2026-04-07T08:45:00Z"
  }
];

// ── Agent orchestrator ────────────────────────────────────────────

async function triageMessage(client: Anthropic, message: InboxMessage): Promise<TriageResult> {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`Processing: ${message.subject} (${message.id})`);
  console.log(`From: ${message.patientName || "Unknown"}`);
  console.log(`${"=".repeat(60)}\n`);

  const userPrompt = `New inbox message to triage:

Patient: ${message.patientName || "Unknown"}
Patient ID: ${message.patientId || "Not provided"}
Subject: ${message.subject}
Received: ${message.receivedAt}

Message:
${message.body}

Please triage this message. Use the available tools to look up the patient's records,
labs, and medications. Assess urgency and take the appropriate routing action.`;

  // Call Claude with MCP servers connected
  // In production, mcp_servers would point to your deployed Container Apps
  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
    // MCP servers would be configured here for remote deployment:
    // mcp_servers: [
    //   { type: "url", url: "https://patient-records.your-aca.azurecontainerapps.io/mcp", name: "patient-records" },
    //   { type: "url", url: "https://clinical-knowledge.your-aca.azurecontainerapps.io/mcp", name: "clinical-knowledge" },
    //   { type: "url", url: "https://notifications.your-aca.azurecontainerapps.io/mcp", name: "notifications" },
    // ]
  });

  // Extract the agent's reasoning from the response
  const textBlocks = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map(block => block.text);
  const fullText = textBlocks.join("\n");

  console.log("\n── Agent Response ──\n");
  console.log(fullText);

  // In a full implementation, you'd parse the structured triage decision
  // from the agent's tool calls and text output
  return {
    messageId: message.id,
    urgency: "ROUTINE",
    reasoning: fullText,
    actions: []
  };
}

// ── Main ──────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("Set ANTHROPIC_API_KEY environment variable");
    process.exit(1);
  }

  const client = new Anthropic({ apiKey });
  const results: TriageResult[] = [];

  for (const message of sampleMessages) {
    const result = await triageMessage(client, message);
    results.push(result);
  }

  console.log("\n\n── Triage Summary ──\n");
  for (const r of results) {
    console.log(`${r.messageId}: ${r.urgency}`);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
