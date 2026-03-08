import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject, HostListener } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { WorkOrderStatus } from '../../models/work-order.model';
import { WorkCenterDocument } from '../../models/work-center.model';
import { PanelOpenConfig } from '../../models/panel-open-config.model';
import { WorkOrderService } from '../../services/work-order.service';
import { PanelHeaderComponent } from './panel-header/panel-header.component';
import { WorkOrderFormComponent } from './work-order-form/work-order-form.component';
import { isoToStruct, dateToStruct, structToIso } from '../../utils/date.utils';

// @upgrade: Add confirmation dialog before deleting work orders
// @upgrade: Add undo/redo support for form changes
@Component({
  selector: 'app-work-order-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, PanelHeaderComponent, WorkOrderFormComponent],
  templateUrl: './work-order-panel.component.html',
  styleUrl: './work-order-panel.component.scss',
})
export class WorkOrderPanelComponent implements OnChanges {
  @Input() config: PanelOpenConfig | null = null;
  @Input() workCenters: WorkCenterDocument[] = [];
  @Output() closed = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private workOrderService = inject(WorkOrderService);

  form!: FormGroup;
  overlapError = false;
  isClosing = false;

  readonly statusOptions: { value: WorkOrderStatus; label: string }[] = [
    { value: 'open', label: 'Open' },
    { value: 'in-progress', label: 'In progress' },
    { value: 'complete', label: 'Complete' },
    { value: 'blocked', label: 'Blocked' },
  ];

  // True when the panel is opened in edit mode (vs. create mode)
  get isEdit(): boolean {
    return this.config?.mode === 'edit';
  }

  // Rebuilds the form whenever a new config is passed in (panel opened or switched)
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && this.config) {
      this.buildForm();
    }
  }

  // Initializes the reactive form; pre-populates fields from the existing work order in edit mode
  private buildForm(): void {
    const cfg = this.config!;

    let startStruct: NgbDateStruct;
    let endStruct: NgbDateStruct;
    let name = '';
    let status: WorkOrderStatus = 'open';

    if (cfg.mode === 'edit' && cfg.workOrder) {
      const wo = cfg.workOrder.data;
      name = wo.name;
      status = wo.status;
      startStruct = isoToStruct(wo.startDate);
      endStruct = isoToStruct(wo.endDate);
    } else {
      const start = cfg.prefillStartDate ? new Date(cfg.prefillStartDate) : new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      startStruct = dateToStruct(start);
      endStruct = dateToStruct(end);
    }

    this.overlapError = false;
    this.form = this.fb.group(
      {
        name: [name, Validators.required],
        status: [status, Validators.required],
        startDate: [startStruct, Validators.required],
        endDate: [endStruct, Validators.required],
      },
      { validators: this.endAfterStartValidator }
    );
  }

  // Cross-field validator: returns an error if the end date is not after the start date
  private endAfterStartValidator(group: AbstractControl): ValidationErrors | null {
    const start = group.get('startDate')?.value as NgbDateStruct | null;
    const end = group.get('endDate')?.value as NgbDateStruct | null;
    if (!start || !end) return null;
    const s = new Date(start.year, start.month - 1, start.day);
    const e = new Date(end.year, end.month - 1, end.day);
    return e <= s ? { endBeforeStart: true } : null;
  }

  // Validates the form, checks for overlaps, then creates or updates the work order
  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const { name, status, startDate, endDate } = this.form.value;
    const startIso = structToIso(startDate);
    const endIso = structToIso(endDate);
    const workCenterId = this.config!.workCenterId;
    const excludeId = this.isEdit ? this.config!.workOrder!.docId : undefined;

    if (this.workOrderService.hasOverlap(workCenterId, startIso, endIso, excludeId)) {
      this.overlapError = true;
      return;
    }

    this.overlapError = false;

    const payload = { name, workCenterId, status, startDate: startIso, endDate: endIso };

    if (this.isEdit) {
      this.workOrderService.updateWorkOrder(this.config!.workOrder!.docId, payload);
    } else {
      this.workOrderService.addWorkOrder(payload);
    }

    this.close();
  }

  // Close panel when Escape key is pressed
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.config && !this.isClosing) {
      this.close();
    }
  }

  // Dismisses the panel without saving
  cancel(): void {
    this.close();
  }

  // Triggers the slide-out animation, then emits closed after the animation completes (220ms)
  private close(): void {
    this.isClosing = true;
    setTimeout(() => {
      this.isClosing = false;
      this.closed.emit();
    }, 220);
  }

}
