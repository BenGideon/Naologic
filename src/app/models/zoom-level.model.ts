export type ZoomLevel = 'hour' | 'day' | 'week' | 'month';

export const COLUMN_WIDTHS: Record<ZoomLevel, number> = {
  hour: 80,
  day: 50,
  week: 120,
  month: 114,
};
