import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { ZoomLevel } from '../../models/zoom-level.model';

@Component({
  selector: 'app-timescale-controls',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, NgSelectModule],
  templateUrl: './timescale-controls.component.html',
  styleUrl: './timescale-controls.component.scss',
})
export class TimescaleControlsComponent {
  @Input({ required: true }) zoom!: ZoomLevel;
  @Output() zoomChange = new EventEmitter<ZoomLevel>();

  readonly zoomOptions: { value: ZoomLevel; label: string }[] = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];

  onZoomChange(value: ZoomLevel): void {
    this.zoomChange.emit(value);
  }
}
