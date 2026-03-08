import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter } from '@angular/core';
import { ButtonComponent } from '../../../components/buttons/button.component';

@Component({
  selector: 'app-panel-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent],
  templateUrl: './panel-header.component.html',
  styleUrl: './panel-header.component.scss',
})
export class PanelHeaderComponent {
  @Input() isEdit = false;
  @Output() cancelClicked = new EventEmitter<void>();
  @Output() submitClicked = new EventEmitter<void>();
}
