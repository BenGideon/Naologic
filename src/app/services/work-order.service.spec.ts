import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { WorkOrderService } from './work-order.service';

describe('WorkOrderService', () => {
  let service: WorkOrderService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkOrderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load sample work centers', () => {
    expect(service.workCenters().length).toBeGreaterThanOrEqual(5);
  });

  it('should load sample work orders', () => {
    expect(service.workOrders().length).toBeGreaterThanOrEqual(8);
  });

  describe('addWorkOrder', () => {
    it('should add a new work order', () => {
      const initialCount = service.workOrders().length;
      service.addWorkOrder({
        name: 'Test Order',
        workCenterId: 'wc-1',
        status: 'open',
        startDate: '2025-12-01',
        endDate: '2025-12-10',
      });
      expect(service.workOrders().length).toBe(initialCount + 1);
      const added = service.workOrders().find(o => o.data.name === 'Test Order');
      expect(added).toBeTruthy();
      expect(added!.data.status).toBe('open');
    });

    it('should persist to localStorage', () => {
      service.addWorkOrder({
        name: 'Persisted Order',
        workCenterId: 'wc-1',
        status: 'open',
        startDate: '2025-12-01',
        endDate: '2025-12-10',
      });
      const stored = JSON.parse(localStorage.getItem('workOrders')!);
      expect(stored.some((o: any) => o.data.name === 'Persisted Order')).toBe(true);
    });
  });

  describe('updateWorkOrder', () => {
    it('should update an existing work order', () => {
      const first = service.workOrders()[0];
      service.updateWorkOrder(first.docId, {
        ...first.data,
        name: 'Updated Name',
      });
      const updated = service.workOrders().find(o => o.docId === first.docId);
      expect(updated!.data.name).toBe('Updated Name');
    });
  });

  describe('deleteWorkOrder', () => {
    it('should remove a work order', () => {
      const first = service.workOrders()[0];
      const initialCount = service.workOrders().length;
      service.deleteWorkOrder(first.docId);
      expect(service.workOrders().length).toBe(initialCount - 1);
      expect(service.workOrders().find(o => o.docId === first.docId)).toBeUndefined();
    });
  });

  describe('hasOverlap', () => {
    it('should detect overlap on same work center', () => {
      const wo = service.workOrders()[0];
      const result = service.hasOverlap(
        wo.data.workCenterId,
        wo.data.startDate,
        wo.data.endDate
      );
      expect(result).toBe(true);
    });

    it('should not detect overlap on different work center', () => {
      const result = service.hasOverlap(
        'wc-nonexistent',
        '2025-01-01',
        '2025-01-10'
      );
      expect(result).toBe(false);
    });

    it('should exclude the specified docId from overlap check', () => {
      const wo = service.workOrders()[0];
      const result = service.hasOverlap(
        wo.data.workCenterId,
        wo.data.startDate,
        wo.data.endDate,
        wo.docId
      );
      expect(result).toBe(false);
    });

    it('should allow touching edges (end of one = start of another)', () => {
      service.addWorkOrder({
        name: 'Edge Test',
        workCenterId: 'wc-1',
        status: 'open',
        startDate: '2030-01-01',
        endDate: '2030-01-10',
      });
      // Touching edge: new order starts exactly when existing ends
      const result = service.hasOverlap('wc-1', '2030-01-10', '2030-01-20');
      expect(result).toBe(false);
    });
  });
});
