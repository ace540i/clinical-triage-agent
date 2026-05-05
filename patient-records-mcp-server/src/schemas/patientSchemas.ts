import { z } from "zod";

export const GetPatientSchema = z.object({
  patient_id: z.string().describe("Patient ID (e.g. 'P001') or MRN (e.g. 'MRN-10001')")
}).strict();

export const SearchPatientsSchema = z.object({
  query: z.string().min(1).max(200).describe("Search by name, MRN, or condition")
}).strict();

export const GetRecentLabsSchema = z.object({
  patient_id: z.string().describe("Patient ID (e.g. 'P001')"),
  limit: z.number().int().min(1).max(50).default(10).describe("Max results to return")
}).strict();

export const GetMedicationsSchema = z.object({
  patient_id: z.string().describe("Patient ID (e.g. 'P001')")
}).strict();
