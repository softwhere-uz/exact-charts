// exact-charts/data: the data side of exact-charts, for an app's data module
// (app.ts). Pure functions with no imports and no globals, so Exact's data
// runtime takes them on every platform. The Contract components draw what
// these return: a downsampled series, nice ticks and their labels.

const isNumber = (n) => typeof n === 'number' && Number.isFinite(n);

/**
 * Largest-Triangle-Three-Buckets (Steinarsson, 2013): the indices of at most
 * `threshold` points that keep a series' visual shape. The first and last
 * points are always kept. Non-finite values are skipped. With `threshold`
 * below 3, or at least the number of points, every finite point is kept.
 * `xs` are the points' x values (default: their indices), ascending.
 * @param {number[]} values
 * @param {number} threshold
 * @param {number[]} [xs]
 * @returns {number[]}
 */
export function lttbIndices(values, threshold, xs) {
  if (!Array.isArray(values)) throw new TypeError('lttbIndices: values must be an array of numbers');
  if (xs !== undefined && (!Array.isArray(xs) || xs.length !== values.length)) {
    throw new TypeError('lttbIndices: xs must be an array as long as values');
  }
  const kept = [];
  for (let i = 0; i < values.length; i++) {
    if (isNumber(values[i]) && (xs === undefined || isNumber(xs[i]))) kept.push(i);
  }
  const limit = Math.floor(Number(threshold));
  if (!(limit >= 3) || limit >= kept.length) return kept;
  const x = (k) => (xs === undefined ? kept[k] : xs[kept[k]]);
  const y = (k) => values[kept[k]];
  const out = [kept[0]];
  const every = (kept.length - 2) / (limit - 2);
  let a = 0;
  for (let b = 0; b < limit - 2; b++) {
    // The next bucket's average point is the third corner.
    const nextStart = Math.floor((b + 1) * every) + 1;
    const nextEnd = Math.min(Math.floor((b + 2) * every) + 1, kept.length);
    let avgX = 0;
    let avgY = 0;
    for (let k = nextStart; k < nextEnd; k++) { avgX += x(k); avgY += y(k); }
    const span = Math.max(nextEnd - nextStart, 1);
    avgX /= span;
    avgY /= span;
    // Of this bucket's points, keep the one making the largest triangle with
    // the last kept point and that average.
    const start = Math.floor(b * every) + 1;
    const end = Math.floor((b + 1) * every) + 1;
    let best = start;
    let bestArea = -1;
    for (let k = start; k < end; k++) {
      const area = Math.abs((x(a) - avgX) * (y(k) - y(a)) - (x(a) - x(k)) * (avgY - y(a)));
      if (area > bestArea) { bestArea = area; best = k; }
    }
    out.push(kept[best]);
    a = best;
  }
  out.push(kept[kept.length - 1]);
  return out;
}

/**
 * The values at `indices`, in order.
 * @template T
 * @param {T[]} xs
 * @param {number[]} indices
 * @returns {T[]}
 */
export const pick = (xs, indices) => indices.map((i) => xs[i]);

/**
 * LTTB on one series: its kept values and their indices.
 * @param {number[]} values
 * @param {number} threshold
 * @param {number[]} [xs]
 * @returns {{ indices: number[], values: number[] }}
 */
export function lttb(values, threshold, xs) {
  const indices = lttbIndices(values, threshold, xs);
  return { indices, values: pick(values, indices) };
}

/**
 * Downsamples series that share x labels (a LineChart's `series` and
 * `xLabels`) to the union of each series' LTTB points, so every series
 * keeps its own peaks and all stay aligned. An x where any series has a
 * non-finite value is left out, and so is its label. Each series is given an
 * equal part of `threshold` (3 points at least).
 * @param {{ name: string, values: number[], tint: string }[]} series
 * @param {string[]} labels
 * @param {number} threshold
 * @returns {{ series: { name: string, values: number[], tint: string }[], labels: string[], indices: number[] }}
 */
export function downsampleSeries(series, labels, threshold) {
  if (!Array.isArray(series)) throw new TypeError('downsampleSeries: series must be an array');
  const each = Math.max(3, Math.floor(threshold / Math.max(series.length, 1)));
  const union = new Set();
  for (const s of series) for (const i of lttbIndices(s.values, series.length > 1 ? each : threshold)) union.add(i);
  const indices = [...union]
    .filter((i) => series.every((s) => i >= s.values.length || isNumber(s.values[i])))
    .sort((p, q) => p - q);
  return {
    indices,
    labels: indices.map((i) => labels[i] ?? ''),
    series: series.map((s) => ({ ...s, values: indices.filter((i) => i < s.values.length).map((i) => s.values[i]) })),
  };
}

/**
 * A "nice" number near `n` (1, 2, 2.5 or 5 times a power of ten): rounded
 * to the nearest when `round`, else the smallest at or above.
 * @param {number} n
 * @param {boolean} round
 * @returns {number}
 */
export function niceNumber(n, round) {
  if (!(n > 0) || !Number.isFinite(n)) return 1;
  const power = 10 ** Math.floor(Math.log10(n));
  const f = n / power;
  const nice = round
    ? (f < 1.5 ? 1 : f < 2.25 ? 2 : f < 3.5 ? 2.5 : f < 7.5 ? 5 : 10)
    : (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10);
  return nice * power;
}

const tidy = (n, step) => {
  const digits = Math.max(0, -Math.floor(Math.log10(step)) + 2);
  return Number(n.toFixed(Math.min(digits, 15)));
};

/**
 * Nice, evenly spaced ticks covering [min, max] in about `count` intervals,
 * the rule of the components' `niceTicks`: the first tick at or below
 * `min`, the last at or above `max`. A flat range is widened (all zeros: from 0 to 1).
 * @param {number} min
 * @param {number} max
 * @param {number} [count=4]
 * @returns {{ min: number, max: number, step: number, ticks: number[] }}
 */
export function niceTicks(min, max, count = 4) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) throw new RangeError('niceTicks: min and max must be finite');
  let lo = Math.min(min, max);
  let hi = Math.max(min, max);
  if (hi === lo) {
    const pad = lo === 0 ? 1 : Math.abs(lo) / 2;
    if (lo !== 0) lo -= pad;
    hi += pad;
  }
  const intervals = Math.max(1, Math.floor(count));
  const step = niceNumber((hi - lo) / intervals, false);
  const first = Math.floor(lo / step) * step;
  const last = Math.ceil(hi / step) * step;
  const ticks = [];
  for (let k = 0; k <= Math.round((last - first) / step); k++) ticks.push(tidy(first + k * step, step));
  return { min: ticks[0], max: ticks[ticks.length - 1], step, ticks };
}

/**
 * Ticks and their labels for the components' `labelledAxis`, from every
 * value a chart draws, written by the app's own `format` (an
 * `Intl.NumberFormat`'s, so the locale and units are the app's).
 * @param {number[]} values
 * @param {(n: number) => string} format
 * @param {{ count?: number, zero?: boolean }} [options]
 * @returns {{ ticks: number[], tickLabels: string[] }}
 */
export function axisLabels(values, format, { count = 4, zero = false } = {}) {
  if (typeof format !== 'function') throw new TypeError('axisLabels: format must be a function');
  const finite = values.filter(isNumber);
  const lo = finite.length ? finite.reduce((a, b) => Math.min(a, b)) : 0;
  const hi = finite.length ? finite.reduce((a, b) => Math.max(a, b)) : 1;
  const { ticks } = niceTicks(zero ? Math.min(0, lo) : lo, zero ? Math.max(0, hi) : hi, count);
  return { ticks, tickLabels: ticks.map((t) => format(t)) };
}

/**
 * Each series' running totals at each x (a stack's tops), for a stacked
 * chart's own drawing or its readout. Missing values count as zero.
 * @param {number[][]} values
 * @returns {number[][]}
 */
export function stack(values) {
  const length = Math.max(0, ...values.map((v) => v.length));
  const running = new Array(length).fill(0);
  return values.map((v) => running.map((total, i) => {
    running[i] = total + (isNumber(v[i]) ? v[i] : 0);
    return running[i];
  }));
}

/**
 * Averages `values` into `buckets` equal buckets (an hour's readings into a
 * day's 24 bars): each bucket's mean, or 0 when it holds none.
 * @param {number[]} values
 * @param {number} buckets
 * @returns {number[]}
 */
export function bucketMeans(values, buckets) {
  const n = Math.max(1, Math.floor(buckets));
  const sums = new Array(n).fill(0);
  const counts = new Array(n).fill(0);
  values.forEach((v, i) => {
    if (!isNumber(v)) return;
    const b = Math.min(n - 1, Math.floor((i * n) / Math.max(values.length, 1)));
    sums[b] += v;
    counts[b] += 1;
  });
  return sums.map((s, b) => (counts[b] ? s / counts[b] : 0));
}
