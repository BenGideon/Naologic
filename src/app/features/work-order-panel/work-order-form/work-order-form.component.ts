import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { WorkOrderStatus } from '../../../models/work-order.model';
import { FormFieldComponent } from '../../../components/form-field/form-field.component';
import { BadgeComponent } from '../../../components/badge/badge.component';

@Component({
  selector: 'app-work-order-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormFieldComponent, BadgeComponent],
  templateUrl: './work-order-form.component.html',
  styleUrl: './work-order-form.component.scss',
})
export class WorkOrderFormComponent {
  @Input({ required: true }) form!: FormGroup;
  @Input() overlapError = false;
  @Input() statusOptions: { value: WorkOrderStatus; label: string }[] = [];

  get nameControl(): FormControl {
    return this.form.get('name') as FormControl;
  }

  get statusControl(): FormControl {
    return this.form.get('status') as FormControl;
  }

  get startDateControl(): FormControl {
    return this.form.get('startDate') as FormControl;
  }

  get endDateControl(): FormControl {
    return this.form.get('endDate') as FormControl;
  }

  get endDateErrors(): string[] {
    const ctrl = this.endDateControl;
    const errors: string[] = [];
    if (ctrl.invalid && ctrl.touched) errors.push('End date is required.');
    if (this.form.errors?.['endBeforeStart'] && ctrl.touched) errors.push('End date must be after start date.');
    return errors;
  }
}
