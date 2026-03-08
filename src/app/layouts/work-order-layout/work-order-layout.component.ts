import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HeaderComponent } from '../header/header.component';
import { PageTitleComponent } from '../page-title/page-title.component';
import { TimelineComponent } from '../../features/timeline/timeline.component';

@Component({
  selector: 'app-work-order-layout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderComponent, PageTitleComponent, TimelineComponent],
  templateUrl: './work-order-layout.component.html',
  styleUrl: './work-order-layout.component.scss',
})
export class WorkOrderLayoutComponent {}
