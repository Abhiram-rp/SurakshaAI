import { Routes } from '@angular/router';
import { PatientList } from './components/Patient/patient-list/patient-list';
import { PatientForm } from './components/Patient/patient-form/patient-form';
import { PatientView } from './components/Patient/patient-view/patient-view';
import { HomePage } from './components/home-page/home-page';
import { ErrorPage } from './components/error-page/error-page';
import { PrescriptionView } from './components/prescriptions/prescription-view/prescription-view';
import { DiagnosisHistory } from './components/prescriptions/diagnosis-history/diagnosis-history';
import { RecordOfVisitForm } from './components/record-of-visit/record-of-visit-form/record-of-visit-form';
import { PaymentForm } from './components/payment/payment-form/payment-form';
import { PaymentHistory } from './components/payment/payment-history/payment-history';
import { AiAssistant } from './components/ai-assistant/ai-assistant';

export const routes: Routes = [
    {path: '', component: HomePage},

    //Patient components
    {path: 'patients', component: PatientList},
    {path: 'patients/new', component: PatientForm },
    {path: 'patients/:id/view', component: PatientView },
    {path: 'patients/:id/edit', component: PatientForm },

    //Record of visit Components
    {path: 'records-of-visit/new', component: RecordOfVisitForm },
    {path: 'records-of-visit/:id/view', component: PrescriptionView },
    {path: 'patients/:id/diagnosis-history', component:DiagnosisHistory},

    //Payment records components
    {path: 'payments/new', component: PaymentForm },
    {path: 'patients/:id/payment-history', component: PaymentHistory },
    {path: 'assistant', component: AiAssistant },

    //Fallback page
    {path: '**', component: ErrorPage}
];
