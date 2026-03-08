import { Injectable, signal } from '@angular/core';
import { WorkCenterDocument } from '../models/work-center.model';
import { WorkOrderDocument, WorkOrderStatus } from '../models/work-order.model';
import { SAMPLE_WORK_CENTERS, SAMPLE_WORK_ORDERS } from '../data/sample-data';

const STORAGE_KEY = 'workOrders';

// @upgrade: Replace in-memory storage with backend API integration (REST/GraphQL)
// @upgrade: Add optimistic updates with rollback on API failure
@Injectable({ providedIn: 'root' })
export class WorkOrderService {
  private _workCenters = signal<WorkCenterDocument[]>([...SAMPLE_WORK_CENTERS]);
  private _workOrders = signal<WorkOrderDocument[]>(this.loadFromStorage());

  // Loads work orders from localStorage, falling back to sample data
  private loadFromStorage(): WorkOrderDocument[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as WorkOrderDocument[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore corrupt data */ }
    return [...SAMPLE_WORK_ORDERS];
  }

  // Persists current work orders to localStorage
  private persistToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._workOrders()));
    } catch { /* ignore storage full or unavailable */ }
  }

  readonly workCenters = this._workCenters.asReadonly();
  readonly workOrders = this._workOrders.asReadonly();

  // Creates a new work order with a timestamp-based ID and appends it to the signal
  addWorkOrder(data: {
    name: string;
    workCenterId: string;
    status: WorkOrderStatus;
    startDate: string;
    endDate: string;
  }): void {
    const newOrder: WorkOrderDocument = {
      docId: `wo-${Date.now()}`,
      docType: 'workOrder',
      data,
    };
    this._workOrders.update(orders => [...orders, newOrder]);
    this.persistToStorage();
  }

  // Replaces the data payload of the work order matching the given docId
  updateWorkOrder(docId: string, data: {
    name: string;
    workCenterId: string;
    status: WorkOrderStatus;
    startDate: string;
    endDate: string;
  }): void {
    this._workOrders.update(orders =>
      orders.map(o => (o.docId === docId ? { ...o, data } : o))
    );
    this.persistToStorage();
  }

  // Removes the work order matching the given docId from the signal
  deleteWorkOrder(docId: string): void {
    this._workOrders.update(orders => orders.filter(o => o.docId !== docId));
    this.persistToStorage();
  }

  /**
   * Check if a date range overlaps with any existing work order on the same work center.
   * Pass excludeDocId to skip the order being edited.
   */
  hasOverlap(
    workCenterId: string,
    startDate: string,
    endDate: string,
    excludeDocId?: string
  ): boolean {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    return this._workOrders().some(order => {
      if (order.docId === excludeDocId) return false;
      if (order.data.workCenterId !== workCenterId) return false;

      const oStart = new Date(order.data.startDate).getTime();
      const oEnd = new Date(order.data.endDate).getTime();

      // Overlap when ranges intersect (touching edges are allowed)
      return start < oEnd && end > oStart;
    });
  }
}
