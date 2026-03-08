import { Component, ChangeDetectionStrategy, computed, signal, inject, OnInit, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderService } from '../../services/work-order.service';
import { WorkOrderDocument } from '../../models/work-order.model';
import { ZoomLevel, COLUMN_WIDTHS } from '../../models/zoom-level.model';
import { TimelineColumn } from '../../models/timeline-column.model';
import { BarPosition } from '../../models/bar-position.model';
import { PanelOpenConfig } from '../../models/panel-open-config.model';
import { WorkOrderPanelComponent } from '../work-order-panel/work-order-panel.component';
import { TimescaleControlsComponent } from '../timescale-controls/timescale-controls.component';
import { TimelineTableComponent } from './timeline-table/timeline-table.component';
import { VerticalIndicatorComponent } from './indicators/vertical-indicator/vertical-indicator.component';
import { fmtISO, fmtHour, fmtDay, fmtWeek, fmtMonth, getMonday, columnDurationMs } from '../../utils/date.utils';

// @upgrade: Add infinite scroll — dynamically prepend/append columns as user scrolls near edges
// @upgrade: Add virtual scrolling for performance with large date ranges
@Component({
  selector: 'app-timeline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    WorkOrderPanelComponent,
    TimescaleControlsComponent,
    TimelineTableComponent,
    VerticalIndicatorComponent,
  ],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
})
export class TimelineComponent implements OnInit, AfterViewInit {
  @ViewChild('timelineScroll') timelineScrollEl!: ElementRef<HTMLElement>;

  private workOrderService = inject(WorkOrderService);

  readonly workCenters = this.workOrderService.workCenters;
  readonly workOrders = this.workOrderService.workOrders;

  // Zoom level
  zoom = signal<ZoomLevel>('day');

  // How many columns to show on each side of current period
  private readonly HALF_COLUMNS: Record<ZoomLevel, number> = {
    hour: 24,  // ±24 hours
    day: 21,   // ±3 weeks
    week: 12,  // ±12 weeks (~3 months each side)
    month: 8,  // ±8 months
  };

  // Width of the sticky "Work Center" column in px
  readonly LEFT_PANEL_WIDTH = 380;

  // Derived columns based on zoom + today
  readonly columns = computed<TimelineColumn[]>(() => this.buildColumns(this.zoom()));

  // Bar positions keyed by workCenterId — passed to timeline-table
  readonly allBars = computed<Record<string, BarPosition[]>>(() => {
    const zoom = this.zoom();
    const colW = COLUMN_WIDTHS[zoom];
    const cols = this.columns();
    if (!cols.length) return {};

    const rangeStart = cols[0].date.getTime();
    const totalMs = columnDurationMs(zoom);
    const result: Record<string, BarPosition[]> = {};

    for (const wo of this.workOrders()) {
      const wcId = wo.data.workCenterId;
      const start = new Date(wo.data.startDate).getTime();
      const end = new Date(wo.data.endDate).getTime();
      const leftPx = ((start - rangeStart) / totalMs) * colW;
      const widthPx = ((end - start) / totalMs) * colW;
      if (widthPx > 0) {
        if (!result[wcId]) result[wcId] = [];
        result[wcId].push({ workOrder: wo, leftPx, widthPx });
      }
    }

    return result;
  });

  // Left offset for the today-line in the full table (includes sticky column)
  readonly todayLinePx = computed<number>(() => this.LEFT_PANEL_WIDTH + this.calcTodayOffset());

  // Panel state
  panelConfig = signal<PanelOpenConfig | null>(null);

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    setTimeout(() => this.scrollToToday(), 50);
  }

  // ── Zoom ─────────────────────────────────────────────────────────────────

  onZoomChange(zoom: ZoomLevel): void {
    this.zoom.set(zoom);
    setTimeout(() => this.scrollToToday(), 0);
  }

  // ── Column building ───────────────────────────────────────────────────────

  private buildColumns(zoom: ZoomLevel): TimelineColumn[] {
    const now = new Date();
    const half = this.HALF_COLUMNS[zoom];
    const cols: TimelineColumn[] = [];

    if (zoom === 'hour') {
      const startHour = new Date(now);
      startHour.setMinutes(0, 0, 0);
      for (let i = -half; i <= half; i++) {
        const d = new Date(startHour);
        d.setHours(d.getHours() + i);
        const isCurrent = i === 0;
        cols.push({ label: fmtHour(d), date: new Date(d), isToday: false, isCurrent });
      }
    } else if (zoom === 'day') {
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      for (let i = -half; i <= half; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() + i);
        const isCurrent = i === 0;
        cols.push({ label: fmtDay(d), date: new Date(d), isToday: isCurrent, isCurrent });
      }
    } else if (zoom === 'week') {
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      const startOfWeek = getMonday(today);
      for (let i = -half; i <= half; i++) {
        const d = new Date(startOfWeek);
        d.setDate(d.getDate() + i * 7);
        const isCurrent =
          today >= d && today < new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7);
        cols.push({ label: fmtWeek(d), date: new Date(d), isToday: false, isCurrent });
      }
    } else {
      // month
      const today = new Date(now);
      for (let i = -half; i <= half; i++) {
        const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
        const isCurrent =
          d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth();
        cols.push({ label: fmtMonth(d), date: new Date(d), isToday: false, isCurrent });
      }
    }
    return cols;
  }

  // ── Today indicator ───────────────────────────────────────────────────────

  private calcTodayOffset(): number {
    const cols = this.columns();
    const zoom = this.zoom();
    const colW = COLUMN_WIDTHS[zoom];
    if (!cols.length) return 0;

    const now = new Date();
    const rangeStart = cols[0].date.getTime();
    const totalMs = columnDurationMs(zoom);

    return ((now.getTime() - rangeStart) / totalMs) * colW;
  }

  private scrollToToday(): void {
    if (!this.timelineScrollEl) return;
    const el = this.timelineScrollEl.nativeElement;
    const colW = COLUMN_WIDTHS[this.zoom()];
    const half = this.HALF_COLUMNS[this.zoom()];
    const todayPx = this.LEFT_PANEL_WIDTH + half * colW;
    el.scrollLeft = todayPx - el.clientWidth / 2 + colW / 2;
  }

  // ── Row click (create) ────────────────────────────────────────────────────

  onRowClick(event: MouseEvent, workCenterId: string): void {
    const el = this.timelineScrollEl.nativeElement;
    const rect = el.getBoundingClientRect();
    const clickX = event.clientX - rect.left + el.scrollLeft - this.LEFT_PANEL_WIDTH;

    const colW = COLUMN_WIDTHS[this.zoom()];
    const cols = this.columns();
    const colIndex = Math.floor(clickX / colW);
    const col = cols[Math.max(0, Math.min(colIndex, cols.length - 1))];

    const prefillDate = fmtISO(col.date);
    this.panelConfig.set({ mode: 'create', workCenterId, prefillStartDate: prefillDate });
  }

  // ── Edit / Delete ─────────────────────────────────────────────────────────

  onEditBar(workOrder: WorkOrderDocument): void {
    this.panelConfig.set({
      mode: 'edit',
      workCenterId: workOrder.data.workCenterId,
      workOrder,
    });
  }

  onDeleteBar(workOrder: WorkOrderDocument): void {
    this.workOrderService.deleteWorkOrder(workOrder.docId);
  }

  onPanelClose(): void {
    this.panelConfig.set(null);
  }

}
