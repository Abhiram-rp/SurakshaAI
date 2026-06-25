import { Routes } from '@angular/router';
import { PatientList } from './components/Patient/patient-list/patient-list';
import { PatientForm } from './components/Patient/patient-form/patient-form';
import { PatientView } from './components/Patient/patient-view/patient-view';
import { HomePage } from './components/home-page/home-page';
import { ErrorPage } from './components/error-page/error-page';
import { PrescriptionForm } from './components/prescriptions/prescription-form/prescription-form';
import { PrescriptionView } from './components/prescriptions/prescription-view/prescription-view';
import { DiagnosisHistory } from './components/prescriptions/diagnosis-history/diagnosis-history';

export const routes: Routes = [
    {path: '', component: HomePage},

    //Patient components
    {path: 'patients', component: PatientList},
    {path: 'patients/new', component: PatientForm },
    {path: 'patients/:id/view', component: PatientView },
    {path: 'patients/:id/edit', component: PatientForm },

    //Prescription Components
    {path: 'prescriptions/new', component: PrescriptionForm },
    {path: 'prescriptions/:id/view', component: PrescriptionView},
    {path: 'patients/:id/diagnosis-history', component:DiagnosisHistory},

    //Fallback page
    {path: '**', component: ErrorPage}
];
