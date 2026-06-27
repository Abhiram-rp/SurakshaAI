import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreatmentPlan } from '../../../models/patient.model';

@Component({
  selector: 'app-quadrant-diagram',
  imports: [CommonModule, FormsModule],
  templateUrl: './quadrant-diagram.html',
  styleUrl: './quadrant-diagram.css',
})
export class QuadrantDiagram {

    @Input() value: TreatmentPlan = {};
    @Input() readonly = false;

    @Output() valueChange = new EventEmitter<TreatmentPlan | null>();

    // Local draft preserved while "treatment complete" is checked, so unchecking
    // restores what was there rather than losing it permanently.
    private draftBeforeCompletion: TreatmentPlan | null = null;

    get isComplete(): boolean {
    return this.value === null;
    }

    onQuadrantChange(field: keyof TreatmentPlan, text: string): void {
    const current = this.value ?? {};
    this.valueChange.emit({ ...current, [field]: text });
    }

    onCompletionToggle(checked: boolean): void {
    if (checked) {
      this.draftBeforeCompletion = this.value;
      this.valueChange.emit(null);
    } else {
      this.valueChange.emit(this.draftBeforeCompletion ?? {});
      this.draftBeforeCompletion = null;
    }
  }
}
