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

    @Output() valueChange = new EventEmitter<TreatmentPlan>();

    onQuadrantChange(quadrant: keyof TreatmentPlan, text: string): void {
    this.valueChange.emit({ ...this.value, [quadrant]: text });
    }
}
