import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  GetPatientSchema,
  SearchPatientsSchema,
  GetRecentLabsSchema,
  GetMedicationsSchema
} from "../schemas/patientSchemas.js";
import {
  getPatientById,
  getPatientByMrn,
  searchPatients,
  getRecentLabs,
  getActiveMedications,
  listAllPatients
} from "../services/dataStore.js";

export function registerPatientTools(server: McpServer): void {

  // ── get_patient ─────────────────────────────────────────────────
  server.registerTool(
    "patient_get",
    {
      title: "Get Patient",
      description: `Retrieve a patient record by ID or MRN.

Args:
  - patient_id (string): Patient ID (e.g. "P001") or MRN (e.g. "MRN-10001")

Returns: Patient demographics, conditions, allergies, and primary provider.
Returns "Patient not found" if no match.`,
      inputSchema: GetPatientSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ patient_id }) => {
      const patient = patient_id.startsWith("MRN")
        ? await getPatientByMrn(patient_id)
        : await getPatientById(patient_id);

      if (!patient) {
        return { content: [{ type: "text", text: `Patient not found: ${patient_id}` }] };
      }
      return { content: [{ type: "text", text: JSON.stringify(patient, null, 2) }] };
    }
  );

  // ── search_patients ─────────────────────────────────────────────
  server.registerTool(
    "patient_search",
    {
      title: "Search Patients",
      description: `Search for patients by name, MRN, or medical condition.

Args:
  - query (string): Search term (partial match on name, MRN, or condition)

Returns: Array of matching patient records. Empty array if none found.`,
      inputSchema: SearchPatientsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ query }) => {
      const results = await searchPatients(query);
      if (results.length === 0) {
        return { content: [{ type: "text", text: `No patients match "${query}"` }] };
      }
      return { content: [{ type: "text", text: JSON.stringify(results, null, 2) }] };
    }
  );

  // ── get_recent_labs ─────────────────────────────────────────────
  server.registerTool(
    "patient_get_recent_labs",
    {
      title: "Get Recent Labs",
      description: `Retrieve recent laboratory results for a patient, sorted newest first.

Args:
  - patient_id (string): Patient ID (e.g. "P001")
  - limit (number, optional): Max results, 1-50, default 10

Returns: Array of lab results with test name, LOINC code, value, unit,
reference range, status (normal/abnormal/critical), and collection date.`,
      inputSchema: GetRecentLabsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ patient_id, limit }) => {
      const labs = await getRecentLabs(patient_id, limit);
      if (labs.length === 0) {
        return { content: [{ type: "text", text: `No lab results found for patient ${patient_id}` }] };
      }
      return { content: [{ type: "text", text: JSON.stringify(labs, null, 2) }] };
    }
  );

  // ── get_medications ─────────────────────────────────────────────
  server.registerTool(
    "patient_get_medications",
    {
      title: "Get Active Medications",
      description: `Retrieve all active medications for a patient.

Args:
  - patient_id (string): Patient ID (e.g. "P001")

Returns: Array of active medications with name, dosage, frequency, and prescribed date.`,
      inputSchema: GetMedicationsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ patient_id }) => {
      const meds = await getActiveMedications(patient_id);
      if (meds.length === 0) {
        return { content: [{ type: "text", text: `No active medications for patient ${patient_id}` }] };
      }
      return { content: [{ type: "text", text: JSON.stringify(meds, null, 2) }] };
    }
  );

  // ── list_patients ───────────────────────────────────────────────
  server.registerTool(
    "patient_list_all",
    {
      title: "List All Patients",
      description: `List all patients in the system. Returns an array of patient summaries.`,
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async () => {
      const all = await listAllPatients();
      const summaries = all.map(p => ({
        id: p.id, mrn: p.mrn,
        name: `${p.firstName} ${p.lastName}`,
        conditions: p.conditions
      }));
      return { content: [{ type: "text", text: JSON.stringify(summaries, null, 2) }] };
    }
  );
}
