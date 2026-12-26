// Sums a word's timeline per session, month, year or electoral term. Shares are summed counts over summed words,
// never an average of shares. Every point carries the date it is drawn at on the time axis: a session at its date,
// a month or year at its first day, so that the periods are evenly spaced and bars get an even width, and an
// electoral term at its first session.

const PERIOD_OF = {
  protocol: (point) => point.protocol_id,
  month: (point) => point.date.slice(0, 7),
  year: (point) => point.date.slice(0, 4),
  legislature: (point) => `WP ${point.wahlperiode}`,
};

const PERIOD_START = {
  month: (key) => `${key}-01`,
  year: (key) => `${key}-01-01`,
  legislature: (key, firstPoint) => firstPoint.date,
};

function periodLabel(aggregation, key, firstPoint) {
  if (aggregation === 'legislature') return `${firstPoint.wahlperiode}. Wahlperiode`;
  if (aggregation === 'protocol') return `Sitzung ${firstPoint.wahlperiode}/${firstPoint.protokollnummer}`;
  if (aggregation === 'month') return `${key.slice(5, 7)}.${key.slice(0, 4)}`;
  return key;
}

export function aggregateTimeline(points, aggregation) {
  if (aggregation === 'protocol') {
    return points.map((point) => ({ ...point, x: point.date, label: periodLabel('protocol', null, point) }));
  }
  const periods = new Map();
  for (const point of points) {
    const key = PERIOD_OF[aggregation](point);
    if (!periods.has(key)) {
      periods.set(key, { x: PERIOD_START[aggregation](key, point), label: periodLabel(aggregation, key, point), count: 0,
                         total_words: 0, wahlperiode: point.wahlperiode });
    }
    const period = periods.get(key);
    period.count += point.count;
    period.total_words += point.total_words || 0;
  }
  return [...periods.values()].map((period) => ({
    ...period,
    percentage: period.total_words > 0 ? (period.count / period.total_words) * 100 : 0,
  }));
}
