// Settings shared by the word chart and the comparison chart, for lines and bars on a time axis.
import { de } from 'date-fns/locale';
import { MAXIMUM_POINTS_WITH_MARKERS, translucent } from './chartColors';

// Above this many bars per series a bar fills its whole slot, without gap or rounded corners: thinner than a pixel,
// a bar with gaps and corners is drawn so faintly that it disappears.
export const MAXIMUM_BARS_WITH_GAPS = 120;
const FONT = { family: 'system-ui, -apple-system, sans-serif' };
const AXIS_TITLE_FONT = { size: 12, weight: '500' };
const TICK_FONT = { size: 11 };
const MAXIMUM_VALUE_TICKS = 8;

export function seriesDataset(chartType, { label, data, color, isDark }) {
  const base = { label, data, borderColor: color };
  if (chartType === 'bar') {
    const dense = data.length > MAXIMUM_BARS_WITH_GAPS;
    return {
      ...base,
      backgroundColor: color,
      borderWidth: 0,
      borderRadius: dense ? 0 : 4,
      // The width follows the distance to the neighbouring points, so it does not depend on the shortest gap.
      barThickness: 'flex',
      categoryPercentage: dense ? 1 : 0.8,
      barPercentage: dense ? 1 : 0.9,
    };
  }
  return {
    ...base,
    backgroundColor: translucent(color),
    cubicInterpolationMode: 'monotone',
    borderWidth: 2,
    pointRadius: data.length > MAXIMUM_POINTS_WITH_MARKERS ? 0 : 3,
    pointHitRadius: 6,
    pointHoverRadius: 5,
    pointBackgroundColor: color,
    pointBorderColor: isDark ? '#1a1a1a' : '#ffffff',
    pointBorderWidth: 1,
    fill: false,
  };
}

export function valueAxis(showPercentage, ink) {
  return {
    beginAtZero: true,
    title: {
      display: true,
      text: showPercentage ? 'Anteil an allen Wörtern (%)' : 'Worthäufigkeit',
      font: AXIS_TITLE_FONT,
      color: ink.text,
    },
    grid: { color: ink.grid },
    // Shares are small fractions of a percent; only counts are whole numbers.
    ticks: { font: TICK_FONT, color: ink.muted, precision: showPercentage ? undefined : 0,
             maxTicksLimit: MAXIMUM_VALUE_TICKS },
  };
}

// A bar is as wide as the gap to its neighbour, so the axis reaches half a gap before the first and after the last
// date; the offset of the time scale would only leave half of the shortest gap and cut off a wide outer bar.
export function barBounds(xValues) {
  const times = [...new Set(xValues.map((x) => Date.parse(x)))].sort((first, second) => first - second);
  if (times.length < 2) return { offset: true };
  return { offset: false, min: times[0] - (times[1] - times[0]) / 2,
           max: times.at(-1) + (times.at(-1) - times.at(-2)) / 2 };
}

export function timeAxis(chartType, ink, xValues = []) {
  return {
    type: 'time',
    ...(chartType === 'bar' ? barBounds(xValues) : { offset: false }),
    time: { tooltipFormat: 'dd.MM.yyyy', displayFormats: { year: 'yyyy', month: 'MM.yyyy', day: 'dd.MM.yyyy' } },
    adapters: { date: { locale: de } },
    title: { display: true, text: 'Datum', font: AXIS_TITLE_FONT, color: ink.text },
    grid: { display: false },
    ticks: { font: TICK_FONT, color: ink.muted, maxRotation: 0, autoSkip: true },
  };
}

// Ctrl and the wheel zoom (a pinch on a touchpad sends the same), so the wheel alone still scrolls the page.
export const ZOOM = {
  pan: { enabled: true, mode: 'x' },
  zoom: { wheel: { enabled: true, modifierKey: 'ctrl' }, pinch: { enabled: true }, mode: 'x' },
  limits: { x: { min: 'original', max: 'original' } },
};

export function tooltipStyle(ink) {
  return {
    backgroundColor: ink.tooltipBackground,
    padding: 12,
    titleFont: { size: 13, weight: 'bold' },
    bodyFont: { size: 12 },
    titleColor: '#ffffff',
    bodyColor: '#ffffff',
    borderColor: ink.grid,
    borderWidth: 1,
  };
}

export const LEGEND_LABELS = { font: { ...FONT, size: 12 }, padding: 15, usePointStyle: true };
