import { WorkOrderDocument } from './work-order.model';

export interface PanelOpenConfig {
  mode: 'create' | 'edit';
  workCenterId: string;
  prefillStartDate?: string; // ISO string for click-to-create
  workOrder?: WorkOrderDocument; // For edit mode
}
