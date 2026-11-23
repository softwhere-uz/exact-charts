# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the package uses
[Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-11-23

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
  dense series has at most 12 touch bands on a phone (24 at 640 points and wider), each at least 24 points wide.
- Motion: plots fade in, bars grow into place and change height smoothly, and the `Bars` strip rises bar by bar. All
  of it stops under reduced motion.
- Loading (a placeholder with the platform's spinner) and empty (your own text) states, each in the chart's height.
- Accessibility: every touch band is a labelled button that marks its selected state. `Sparkline` and `Bars` are one
  labelled image each. Axis labels are capped at 14 points at the largest text sizes.
- Light and dark through platform colour roles, with a fixed six-colour palette order.
- Right to left: the value axis, legend, readout and `Bars` follow the writing direction. Plots are not mirrored.
- `exact-charts/data` for `app.ts`: `lttbIndices`, `lttb`, `downsampleSeries`, `niceTicks`, `niceNumber`,
  `axisLabels`, `stack`, `bucketMeans` and `pick`, with types and unit tests.
- An example app (`example/`) that shows every component, fed by its `app.ts`, with seven Contract tests.
