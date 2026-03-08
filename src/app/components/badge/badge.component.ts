import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { WorkOrderStatus } from '../../models/work-order.model';

@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.scss',
})
export class BadgeComponent {
  //Variants = Open | Blocked | Complete | In-Progress
  @Input({ required: true }) variant!: WorkOrderStatus;
}
