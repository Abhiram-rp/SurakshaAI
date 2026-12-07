export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

export enum AdvisedInvestigation {
  CBCT = 'CBCT',
  FBS = 'FBS',
  PPBS = 'PPBS',
  OPG = 'OPG',
  NONE = 'NONE'
}

export interface QuadrantNotes {
  quadrant1?: string;
  quadrant2?: string;
  quadrant3?: string;
  quadrant4?: string;
  notes?: string;
}

export interface Patient {
  id?: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  allergies: string[];
  medicalHistoryNotes: string;
  treatmentPlan?: QuadrantNotes | null;
  createdDate?: string;
}

export interface MedicineItem {
  medicineName: string;
  dosage?: string;
  frequency: string;
  durationDays: number;
}

export interface RecordOfVisit {
  id?: string;
  patientId: string;
  chiefComplaint: string;
  findings?: QuadrantNotes | null;
  medicalHistory?: string;
  diagnosis: string;
  treatmentPlan?: QuadrantNotes | null;
  advice?: string;
  advisedInvestigations?: AdvisedInvestigation[];
  treatmentType: string;
  medicines?: MedicineItem[];
  followUpDate?: string;
  createdDate?: string;
}

export interface PatientFilterCriteria {
  searchTerm: string;
  treatmentType: string;
}

export enum TreatmentSpeciality {
  ORTHODONTICS = 'ORTHODONTICS',
  ENDODONTICS = 'ENDODONTICS',
  PERIODONTICS = 'PERIODONTICS',
  ORAL_AND_MAXILLOFACIAL_SURGERY = 'ORAL_AND_MAXILLOFACIAL_SURGERY',
  PEDODONTICS = 'PEDODONTICS',
  ORAL_MEDICINE_AND_RADIOLOGY = 'ORAL_MEDICINE_AND_RADIOLOGY',
  GENERAL = 'GENERAL'
}

export enum PaymentMode {
  CASH = 'CASH',
  UPI = 'UPI'
}

export interface Payment {
  id?: string;
  patientId: string;
  treatmentSpeciality: TreatmentSpeciality;
  paymentMode: PaymentMode;
  amountPaid: number;
  balanceAmount: number;
  paymentCleared: boolean;
  createdDate?: string;
}