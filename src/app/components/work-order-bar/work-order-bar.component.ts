import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter } from '@angular/core';
import { WorkOrderDocument, STATUS_LABELS } from '../../models/work-order.model';
import { BadgeComponent } from '../../components/badge/badge.component';
import { WorkOrderEditMenuDropdownComponent } from './work-order-edit-menu-dropdown/work-order-edit-menu-dropdown.component';

// @upgrade: Add tooltip on hover showing full work order details (name, status, date range)
// @upgrade: Add drag-to-resize bar ends for adjusting start/end dates directly on timeline
@Component({
  selector: 'app-work-order-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BadgeComponent, WorkOrderEditMenuDropdownComponent],
  templateUrl: './work-order-bar.component.html',
  styleUrl: './work-order-bar.component.scss',
})
export class WorkOrderBarComponent {
  @Input({ required: true }) workOrder!: WorkOrderDocument;
  /** Pixel left offset relative to timeline grid */
  @Input({ required: true }) leftPx!: number;
  /** Pixel width of the bar */
  @Input({ required: true }) widthPx!: number;

  @Output() editClicked = new EventEmitter<WorkOrderDocument>();
  @Output() deleteClicked = new EventEmitter<WorkOrderDocument>();

  isMenuOpen = false;

  // Shorthand accessor for the work order's current status
  get status() {
    return this.workOrder.data.status;
  }

  // Returns the human-readable label for the current status
  get statusLabel(): string {
    return STATUS_LABELS[this.status];
  }

  // Emits the work order up to the parent when Edit is selected
  onEdit(): void {
    this.editClicked.emit(this.workOrder);
  }

  // Emits the work order up to the parent when Delete is selected
  onDelete(): void {
    this.deleteClicked.emit(this.workOrder);
  }
}
