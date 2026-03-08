import { Component, ChangeDetectionStrategy } from '@angular/core';
import { WorkOrderLayoutComponent } from './layouts/work-order-layout/work-order-layout.component';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkOrderLayoutComponent],
  template: `<app-work-order-layout></app-work-order-layout>`,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
  `],
})
export class App {}
