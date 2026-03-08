import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderDocument } from '../../../models/work-order.model';
import { WorkCenterDocument } from '../../../models/work-center.model';
import { ZoomLevel, COLUMN_WIDTHS } from '../../../models/zoom-level.model';
import { TimelineColumn } from '../../../models/timeline-column.model';
import { BarPosition } from '../../../models/bar-position.model';
import { WorkOrderBarComponent } from '../../../components/work-order-bar/work-order-bar.component';
import { CurrentDateIndicatorComponent } from '../indicators/current-date-indicator/current-date-indicator.component';
import { AddWorkOrderBtnComponent } from '../add-work-order-btn/add-work-order-btn.component';

const ADD_BTN_WIDTH_PX = 113;

@Component({
  selector: 'app-timeline-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, WorkOrderBarComponent, CurrentDateIndicatorComponent, AddWorkOrderBtnComponent],
  templateUrl: './timeline-table.component.html',
  styleUrl: './timeline-table.component.scss',
})
export class TimelineTableComponent {
  @Input({ required: true }) workCenters: WorkCenterDocument[] = [];
  @Input({ required: true }) columns: TimelineColumn[] = [];
  @Input({ required: true }) zoom: ZoomLevel = 'month';
  @Input({ required: true }) bars: Record<string, BarPosition[]> = {};

  @Output() rowClicked = new EventEmitter<{ event: MouseEvent; workCenterId: string }>();
  @Output() editBar = new EventEmitter<WorkOrderDocument>();
  @Output() deleteBar = new EventEmitter<WorkOrderDocument>();

  hoveredRowId = signal<string | null>(null);
  hoverX = signal<number | null>(null);

  // Returns the pixel left offset of the current period column; -1 if none found
  get currentColLeftPx(): number {
    const idx = this.columns.findIndex(c => c.isCurrent);
    return idx >= 0 ? idx * this.colWidth() : -1;
  }

  // Returns all bar positions for a given work center row, or an empty array
  getBarsForRow(workCenterId: string): BarPosition[] {
    return this.bars[workCenterId] ?? [];
  }

  // Returns the pixel width of a single column for the current zoom level
  colWidth(): number {
    return COLUMN_WIDTHS[this.zoom];
  }

  // Tracks the cursor's X position within the timeline cell on mouse move
  onTimelineMouseMove(event: MouseEvent): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.hoverX.set(event.clientX - rect.left);
  }

  // Clears the tracked cursor position when the mouse leaves the timeline cell
  onTimelineMouseLeave(): void {
    this.hoverX.set(null);
  }

  // Returns true if the cursor X position falls within any existing bar in the row
  isPointerOverBar(wcId: string, x: number): boolean {
    return this.getBarsForRow(wcId).some(b => x >= b.leftPx && x < b.leftPx + b.widthPx);
  }

  // Returns the left offset for the add button, centered on the cursor position
  addBtnLeftPx(x: number): number {
    return Math.max(0, x - ADD_BTN_WIDTH_PX / 2);
  }

}
