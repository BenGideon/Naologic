import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { ZoomLevel } from '../models/zoom-level.model';

// ── ISO formatting ──────────────────────────────────────────────────────────

export function fmtISO(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// ── Column label formatting ─────────────────────────────────────────────────

export function fmtHour(d: Date): string {
  return d.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
}

export function fmtDay(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function fmtWeek(d: Date): string {
  const end = new Date(d);
  end.setDate(end.getDate() + 6);
  const m = d.toLocaleDateString('en-US', { month: 'short' });
  return `${m} ${d.getDate()}–${end.getDate()}`;
}

export function fmtMonth(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

// ── Calendar helpers ────────────────────────────────────────────────────────

export function getMonday(d: Date): Date {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const mon = new Date(d);
  mon.setDate(d.getDate() + diff);
  return mon;
}

export function columnDurationMs(zoom: ZoomLevel): number {
  if (zoom === 'hour') return 60 * 60 * 1000;
  if (zoom === 'day') return 24 * 60 * 60 * 1000;
  if (zoom === 'week') return 7 * 24 * 60 * 60 * 1000;
  return 30 * 24 * 60 * 60 * 1000;
}

// ── NgbDateStruct ↔ Date / ISO conversions ──────────────────────────────────

export function isoToStruct(iso: string): NgbDateStruct {
  const d = new Date(iso);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function dateToStruct(d: Date): NgbDateStruct {
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
}

export function structToIso(s: NgbDateStruct): string {
  const mm = String(s.month).padStart(2, '0');
  const dd = String(s.day).padStart(2, '0');
  return `${s.year}-${mm}-${dd}`;
}

export function formatStructDisplay(s: NgbDateStruct | null): string {
  if (!s) return '';
  const mm = String(s.month).padStart(2, '0');
  const dd = String(s.day).padStart(2, '0');
  return `${mm}.${dd}.${s.year}`;
}
