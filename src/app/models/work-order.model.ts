export type WorkOrderStatus = 'open' | 'in-progress' | 'complete' | 'blocked';

export const STATUS_LABELS: Record<WorkOrderStatus, string> = {
  'open': 'Open',
  'in-progress': 'In progress',
  'complete': 'Complete',
  'blocked': 'Blocked',
};

export interface WorkOrderDocument {
  docId: string;
  docType: 'workOrder';
  data: {
    name: string;
    workCenterId: string;
    status: WorkOrderStatus;
    startDate: string; // ISO format e.g. "2025-01-15"
    endDate: string;   // ISO format
  };
}
