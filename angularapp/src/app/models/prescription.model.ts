export interface MedicineItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  durationDays: number;
}

export interface Prescription {
  id?: string;
  patientId: string;
  medicines?: MedicineItem[];
  diagnosis: string;
  advice?: string;
  followUpDate?: string;
  createdDate?: string;
}