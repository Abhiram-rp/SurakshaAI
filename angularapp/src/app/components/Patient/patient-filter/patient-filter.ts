import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PatientFilterCriteria } from '../../../models/patient.model';

@Component({
  selector: 'app-patient-filter',
  imports: [ReactiveFormsModule],
  templateUrl: './patient-filter.html',
  styleUrl: './patient-filter.css',
})
export class PatientFilter {
  @Output() filterChange = new EventEmitter<PatientFilterCriteria>();

  filterForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.filterForm = this.fb.group({
      searchTerm: [''],
      minAge: [null],
      maxAge: [null],
      treatmentType: ['']
    });

    this.filterForm.valueChanges.subscribe(value => {
      this.filterChange.emit({
        searchTerm: (value.searchTerm || '').trim(),
        minAge: value.minAge !== null && value.minAge !== '' ? Number(value.minAge) : null,
        maxAge: value.maxAge !== null && value.maxAge !== '' ? Number(value.maxAge) : null,
        treatmentType: (value.treatmentType || '').trim()
      });
    });
  }

  clearFilters(): void {
    this.filterForm.reset({ searchTerm: '', minAge: null, maxAge: null, treatmentType: '' });
  }
}
