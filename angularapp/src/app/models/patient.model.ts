export enum Gender{
    Male="MALE",
    Female="FEMALE",
    Other="OTHER"
}

export interface Patient{

    id?: string;
    name: string;
    age: number;
    gender: Gender;
    phone: string;
    allergies: string[];
    medicalHistoryNotes: string;
}

export interface PatientFilterCriteria {
  searchTerm: string;
  minAge: number | null;
  maxAge: number | null;
}