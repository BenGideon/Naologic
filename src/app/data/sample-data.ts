import { WorkCenterDocument } from '../models/work-center.model';
import { WorkOrderDocument } from '../models/work-order.model';

// Today is used as an anchor so sample data is always visible
const today = new Date();
const y = today.getFullYear();
const m = today.getMonth(); // 0-indexed

// Helper: format a Date to ISO date string "YYYY-MM-DD"
function fmt(d: Date): string {
  return d.toISOString().split('T')[0];
}

// Helper: create a date relative to start of current month
function rel(monthOffset: number, day: number): string {
  return fmt(new Date(y, m + monthOffset, day));
}

export const SAMPLE_WORK_CENTERS: WorkCenterDocument[] = [
  { docId: 'wc-1', docType: 'workCenter', data: { name: 'Genesis Hardware' } },
  { docId: 'wc-2', docType: 'workCenter', data: { name: 'Rodriques Electrics' } },
  { docId: 'wc-3', docType: 'workCenter', data: { name: 'Konsulting Inc' } },
  { docId: 'wc-4', docType: 'workCenter', data: { name: 'McMarrow Distribution' } },
  { docId: 'wc-5', docType: 'workCenter', data: { name: 'Spartan Manufacturing' } },
];

export const SAMPLE_WORK_ORDERS: WorkOrderDocument[] = [
  // Polymer Batch #44 — complete order in past month
  {
    docId: 'wo-1',
    docType: 'workOrder',
    data: {
      name: 'Polymer Batch #44',
      workCenterId: 'wc-1',
      status: 'complete',
      startDate: rel(-2, 3),
      endDate: rel(-1, 10),
    },
  },
  // Bracket Milling — in-progress spanning current month
  {
    docId: 'wo-3',
    docType: 'workOrder',
    data: {
      name: 'Bracket Milling',
      workCenterId: 'wc-2',
      status: 'in-progress',
      startDate: rel(-1, 20),
      endDate: rel(0, 25),
    },
  },
  // Motor Assembly WO-91 — blocked
  {
    docId: 'wo-5',
    docType: 'workOrder',
    data: {
      name: 'Motor Assembly WO-91',
      workCenterId: 'wc-3',
      status: 'blocked',
      startDate: rel(0, 1),
      endDate: rel(1, 5),
    },
  },
  // Conveyor Build #3 — in-progress next month (non-overlapping)
  {
    docId: 'wo-6',
    docType: 'workOrder',
    data: {
      name: 'Conveyor Build #3',
      workCenterId: 'wc-3',
      status: 'in-progress',
      startDate: rel(1, 8),
      endDate: rel(1, 13),
    },
  },
  // Final Inspection Lot 7 — complete
  {
    docId: 'wo-7',
    docType: 'workOrder',
    data: {
      name: 'Final Inspection Lot 7',
      workCenterId: 'wc-4',
      status: 'complete',
      startDate: rel(-1, 15),
      endDate: rel(-1, 28),
    },
  },
  // Retail Pack Run #6 — blocked
  {
    docId: 'wo-9',
    docType: 'workOrder',
    data: {
      name: 'Retail Pack Run #6',
      workCenterId: 'wc-5',
      status: 'blocked',
      startDate: rel(-1, 5),
      endDate: rel(0, 15),
    },
  },
  // Wiring Harness WO-12 — open, future (non-overlapping with Bracket Milling on wc-2)
  {
    docId: 'wo-12',
    docType: 'workOrder',
    data: {
      name: 'Wiring Harness WO-12',
      workCenterId: 'wc-2',
      status: 'open',
      startDate: rel(1, 1),
      endDate: rel(1, 14),
    },
  },
  // Steel Frame Order #8 — open this month (non-overlapping)
  {
    docId: 'wo-10',
    docType: 'workOrder',
    data: {
      name: 'Steel Frame Order #8',
      workCenterId: 'wc-5',
      status: 'open',
      startDate: rel(0, 18),
      endDate: rel(1, 10),
    },
  },
];
