# Suraksha
A patient management system for dental clinics

This is how the apparent project structure will look like:
dental-clinic-system/
├── backend/
│   ├── src/main/java/com/clinic/dental/
│   │   ├── DentalClinicApplication.java
│   │   ├── config/
│   │   │   ├── SecurityConfig.java
│   │   │   ├── CorsConfig.java
│   │   │   └── MongoConfig.java
│   │   ├── controller/
│   │   │   ├── PatientController.java
│   │   │   ├── AppointmentController.java
│   │   │   ├── TreatmentController.java
│   │   │   ├── PrescriptionController.java
│   │   │   ├── BillingController.java
│   │   │   └── AuthController.java
│   │   ├── service/
│   │   │   ├── PatientService.java
│   │   │   ├── AppointmentService.java
│   │   │   ├── TreatmentService.java
│   │   │   ├── PrescriptionService.java
│   │   │   └── BillingService.java
│   │   ├── repository/
│   │   │   ├── PatientRepository.java
│   │   │   ├── AppointmentRepository.java
│   │   │   ├── TreatmentRepository.java
│   │   │   ├── PrescriptionRepository.java
│   │   │   └── BillingRepository.java
│   │   ├── model/ (or "entity/" or "document/")
│   │   │   ├── Patient.java
│   │   │   ├── Appointment.java
│   │   │   ├── Treatment.java
│   │   │   ├── Prescription.java
│   │   │   ├── Billing.java
│   │   │   └── Doctor.java
│   │   ├── dto/
│   │   │   ├── PatientDTO.java
│   │   │   ├── AppointmentDTO.java
│   │   │   └── ... (request/response DTOs per entity)
│   │   ├── exception/
│   │   │   ├── ResourceNotFoundException.java
│   │   │   ├── GlobalExceptionHandler.java
│   │   │   └── ErrorResponse.java
│   │   └── util/
│   │       └── (validators, mappers, constants)
│   ├── src/main/resources/
│   │   └── application.yml
│   ├── src/test/java/...
│   └── pom.xml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axiosClient.js
│   │   │   ├── patientApi.js
│   │   │   ├── appointmentApi.js
│   │   │   └── treatmentApi.js
│   │   ├── components/
│   │   │   ├── common/        (Button, Modal, Table, Loader)
│   │   │   ├── patient/       (PatientForm, PatientList, PatientCard)
│   │   │   ├── appointment/
│   │   │   └── treatment/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── PatientsPage.jsx
│   │   │   ├── PatientDetailPage.jsx
│   │   │   ├── AppointmentsPage.jsx
│   │   │   └── BillingPage.jsx
│   │   ├── hooks/
│   │   ├── context/           (AuthContext if you add login)
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
