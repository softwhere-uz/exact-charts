// The example's data module: the charts' data, written the way an app would
// write it: dates and numbers formatted here with Intl (the app's locale and
// words), and a long series cut down with LTTB before it reaches a chart.
import type { Answer, Result, Sources } from './app.contract.d.ts';
import { axisLabels, downsampleSeries } from 'exact-charts/data';

export const grants = '';

// A fixed week (16-22 November 2026, UTC), so the example draws the same
// everywhere and its tests can read it.
const DAY = 86_400_000;
const MONDAY = Date.UTC(2026, 10, 16);
const weekday = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' });
const clock = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
const hour = new Intl.DateTimeFormat('en', { hour: 'numeric', timeZone: 'UTC' });
const power = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });

const weekEnergy = (): Result<'weekEnergy'> => ({
  labels: Array.from({ length: 7 }, (_, i) => weekday.format(new Date(MONDAY + i * DAY))),
  series: [
    { name: 'Solar', values: [12, 18, 9, 24, 21, 28, 15], tint: '' },
    { name: 'Wind', values: [6, 8, 14, 11, 17, 9, 12], tint: '' },
  ],
});

// A meter's readings every 30 s: a daily swell, a slower drift and a few
// spikes. Deterministic (the data module has no random): a sine mix.
const reading = (i: number) => {
  const day = Math.sin((i / 2880) * Math.PI * 2) * 3.2;
  const drift = Math.sin(i / 700) * 1.1 + Math.sin(i / 37) * 0.35;
  const spike = i % 977 === 0 ? 4.5 : 0;
  return Math.max(0, Math.round((6 + day + drift + spike) * 100) / 100);
};

const meterHistory = ([count, points]: [number, number]): Result<'meterHistory'> => {
  const values = Array.from({ length: count }, (_, i) => reading(i));
  const labels = values.map((_, i) => clock.format(new Date(MONDAY + i * 30_000)));
  const cut = downsampleSeries([{ name: 'Meter', values, tint: '' }], labels, points);
  const axis = axisLabels(cut.series[0].values, (n) => `${power.format(n)} kW`, { zero: true });
  return { series: cut.series, labels: cut.labels, raw: count, drawn: cut.labels.length, ticks: axis.ticks, tickLabels: axis.tickLabels };
};

const connectorMix = (): Result<'connectorMix'> => {
  const slices = [
    { label: 'Type 2', value: 46, tint: '' },
    { label: 'CCS2', value: 31, tint: '' },
    { label: 'GB/T', value: 14, tint: '' },
    { label: 'CHAdeMO', value: 5, tint: '' },
  ];
  return { slices, total: String(slices.reduce((sum, s) => sum + s.value, 0)) };
};

const stationTrends = (): Result<'stationTrends'> => [
  { id: 'c1', name: 'Chilonzor Hub', trend: [4, 6, 5, 8, 9, 12, 11, 14], now: '14 kW', rising: true },
  { id: 'y2', name: 'Yunusobod Mall', trend: [18, 16, 17, 13, 12, 9, 10, 7], now: '7 kW', rising: false },
  { id: 'm3', name: 'Mirzo Ulugbek Park', trend: [7, 9, 8, 9, 11, 10, 12, 13], now: '13 kW', rising: true },
];

const hourlyOccupancy = (): Result<'hourlyOccupancy'> => {
  const values = [0.05, 0.04, 0.03, 0.03, 0.05, 0.1, 0.22, 0.41, 0.55, 0.48, 0.42, 0.45, 0.52, 0.5, 0.47, 0.5, 0.61, 0.78, 0.86, 0.74, 0.55, 0.36, 0.2, 0.1];
  const peak = values.indexOf(Math.max(...values));
  return {
    values,
    labels: values.map((_, h) => (h % 6 === 0 ? hour.format(new Date(MONDAY + h * 3_600_000)) : '')),
    peak,
    summary: `Usually busiest around ${hour.format(new Date(MONDAY + peak * 3_600_000))}`,
  };
};

const sources: Sources = {
  weekEnergy: () => weekEnergy(),
  meterHistory: (args) => meterHistory(args as [number, number]),
  connectorMix: () => connectorMix(),
  stationTrends: () => stationTrends(),
  hourlyOccupancy: () => hourlyOccupancy(),
};
export const answer: Answer = (source, args, store, storage, native) =>
  sources[source](args, store, storage, native);
