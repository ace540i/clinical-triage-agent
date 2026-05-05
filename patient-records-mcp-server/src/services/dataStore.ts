import type { Patient, LabResult, Medication } from "../types.js";

// ── Synthetic patients (no real PHI) ──────────────────────────────

const patients: Patient[] = [
  {
    id: "P001", mrn: "MRN-10001",
    firstName: "James", lastName: "Chen",
    dateOfBirth: "1958-03-14", gender: "Male",
    conditions: ["Type 2 Diabetes", "Hypertension", "CKD Stage 3"],
    allergies: ["Penicillin"],
    primaryProvider: "Dr. Sarah Mitchell"
  },
  {
    id: "P002", mrn: "MRN-10002",
    firstName: "Maria", lastName: "Gonzalez",
    dateOfBirth: "1975-09-22", gender: "Female",
    conditions: ["Hypothyroidism", "Anxiety"],
    allergies: [],
    primaryProvider: "Dr. David Park"
  },
  {
    id: "P003", mrn: "MRN-10003",
    firstName: "Robert", lastName: "Williams",
    dateOfBirth: "1962-11-05", gender: "Male",
    conditions: ["ESRD", "Hypertension", "Anemia"],
    allergies: ["Sulfa drugs", "Iodine contrast"],
    primaryProvider: "Dr. Sarah Mitchell"
  },
  {
    id: "P004", mrn: "MRN-10004",
    firstName: "Linda", lastName: "Johnson",
    dateOfBirth: "1980-06-18", gender: "Female",
    conditions: ["Asthma", "GERD"],
    allergies: ["Aspirin"],
    primaryProvider: "Dr. Rachel Kim"
  },
  {
    id: "P005", mrn: "MRN-10005",
    firstName: "Ahmed", lastName: "Hassan",
    dateOfBirth: "1970-01-30", gender: "Male",
    conditions: ["CKD Stage 4", "Type 2 Diabetes", "Hyperkalemia"],
    allergies: [],
    primaryProvider: "Dr. Sarah Mitchell"
  }
];

const labResults: LabResult[] = [
  // James Chen
  { id: "L001", patientId: "P001", testName: "Potassium", loincCode: "2823-3", value: 5.8, unit: "mEq/L", referenceRangeLow: 3.5, referenceRangeHigh: 5.0, status: "abnormal", collectedDate: "2026-03-28" },
  { id: "L002", patientId: "P001", testName: "Creatinine", loincCode: "2160-0", value: 2.1, unit: "mg/dL", referenceRangeLow: 0.7, referenceRangeHigh: 1.3, status: "abnormal", collectedDate: "2026-03-28" },
  { id: "L003", patientId: "P001", testName: "HbA1c", loincCode: "4548-4", value: 7.8, unit: "%", referenceRangeLow: 4.0, referenceRangeHigh: 5.6, status: "abnormal", collectedDate: "2026-03-28" },
  { id: "L004", patientId: "P001", testName: "eGFR", loincCode: "48642-3", value: 38, unit: "mL/min/1.73m2", referenceRangeLow: 60, referenceRangeHigh: 120, status: "abnormal", collectedDate: "2026-03-28" },
  // Maria Gonzalez
  { id: "L010", patientId: "P002", testName: "TSH", loincCode: "3016-3", value: 6.2, unit: "mIU/L", referenceRangeLow: 0.4, referenceRangeHigh: 4.0, status: "abnormal", collectedDate: "2026-04-01" },
  { id: "L011", patientId: "P002", testName: "Free T4", loincCode: "3024-7", value: 0.7, unit: "ng/dL", referenceRangeLow: 0.8, referenceRangeHigh: 1.8, status: "abnormal", collectedDate: "2026-04-01" },
  // Robert Williams
  { id: "L020", patientId: "P003", testName: "Hemoglobin", loincCode: "718-7", value: 8.9, unit: "g/dL", referenceRangeLow: 13.5, referenceRangeHigh: 17.5, status: "abnormal", collectedDate: "2026-04-02" },
  { id: "L021", patientId: "P003", testName: "Creatinine", loincCode: "2160-0", value: 6.8, unit: "mg/dL", referenceRangeLow: 0.7, referenceRangeHigh: 1.3, status: "critical", collectedDate: "2026-04-02" },
  { id: "L022", patientId: "P003", testName: "BUN", loincCode: "3094-0", value: 58, unit: "mg/dL", referenceRangeLow: 7, referenceRangeHigh: 20, status: "critical", collectedDate: "2026-04-02" },
  // Ahmed Hassan
  { id: "L030", patientId: "P005", testName: "Potassium", loincCode: "2823-3", value: 6.2, unit: "mEq/L", referenceRangeLow: 3.5, referenceRangeHigh: 5.0, status: "critical", collectedDate: "2026-04-03" },
  { id: "L031", patientId: "P005", testName: "Creatinine", loincCode: "2160-0", value: 4.5, unit: "mg/dL", referenceRangeLow: 0.7, referenceRangeHigh: 1.3, status: "critical", collectedDate: "2026-04-03" },
  { id: "L032", patientId: "P005", testName: "eGFR", loincCode: "48642-3", value: 18, unit: "mL/min/1.73m2", referenceRangeLow: 60, referenceRangeHigh: 120, status: "critical", collectedDate: "2026-04-03" },
  { id: "L033", patientId: "P005", testName: "HbA1c", loincCode: "4548-4", value: 9.1, unit: "%", referenceRangeLow: 4.0, referenceRangeHigh: 5.6, status: "abnormal", collectedDate: "2026-04-03" },
];

const medications: Medication[] = [
  // James Chen
  { id: "M001", patientId: "P001", name: "Metformin", dosage: "1000mg", frequency: "Twice daily", prescribedDate: "2024-01-15", active: true },
  { id: "M002", patientId: "P001", name: "Lisinopril", dosage: "20mg", frequency: "Once daily", prescribedDate: "2023-06-10", active: true },
  { id: "M003", patientId: "P001", name: "Amlodipine", dosage: "5mg", frequency: "Once daily", prescribedDate: "2024-08-20", active: true },
  // Maria Gonzalez
  { id: "M010", patientId: "P002", name: "Levothyroxine", dosage: "75mcg", frequency: "Once daily", prescribedDate: "2023-03-01", active: true },
  { id: "M011", patientId: "P002", name: "Sertraline", dosage: "50mg", frequency: "Once daily", prescribedDate: "2025-01-10", active: true },
  // Robert Williams
  { id: "M020", patientId: "P003", name: "Epoetin alfa", dosage: "10000 units", frequency: "Three times/week", prescribedDate: "2025-06-01", active: true },
  { id: "M021", patientId: "P003", name: "Sevelamer", dosage: "800mg", frequency: "Three times daily with meals", prescribedDate: "2025-06-01", active: true },
  // Ahmed Hassan
  { id: "M030", patientId: "P005", name: "Insulin glargine", dosage: "30 units", frequency: "Once daily at bedtime", prescribedDate: "2025-02-15", active: true },
  { id: "M031", patientId: "P005", name: "Sodium polystyrene sulfonate", dosage: "15g", frequency: "Once daily", prescribedDate: "2026-01-20", active: true },
  { id: "M032", patientId: "P005", name: "Losartan", dosage: "50mg", frequency: "Once daily", prescribedDate: "2024-11-05", active: true },
];

// ── Query functions (swap these for Azure SQL client in production) ──

export async function getPatientById(patientId: string): Promise<Patient | undefined> {
  return patients.find(p => p.id === patientId);
}

export async function getPatientByMrn(mrn: string): Promise<Patient | undefined> {
  return patients.find(p => p.mrn === mrn);
}

export async function searchPatients(query: string): Promise<Patient[]> {
  const q = query.toLowerCase();
  return patients.filter(p =>
    p.firstName.toLowerCase().includes(q) ||
    p.lastName.toLowerCase().includes(q) ||
    p.mrn.toLowerCase().includes(q) ||
    p.conditions.some(c => c.toLowerCase().includes(q))
  );
}

export async function getRecentLabs(patientId: string, limit: number = 10): Promise<LabResult[]> {
  return labResults
    .filter(l => l.patientId === patientId)
    .sort((a, b) => b.collectedDate.localeCompare(a.collectedDate))
    .slice(0, limit);
}

export async function getActiveMedications(patientId: string): Promise<Medication[]> {
  return medications.filter(m => m.patientId === patientId && m.active);
}

export async function listAllPatients(): Promise<Patient[]> {
  return patients;
}
