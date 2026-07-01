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
      treatmentType: ['']
    });

    this.filterForm.valueChanges.subscribe(value => {
      this.filterChange.emit({
        searchTerm: (value.searchTerm || '').trim(),
        treatmentType: (value.treatmentType || '').trim()
      });
    });
  }

  clearFilters(): void {
    this.filterForm.reset({ searchTerm: '', treatmentType: '' });
  }
}
