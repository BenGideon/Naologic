import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter, HostBinding } from '@angular/core';

@Component({
  selector: 'app-add-work-order-btn',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './add-work-order-btn.component.html',
  styleUrl: './add-work-order-btn.component.scss',
})
export class AddWorkOrderBtnComponent {
  @Input() isFirst = false;
  @Output() addClicked = new EventEmitter<void>();

  @HostBinding('class.first-row') get firstRowClass() {
    return this.isFirst;
  }
}
