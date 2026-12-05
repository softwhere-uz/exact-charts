# exact-charts

Charts for [Expo Exact](https://github.com/expo/exact), written in Contract alone: SVG, layout and `fn`s, with no native code. Every Exact host draws them the same way.

[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

The package has:

- **Components:** `LineChart`, `AreaChart`, `BarChart` (grouped or stacked), `PieChart` (pie or donut), `Sparkline`, `Bars` (a small strip of bars, such as a station's usual occupancy by hour) and `ChartTable` (the same data as a table).
- **Data helpers** for `app.ts`, in `exact-charts/data`: LTTB downsampling, nice ticks with the app's own labels, stacking and bucket means.

## Features

- **Axes.** The value axis has nice ticks (steps of 1, 2, 2.5 or 5 times a power of ten) and gridlines. A step is always a whole number of the axis' last digit, so an axis written with no decimals never steps by 2.5 (it takes 2 or 5) and every label is its gridline's own value. A `compact` axis is not held to this, since its digits depend on the number. A chart whose values are all zero runs from 0 to 1. The zero line is stronger than the others. You can pin either end of the axis, or pass your own ticks and labels.
- **Selection.** Tapping the plot selects a point (line and area), a band (bars) or a slice (from the pie's legend). A readout above the plot shows the selected point's values, or the last point's when nothing is selected. Your `pick` action receives the index. Tapping the same point again clears the selection and sends `-1`.
- **Motion.** Plots fade in, bars change height smoothly when the data or stacking changes, and the strip in `Bars` rises bar by bar. A line, area or pie redraws at once when its data changes. All motion stops when the person asks for reduced motion (`prefersReducedMotion`), so the final frame shows at once.
- **Formatting.** Numbers go through the platform's `formatNumber` in the person's locale: `decimal` (0 to 3 digits), `compact` or `percent`, with a unit you supply. Dates and every other word come from your app.
- **Empty and loading states.** While `loading` is set, a chart shows a placeholder of its own height with the platform's spinner, named by your `label`. With no data it shows your `emptyText`.
- **Large series.** `lttb` and `downsampleSeries` in `exact-charts/data` cut thousands of points to about the number a plot can show, keeping peaks and dips. A dense series also gets at most 12 touch bands on a phone (24 when the screen is 640 points or wider), so on a phone 390 points wide a band is about 24 points wide (a band at an end of a short series is half as wide as its neighbours). A `BarChart` has one band for each x label: keep its labels few enough to tap.
- **Accessibility.** Each touch band is a button labelled with its point ("Thu, Solar 24 kWh, Wind 11 kWh") and says whether it is pressed. A pie's legend rows are its buttons. `Sparkline` and `Bars` are single images named by your `label`. `ChartTable` is a real `table` with row and column headers. Axis labels are capped at 14 points even at the largest text sizes, as a calendar caps its day cells, so they stay on their gridlines. Everything else grows with the person's text size.
- **Light and dark.** Colours are platform roles (`-exact-system-blue`, `-exact-label`, `-exact-secondary-label` and so on), so they follow the scheme. Text uses text roles and never a series' colour.
- **Right to left.** The value axis, legend, readout and `Bars` follow the writing direction. A line, area or bar plot is not mirrored: time runs left to right, as in Apple's and Android's own charts. Its x labels and touch bands are placed to match the plot.

## Platform support

What was run for 0.1.0, with the example on Exact `f7788c9e6` (`expo/exact` main, 2026-12-04):

| Platform | Status |
| --- | --- |
| iOS | **Run on an iPhone 12 (iOS 27.2.1)**, a development build made on Linux, driven through XCUITest: the line chart, a day tapped (readout and crosshair), the bars (a band tapped), the donut with a slice picked from the legend (its count and name in the centre), sparklines, the small bar strip and the table, all scrolled through by touch. |
| Android | **Run on an API 35 emulator (x86_64)**, driven by hand through adb: a day tapped on the line chart, light and dark, scrolled through by touch, a slice picked on the donut. Exact's own `test android` was not run: from WSL it could not drive this emulator, which runs on the Windows side. |
| Web | `bun exact.mjs verify`: the 10 Contract tests pass, the accessibility tree, the largest text size and `contract verify` (0 findings) are clean. Its look check reports 29 findings, all for bar bands scrolled under the example's own collapsed header (or cut by the window's bottom edge) at the end of two tests; none is in a chart as drawn on screen. |
| Linux | The host builds and the 10 tests pass headless; a picked day was looked at in a screenshot. |
| macOS, Windows | Not built, not run. Nothing is specific to them. |

Because the package contains no native code, the hosts that were not run use the same Contract (SVG and layout) as those that were. That is an expectation, not a test.

| iPhone: a picked day | iPhone: the donut | Android (dark): a picked day | Android: the donut |
| --- | --- | --- | --- |
| <img src=\"docs/screenshots/ios-line.png\" width=\"200\"> | <img src=\"docs/screenshots/ios-donut.png\" width=\"200\"> | <img src=\"docs/screenshots/android-line-dark.png\" width=\"200\"> | <img src=\"docs/screenshots/android-donut.png\" width=\"200\"> |

| Web | Linux (headless) |
| --- | --- |
| <img src=\"docs/screenshots/web.png\" width=\"200\"> | <img src=\"docs/screenshots/linux-line.png\" width=\"200\"> |

## Compatibility

| exact-charts | Exact |
| --- | --- |
| 0.1.x | `expo/exact` main at `f7788c9e6` (December 2026). Written on `82be4bdc`; the moves to `e2a98fb3` and `f7788c9e6` needed no change to the package. |

Exact has no releases or tags, so the package names the commit it was tested on.

## Installation

```sh
bun add exact-charts
```

Then use the components in your `app.contract`, and the helpers in `app.ts`:

```contract
use LineChart, BarChart, Bars, ChartSeries, valueAxis, series from "exact-charts"
```

```ts
import { downsampleSeries, axisLabels } from 'exact-charts/data';
```

## Quick start

```contract
use LineChart, ChartSeries, valueAxis, series from "exact-charts"

shape Week
  series: ChartSeries[]
  labels: string[]

component App
  resource week = weekEnergy() as shape Week
  state day = -1
  action pickDay(i: number)
    day = i
  view
    column padding=16 gap=8
      LineChart(id="energy", series=week.series, xLabels=week.labels, axis=valueAxis("decimal", 0, " kWh"), label="Energy this week", emptyText="No readings this week.", loading=(not current(week)), height=180, pick=pickDay)
```

```ts
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' });
const weekEnergy = (): Result<'weekEnergy'> => ({
  labels: days.map((ms) => weekday.format(new Date(ms))),
  series: [{ name: 'Solar', values: solar, tint: '' }, { name: 'Wind', values: wind, tint: '' }],
});
```

A small bar strip, for example a station's usual occupancy by hour, with the current hour highlighted:

```contract
Bars(id="occupancy", values=station.hourly, labels=station.hourLabels, highlight=station.nowHour, tint="-exact-system-blue", max=1, label="Usually busiest around 6 PM", height=64)
```

Contract props have no defaults, so every component takes all of its props. Pass `[]`, `""`, `false` or `-1` where you don't need one.

## Records

Series names must be unique within a chart, and so must slice labels.

| Shape | Fields |
| --- | --- |
| `ChartSeries` | `name: string`: the series' name, used in the legend, the readout and labels. `values: number[]`: one value per x label, in x order. `tint: string`: a colour role or token, or `""` for the palette colour at the series' position. |
| `ChartSlice` | `label: string`, `value: number` (only values above zero are drawn), `tint: string` (as for a series). |
| `ChartAxis` | `format`: `"decimal"`, `"compact"` or `"percent"`. `digits`: fraction digits for `decimal`, 0 to 3. `unit`: text after each number (`" kW"`). `min`, `max`: `option<number>`, a pinned end. `ticks`: two or more evenly spaced values, used instead of computed ticks. `tickLabels`: your text for those ticks (the same length as `ticks`, or empty). |

### Constructors and functions

| Function | Returns |
| --- | --- |
| `series(name, values)` | A `ChartSeries` with the palette's colour. |
| `valueAxis(format, digits, unit)` | An axis with nice ticks from the data. |
| `rangedAxis(format, digits, unit, lo, hi)` | An axis pinned from `lo` to `hi`, divided evenly into four. |
| `labelledAxis(format, digits, unit, ticks, tickLabels)` | Your own ticks and labels, for example from `axisLabels` in `app.ts`. The readout still uses `format`. |
| `chartValue(n, axis)` | `n` written the axis' way. |
| `niceTicks(lo, hi, count)` | Nice ticks over `[lo, hi]` in about `count` intervals. |
| `chartTint(i)`, `chartPalette()` | The palette's colour at position `i`, and the whole palette. |

## Components

Each chart takes an `id`. The chart's root has that `testId`, and its parts are `<id>-plot`, `<id>-point-<b>` (line and area touch bands), `<id>-band-<i>` (bar bands), `<id>-slice-<j>` (pie legend rows), `<id>-center` (the donut's centre value), `<id>-tick-<k>` (a line, area or bar chart's value axis labels, from the bottom), `<id>-loading` and `<id>-empty`.

### `LineChart` and `AreaChart`

| Prop | Type | Meaning |
| --- | --- | --- |
| `id` | `string` | The test id prefix. |
| `series` | `ChartSeries[]` | One line each. Two or more series get a legend. |
| `xLabels` | `string[]` | One label per point, written by your app. They are thinned to fit the screen, and the first and last are kept inside the plot. |
| `axis` | `ChartAxis` | The value axis. An area chart's axis always includes zero. |
| `label` | `string` | The plot's accessible name, also used for the loading spinner. |
| `emptyText` | `string` | Shown when no series has a value. |
| `loading` | `bool` | Shows the loading placeholder instead of the chart. |
| `height` | `number` | The plot's height in points (the readout, axis labels and legend add to it). |
| `pick` | `action` | Called with the selected point's index, or `-1` when the selection is cleared. |

### `BarChart`

The same props as `LineChart`, plus `stacked: bool`. Bars always start from zero. Stacked bars expect values of zero or more. Each x label has a band. Grouped bars share 72% of the band, and a stack takes 56% of it, with a hairline gap between its segments. `pick` receives the band's index.

### `PieChart`

| Prop | Type | Meaning |
| --- | --- | --- |
| `id` | `string` | The test id prefix. |
| `slices` | `ChartSlice[]` | Drawn clockwise from the top, in order. |
| `axis` | `ChartAxis` | How the legend and the centre write values. |
| `donut` | `bool` | A ring rather than a pie. |
| `centerTitle`, `centerValue` | `string` | The donut's centre when nothing is selected, such as `"ports"` and `"96"`. A selected slice shows its own label and value there. |
| `label`, `emptyText`, `loading` | as above | |
| `size` | `number` | The chart's width and height in points. The legend sits beside it, or below it when space is short. |
| `pick` | `action` | Called with the slice's index, or `-1`. |

Each legend row shows a slice's swatch, label, value and share (formatted by the platform as a percentage). The rows are buttons.

### `Sparkline`

`values: number[]`, `tint: string`, `filled: bool`, `label: string`, `height: number`. The line is scaled to the values' own range and fills the width it is given. It is one image, named by `label`. Say what it shows, for example "Rising, 4 to 14 kW this week".

### `Bars`

`id`, `values: number[]`, `labels: string[]` (use `""` for no label), `highlight: number` (the index drawn in full `tint`, or `-1` to draw every bar in full), `tint: string`, `max: number` (the top of the scale, or `0` to use the largest value), `label: string`, `height: number`. It is one image, named by `label`. At most eight labels show: one at the start of every `ceil(n / 8)` bars. Unlike the plots, the strip follows the writing direction.

### `ChartTable`

`id`, `series`, `xLabels`, `axis`, `caption: string`, `xTitle: string` (the heading of the x labels' column). It renders a `table` with a row for each x label and a column for each series. Offer it next to a chart so that every value can be read exactly.

### `ChartLegend`, `ChartEmpty`, `ChartLoading`

These are the charts' own parts, exported for an app that builds its own chart.

## `exact-charts/data`

These are pure functions with no imports and no globals, so Exact's data runtime accepts them on every platform. Types are in `data/index.d.ts`.

| Function | What it does |
| --- | --- |
| `lttbIndices(values, threshold, xs?)` | Largest-Triangle-Three-Buckets: the indices of at most `threshold` points that keep the series' shape. It always keeps the first and last points and skips values that are not finite. |
| `lttb(values, threshold, xs?)` | `{ indices, values }`. |
| `downsampleSeries(series, labels, threshold)` | Downsamples series that share x labels to the union of each series' LTTB points, so they stay aligned. An x where any series has a value that is not finite is left out. Returns `{ series, labels, indices }`. |
| `niceTicks(min, max, count = 4)` | `{ min, max, step, ticks }`, using the same rule as the Contract `niceTicks`. It knows nothing of an axis' digits, so it can step by 2.5 where a chart's own axis written with no decimals would step by 2 or 5. |
| `axisLabels(values, format, { count, zero })` | `{ ticks, tickLabels }` for `labelledAxis`, with each label written by your `format` (an `Intl.NumberFormat`, for example). |
| `stack(values)` | Each series' running totals at each x. |
| `bucketMeans(values, buckets)` | The mean of each of `buckets` equal buckets, such as a day of readings turned into 24 hourly bars. |
| `pick(xs, indices)`, `niceNumber(n, round)` | Small helpers. |

A series of 5,000 readings, cut to 120 points before it reaches a chart:

```ts
const cut = downsampleSeries([{ name: 'Meter', values, tint: '' }], labels, 120);
const axis = axisLabels(cut.series[0].values, (n) => `${kw.format(n)} kW`, { zero: true });
return { series: cut.series, labels: cut.labels, ticks: axis.ticks, tickLabels: axis.tickLabels };
```

## Design notes

- **Palette.** In order: blue, orange, purple, green, pink and indigo, all platform roles. On iOS's light values this order passes the dataviz validator's lightness, chroma and normal-vision checks. Two pairs fall in its 6 to 8 colour-vision-deficiency band, which is allowed only with a second cue, so identity never depends on colour alone: the legend, the readout's names and each touch band's label carry it. Positions past the sixth repeat the colours, so give more than six series or slices their own `tint`, or fold the rest into one. Colour follows the series' position, so keep a series in the same position when the set changes, or give it a fixed `tint`.
- **Plot geometry.** Each plot is a 1000 by 1000 SVG view box stretched to its box (`preserveAspectRatio="none"`), with `vector-effect="non-scaling-stroke"` so lines stay 2 points wide at any size. Dots and labels are laid-out boxes, not SVG, so they keep their shape.
- **Contract limits.** Contract has no `pow`, `log` or `abs`, so a nice step is the first entry of a fixed table (from 0.000001 to 10^15) that fits. `formatNumber` takes its style and digits as literals, so each combination is a separate call, and currency is not offered: write currency labels in `app.ts`.
- **Even spacing.** Points are evenly spaced along x, after downsampling too: LTTB keeps one point from each equal bucket, so a single series shifts by less than a bucket. With several downsampled series the spacing is only approximate.
- **No mirroring.** The plot does not mirror right to left (see Features).

## Example

`example/` is an Exact app that shows every component, fed by its `app.ts`. To run it:

```sh
cd example
bun tools/pack-package.mjs   # packs the package into vendor/ and installs it
bun exact.mjs web            # or: verify, linux, android
```

Its tests are in `example/app.test.contract`. The data helpers' unit tests run with `bun test` at the root.

## License

MIT © softwhere.uz
