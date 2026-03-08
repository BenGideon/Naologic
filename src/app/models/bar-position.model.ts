import { WorkOrderDocument } from './work-order.model';

export interface BarPosition {
  workOrder: WorkOrderDocument;
  leftPx: number;
  widthPx: number;
}
