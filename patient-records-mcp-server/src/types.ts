export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  conditions: string[];
  allergies: string[];
  primaryProvider: string;
}

export interface LabResult {
  id: string;
  patientId: string;
  testName: string;
  loincCode: string;
  value: number;
  unit: string;
  referenceRangeLow: number;
  referenceRangeHigh: number;
  status: "normal" | "abnormal" | "critical";
  collectedDate: string;
}

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  frequency: string;
  prescribedDate: string;
  active: boolean;
}
