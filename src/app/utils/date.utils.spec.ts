import { describe, it, expect } from 'vitest';
import {
  fmtISO,
  fmtDay,
  fmtWeek,
  fmtMonth,
  getMonday,
  columnDurationMs,
  isoToStruct,
  dateToStruct,
  structToIso,
  formatStructDisplay,
} from './date.utils';

describe('date.utils', () => {
  describe('fmtISO', () => {
    it('should format a date as YYYY-MM-DD', () => {
      const d = new Date(2025, 0, 5); // Jan 5, 2025
      expect(fmtISO(d)).toBe('2025-01-05');
    });

    it('should pad single-digit month and day', () => {
      const d = new Date(2025, 2, 3); // Mar 3, 2025
      expect(fmtISO(d)).toBe('2025-03-03');
    });
  });

  describe('fmtDay', () => {
    it('should format as short month + day', () => {
      const d = new Date(2025, 0, 15);
      expect(fmtDay(d)).toContain('Jan');
      expect(fmtDay(d)).toContain('15');
    });
  });

  describe('fmtWeek', () => {
    it('should format as week range', () => {
      const d = new Date(2025, 0, 6); // Monday Jan 6
      const result = fmtWeek(d);
      expect(result).toContain('Jan');
      expect(result).toContain('6');
      expect(result).toContain('12');
    });
  });

  describe('fmtMonth', () => {
    it('should format as month and year', () => {
      const d = new Date(2025, 5, 1); // June 2025
      expect(fmtMonth(d)).toContain('Jun');
      expect(fmtMonth(d)).toContain('2025');
    });
  });

  describe('getMonday', () => {
    it('should return Monday for a Wednesday', () => {
      const wed = new Date(2025, 0, 8); // Wed Jan 8
      const mon = getMonday(wed);
      expect(mon.getDay()).toBe(1); // Monday
      expect(mon.getDate()).toBe(6);
    });

    it('should return same day for a Monday', () => {
      const mon = new Date(2025, 0, 6); // Mon Jan 6
      const result = getMonday(mon);
      expect(result.getDate()).toBe(6);
    });

    it('should return previous Monday for a Sunday', () => {
      const sun = new Date(2025, 0, 12); // Sun Jan 12
      const mon = getMonday(sun);
      expect(mon.getDay()).toBe(1);
      expect(mon.getDate()).toBe(6);
    });
  });

  describe('columnDurationMs', () => {
    it('should return 1 hour in ms for hour zoom', () => {
      expect(columnDurationMs('hour')).toBe(3_600_000);
    });

    it('should return 1 day in ms for day zoom', () => {
      expect(columnDurationMs('day')).toBe(86_400_000);
    });

    it('should return 7 days in ms for week zoom', () => {
      expect(columnDurationMs('week')).toBe(604_800_000);
    });

    it('should return 30 days in ms for month zoom', () => {
      expect(columnDurationMs('month')).toBe(2_592_000_000);
    });
  });

  describe('isoToStruct / structToIso', () => {
    it('should round-trip ISO string through struct', () => {
      const iso = '2025-06-15';
      const struct = isoToStruct(iso);
      expect(struct).toEqual({ year: 2025, month: 6, day: 15 });
      expect(structToIso(struct)).toBe(iso);
    });
  });

  describe('dateToStruct', () => {
    it('should convert a Date to NgbDateStruct', () => {
      const d = new Date(2025, 2, 20); // Mar 20, 2025
      expect(dateToStruct(d)).toEqual({ year: 2025, month: 3, day: 20 });
    });
  });

  describe('formatStructDisplay', () => {
    it('should format struct as MM.DD.YYYY', () => {
      expect(formatStructDisplay({ year: 2025, month: 3, day: 5 })).toBe('03.05.2025');
    });

    it('should return empty string for null', () => {
      expect(formatStructDisplay(null)).toBe('');
    });
  });
});
