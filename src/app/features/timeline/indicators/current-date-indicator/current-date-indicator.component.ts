import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { ZoomLevel } from '../../../../models/zoom-level.model';

@Component({
  selector: 'app-current-date-indicator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './current-date-indicator.component.html',
  styleUrl: './current-date-indicator.component.scss',
})
export class CurrentDateIndicatorComponent {
  @Input({ required: true }) zoom!: ZoomLevel;

  get label(): string {
    const map: Record<ZoomLevel, string> = {
      hour: 'Current Hour',
      day: 'Today',
      week: 'Current Week',
      month: 'Current Month',
    };
    return map[this.zoom];
  }
}
