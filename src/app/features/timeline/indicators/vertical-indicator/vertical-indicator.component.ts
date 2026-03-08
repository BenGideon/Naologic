import { Component, ChangeDetectionStrategy, Input, HostBinding } from '@angular/core';

@Component({
  selector: 'app-vertical-indicator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: '',
  styleUrl: './vertical-indicator.component.scss',
})
export class VerticalIndicatorComponent {
  @Input({ required: true }) leftPx!: number;

  @HostBinding('style.left.px')
  get left(): number {
    return this.leftPx;
  }
}
