import { describe, expect, it } from 'vitest';
import { aggregateTimeline } from './timeline';

const POINTS = [
  { protocol_id: 1, date: '2025-01-28', wahlperiode: 20, protokollnummer: 210, count: 2, total_words: 100 },
  { protocol_id: 2, date: '2025-02-03', wahlperiode: 20, protokollnummer: 211, count: 0, total_words: 300 },
  { protocol_id: 3, date: '2025-03-25', wahlperiode: 21, protokollnummer: 1, count: 4, total_words: 200 },
];

describe('aggregateTimeline', () => {
  it('draws months and years at their first day, so bars get an even width', () => {
    expect(aggregateTimeline(POINTS, 'month').map((period) => [period.x, period.label]))
      .toEqual([['2025-01-01', '01.2025'], ['2025-02-01', '02.2025'], ['2025-03-01', '03.2025']]);
    expect(aggregateTimeline(POINTS, 'year')).toMatchObject([{ x: '2025-01-01', label: '2025', count: 6 }]);
  });

  it('draws sessions and electoral terms at their first session', () => {
    expect(aggregateTimeline(POINTS, 'protocol').map((point) => point.x)).toEqual(['2025-01-28', '2025-02-03', '2025-03-25']);
    expect(aggregateTimeline(POINTS, 'legislature').map((period) => [period.x, period.label]))
      .toEqual([['2025-01-28', '20. Wahlperiode'], ['2025-03-25', '21. Wahlperiode']]);
  });

  it('sums counts and words before taking the share', () => {
    const [term20] = aggregateTimeline(POINTS, 'legislature');
    expect(term20.percentage).toBeCloseTo(0.5);
  });
});
