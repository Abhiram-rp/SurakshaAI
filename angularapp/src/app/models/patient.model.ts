export enum Gender{
    Male="MALE",
    Female="FEMALE",
    Other="OTHER"
}

export interface TreatmentPlan {
  quadrant1?: string;   // Upper right
  quadrant2?: string;   // Upper left
  quadrant3?: string;   // Lower left
  quadrant4?: string;   // Lower right
  notes?: string;
}

export interface Patient{

    id?: string;
    name: string;
    age: number;
    gender: Gender;
    phone: string;
    treatmentPlan?: TreatmentPlan;
    allergies: string[];
    medicalHistoryNotes: string;
}

export interface PatientFilterCriteria {
  searchTerm: string;
  minAge: number | null;
  maxAge: number | null;
  treatmentType: string;
}