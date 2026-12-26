import { describe, expect, it } from 'vitest';
import { chartInk } from './chartColors';
import { MAXIMUM_BARS_WITH_GAPS, seriesDataset, timeAxis, valueAxis, ZOOM } from './chartConfig';

const points = (count) => Array.from({ length: count }, (_, index) => ({ x: index, y: 1 }));

describe('chart settings', () => {
  it('lets many thin bars fill their slot, so they stay visible', () => {
    const few = seriesDataset('bar', { label: 'W', data: points(20), color: '#000', isDark: false });
    const many = seriesDataset('bar', { label: 'W', data: points(MAXIMUM_BARS_WITH_GAPS + 1), color: '#000', isDark: false });
    expect([few.barThickness, few.borderRadius, few.barPercentage]).toEqual(['flex', 4, 0.9]);
    expect([many.borderRadius, many.categoryPercentage, many.barPercentage]).toEqual([0, 1, 1]);
  });

  it('keeps fractions of a percent on the value axis, but whole counts', () => {
    expect(valueAxis(true, chartInk(false)).ticks.precision).toBeUndefined();
    expect(valueAxis(false, chartInk(false)).ticks.precision).toBe(0);
    expect(valueAxis(false, chartInk(false)).ticks.stepSize).toBeUndefined();
  });

  it('keeps the outer bars inside the plot, even a wide last one', () => {
    const terms = ['2017-10-24', '2021-10-26', '2025-03-25'];
    const axis = timeAxis('bar', chartInk(false), terms);
    const lastGap = Date.parse('2025-03-25') - Date.parse('2021-10-26');
    expect(axis.offset).toBe(false);
    expect(axis.max).toBe(Date.parse('2025-03-25') + lastGap / 2);
    expect(axis.min).toBe(Date.parse('2017-10-24') - (Date.parse('2021-10-26') - Date.parse('2017-10-24')) / 2);
    expect(timeAxis('bar', chartInk(false), ['2025-03-25']).offset).toBe(true);
    expect(timeAxis('line', chartInk(false), terms)).not.toHaveProperty('max');
  });

  it('leaves the wheel to the page unless Ctrl is held', () => {
    expect(ZOOM.zoom.wheel.modifierKey).toBe('ctrl');
  });
});
