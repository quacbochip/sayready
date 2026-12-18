import type { BandPoint } from "./types";

/**
 * Interpolates a band score from a value using sorted point pairs.
 *
 * @param value - Input value to score.
 * @param points - Sorted pairs of input values and band scores.
 * @returns Interpolated band score.
 */
export function bandFromPoints(
  value: number,
  points: readonly BandPoint[],
): number {
  if (points.length === 0) return 5;
  if (value <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (value >= last[0]) return last[1];
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x1, y1] = points[index];
    const [x2, y2] = points[index + 1];
    if (value >= x1 && value <= x2) {
      const ratio = x2 === x1 ? 0 : (value - x1) / (x2 - x1);
      return y1 + (y2 - y1) * ratio;
    }
  }
  return last[1];
}

/**
 * Returns the arithmetic mean of the values, or 0 for an empty list.
 *
 * @param values - Numbers to average.
 * @returns Arithmetic mean.
 */
export function average(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

/**
 * Returns the sum of the values.
 *
 * @param values - Numbers to add.
 * @returns Total sum.
 */
export function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/**
 * Maps the percentage of vague words to a vocabulary penalty.
 *
 * @param percent - Vague words per 100 words.
 * @returns Band penalty.
 */
export function vaguePenaltyFor(percent: number): number {
  return percent > 7 ? 0.5 : percent > 4 ? 0.2 : 0;
}
