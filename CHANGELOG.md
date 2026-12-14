# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the package uses
[Semantic Versioning](https://semver.org/).

## [0.1.1] - 2026-12-15

### Changed

- `PieChart` counts where each slice starts once per change of its data, not in every slice's row (each row walked
  the whole list: `lower-row-own-list`). Drawing is unchanged.
- Example: rebuilt on Exact `main` at `5b829f7cb`; its 10 web tests pass. Exact still warns
  `lower-row-own-list` at `BarChart`'s `derive n` (a derive read inside the bars' rows, counted once per change).

## [0.1.0] - 2026-12-06

The first npm release.

### Verified

On Exact `f7788c9e6` (2026-12-04), with no change to the package:

- iOS: run on an iPhone 12 (iOS 27.2.1), a development build made on Linux: the line chart's readout,
  bars, the donut picked from its legend, sparklines, the bar strip and the table, scrolled by touch.
- Android: run on an API 35 emulator (x86_64) by hand: a picked day, light and dark, the donut.
- Web: `bun exact.mjs verify`, 10 of 10 tests, `contract verify` 0 findings. The look check's 29 findings are
  bar bands scrolled under the example's header at a test's end.
- Linux: 10 of 10 tests headless.
- macOS and Windows: not built, not run. `bun test`: 16 pass.
- README: screenshots from iPhone, Android, the web and Linux, and `bun add exact-charts`.

### Fixed

- An axis written with no decimals (or one, two or three) steps by a whole number of its last digit. A chart up
  to 10 with `valueAxis("decimal", 0, …)` showed ticks 0, 3, 5, 8, 10 for 0, 2.5, 5, 7.5 and 10. A percent axis
  steps by whole percents.
- A chart whose values are all zero runs from 0 to 1. Bars of all zeros drew an axis from -1 to 1.
- `niceTicks` in `exact-charts/data` widens an all-zero range to 0 to 1 as well, as the components do.

### Changed

- The example is built and tested against Exact `main` at `e2a98fb3`, and builds for iOS too. Each value axis
  label has the test id `<id>-tick-<k>`, counted from the bottom.

### Known issues

- On the Android 15 emulator with Exact `e2a98fb3`, a long, fast swipe (about 1,300 pixels in 0.7 s, starting low on
  the screen) did not scroll the example's page, whether it began on a chart or on plain text. Shorter swipes, on a
  chart or off it, scrolled. A like swipe (from 1,900 to 500 pixels in 0.6 s) scrolled it with Exact `82be4bdc`. The package has no scrolling code of its
  own, so this looks like a host change, but it was not narrowed down further.

## Before the first npm release (2026-11-24)

### Added

- `LineChart` and `AreaChart`: one or more series over shared x labels. They have nice value ticks with gridlines
  and a stronger zero line, x labels thinned to fit the screen, a legend for two or more series, and a readout
  above the plot with the selected point's values (or the last point's).
- `BarChart`: grouped or `stacked` bars from zero, one band per x label. A selected band keeps its colour and the
  other bands fade.
- `PieChart`: a pie or a `donut`, drawn clockwise from the top. Its legend rows (label, value, share) are buttons, and
  the donut's centre shows the selected slice.
- `Sparkline`: a line, optionally filled, scaled to its own range.
- `Bars`: a small strip of bars with one bar highlighted, for a fact such as a station's usual occupancy by hour.
- `ChartTable`: the same data as a `table` with row and column headers.
- `ChartSeries`, `ChartSlice` and `ChartAxis` records, with the constructors `series`, `valueAxis`,
  `rangedAxis` and `labelledAxis`, plus `chartValue`, `niceTicks`, `chartTint` and `chartPalette`.
- Selection on tap. Each chart sends the index to its `pick` action, or `-1` when the same point is tapped again. A
  dense series has at most 12 touch bands on a phone (24 at 640 points and wider).
- Motion: plots fade in, bars change height smoothly, and the `Bars` strip rises bar by bar. All
  of it stops under reduced motion.
- Loading (a placeholder with the platform's spinner) and empty (your own text) states, each in the chart's height.
- Accessibility: every touch band is a labelled button that says whether it is pressed. `Sparkline` and `Bars` are one
  labelled image each. Axis labels are capped at 14 points at the largest text sizes.
- Light and dark through platform colour roles, with a fixed six-colour palette order.
- Right to left: the value axis, legend, readout and `Bars` follow the writing direction. Plots are not mirrored.
- `exact-charts/data` for `app.ts`: `lttbIndices`, `lttb`, `downsampleSeries`, `niceTicks`, `niceNumber`,
  `axisLabels`, `stack`, `bucketMeans` and `pick`, with types and unit tests.
- An example app (`example/`) that shows every component, fed by its `app.ts`, with eight Contract tests.
