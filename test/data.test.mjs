import { describe, expect, test } from 'bun:test';
import { axisLabels, bucketMeans, downsampleSeries, lttb, lttbIndices, niceNumber, niceTicks, pick, stack } from '../data/index.js';

const wave = (n) => Array.from({ length: n }, (_, i) => Math.sin(i / 20) * 50 + (i % 97 === 0 ? 400 : 0));

describe('lttbIndices', () => {
  test('keeps every point when the threshold covers them', () => {
    expect(lttbIndices([1, 2, 3], 10)).toEqual([0, 1, 2]);
    expect(lttbIndices([1, 2, 3, 4], 2)).toEqual([0, 1, 2, 3]);
  });

  test('returns exactly the threshold, ascending, with both ends', () => {
    const values = wave(5000);
    const out = lttbIndices(values, 200);
    expect(out.length).toBe(200);
    expect(out[0]).toBe(0);
    expect(out[out.length - 1]).toBe(4999);
    for (let k = 1; k < out.length; k++) expect(out[k]).toBeGreaterThan(out[k - 1]);
  });

  test('keeps the spikes a plain stride would drop', () => {
    const values = wave(5000);
    const kept = new Set(lttbIndices(values, 120));
    const spikes = values.map((v, i) => (v > 300 ? i : -1)).filter((i) => i >= 0);
    expect(spikes.length).toBeGreaterThan(40);
    const caught = spikes.filter((i) => kept.has(i)).length;
    expect(caught / spikes.length).toBeGreaterThan(0.6);
  });

  test('skips non-finite values', () => {
    expect(lttbIndices([1, NaN, 3, Infinity, 5], 10)).toEqual([0, 2, 4]);
  });

  test('uses xs when given and refuses a mismatched length', () => {
    expect(lttbIndices([1, 5, 2, 8, 3], 3, [0, 1, 2, 3, 10]).length).toBe(3);
    expect(() => lttbIndices([1, 2], 3, [0])).toThrow(TypeError);
    expect(() => lttbIndices('x', 3)).toThrow(TypeError);
  });

  test('lttb returns values beside their indices', () => {
    const { indices, values } = lttb([4, 1, 9, 2, 7, 3], 4);
    expect(values).toEqual(pick([4, 1, 9, 2, 7, 3], indices));
  });
});

describe('downsampleSeries', () => {
  test('keeps series aligned with their labels', () => {
    const a = wave(1000);
    const b = a.map((v) => -v);
    const labels = a.map((_, i) => `t${i}`);
    const out = downsampleSeries([{ name: 'A', values: a, tint: '' }, { name: 'B', values: b, tint: '' }], labels, 100);
    expect(out.series[0].values.length).toBe(out.labels.length);
    expect(out.series[1].values.length).toBe(out.labels.length);
    expect(out.labels.length).toBeLessThanOrEqual(100);
    out.indices.forEach((i, k) => {
      expect(out.labels[k]).toBe(`t${i}`);
      expect(out.series[0].values[k]).toBe(a[i]);
    });
  });
});

describe('niceTicks', () => {
  test('covers the range with a 1, 2, 2.5 or 5 step', () => {
    expect(niceTicks(0, 87, 4)).toEqual({ min: 0, max: 100, step: 25, ticks: [0, 25, 50, 75, 100] });
    expect(niceTicks(3, 9, 4).ticks).toEqual([2, 4, 6, 8, 10]);
    expect(niceTicks(-12, 30, 4).ticks).toEqual([-20, 0, 20, 40]);
    expect(niceTicks(-12, 30, 6).ticks).toEqual([-20, -10, 0, 10, 20, 30]);
  });

  test('writes tidy decimals', () => {
    expect(niceTicks(0.1, 0.7, 4).ticks).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
  });

  test('widens a flat range and refuses non-finite ends', () => {
    expect(niceTicks(5, 5).ticks[0]).toBeLessThan(5);
    expect(niceTicks(0, 0).ticks).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(() => niceTicks(NaN, 1)).toThrow(RangeError);
  });

  test('niceNumber rounds or ceils to the table', () => {
    expect(niceNumber(3.2, true)).toBe(2.5);
    expect(niceNumber(3.2, false)).toBe(5);
    expect(niceNumber(0, false)).toBe(1);
  });
});

describe('axisLabels', () => {
  test('labels the ticks with the app\'s formatter', () => {
    const format = (n) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n)} kW`;
    const out = axisLabels([12, 48, 31], format, { zero: true });
    expect(out.ticks[0]).toBe(0);
    expect(out.tickLabels).toEqual(out.ticks.map(format));
    expect(() => axisLabels([1], null)).toThrow(TypeError);
  });
});

describe('stack and bucketMeans', () => {
  test('stack gives running tops, missing values as zero', () => {
    expect(stack([[1, 2, 3], [4, 5], [1, 1, 1]])).toEqual([[1, 2, 3], [5, 7, 3], [6, 8, 4]]);
  });

  test('bucketMeans averages into equal buckets', () => {
    expect(bucketMeans([1, 3, 5, 7], 2)).toEqual([2, 6]);
    expect(bucketMeans([1, NaN, 5], 3)).toEqual([1, 0, 5]);
  });
});

test('downsampleSeries keeps series aligned around a gap', () => {
  const cut = downsampleSeries([{ name: 'a', values: [1, NaN, 3, 4], tint: '' }, { name: 'b', values: [5, 6, 7, 8], tint: '' }], ['w', 'x', 'y', 'z'], 20);
  expect(cut.labels).toEqual(['w', 'y', 'z']);
  expect(cut.series.map((s) => s.values)).toEqual([[1, 3, 4], [5, 7, 8]]);
});

test('axisLabels takes a very long series', () => {
  expect(axisLabels(new Array(300000).fill(7), String, { zero: true }).ticks[0]).toBe(0);
});
