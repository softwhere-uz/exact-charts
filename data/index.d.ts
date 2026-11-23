// Types for exact-charts/data. See index.js for each function's contract.

export interface ChartSeries {
  name: string;
  values: number[];
  tint: string;
}

export declare function lttbIndices(values: number[], threshold: number, xs?: number[]): number[];
export declare function pick<T>(xs: T[], indices: number[]): T[];
export declare function lttb(values: number[], threshold: number, xs?: number[]): { indices: number[]; values: number[] };
export declare function downsampleSeries<S extends ChartSeries>(series: S[], labels: string[], threshold: number): { series: S[]; labels: string[]; indices: number[] };
export declare function niceNumber(n: number, round: boolean): number;
export declare function niceTicks(min: number, max: number, count?: number): { min: number; max: number; step: number; ticks: number[] };
export declare function axisLabels(values: number[], format: (n: number) => string, options?: { count?: number; zero?: boolean }): { ticks: number[]; tickLabels: string[] };
export declare function stack(values: number[][]): number[][];
export declare function bucketMeans(values: number[], buckets: number): number[];
