export function mean(values: number[]): number {
  if (values.length === 0) throw new Error("Cannot calculate a mean without values.");
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function sampleStandardDeviation(values: number[]): number {
  if (values.length < 2) return 0;
  const average = mean(values);
  const variance = values.reduce((sum, value) => sum + (value - average) ** 2, 0)
    / (values.length - 1);
  return Math.sqrt(Math.max(variance, 0));
}

/** R-7 interpolation, matching the common spreadsheet percentile convention. */
export function percentile(values: number[], probability: number): number {
  if (values.length === 0) throw new Error("Cannot calculate a percentile without values.");
  if (probability < 0 || probability > 1) throw new Error("Percentile must be between 0 and 1.");
  const sorted = values.map((value, index) => ({ value, index }))
    .sort((left, right) => left.value - right.value || left.index - right.index)
    .map(({ value }) => value);
  return percentileFromSorted(sorted, probability);
}

function percentileFromSorted(sorted: number[], probability: number): number {
  const position = (sorted.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

export function percentiles(values: number[], probabilities: number[]): number[] {
  if (values.length === 0) throw new Error("Cannot calculate a percentile without values.");
  if (probabilities.some((probability) => probability < 0 || probability > 1)) {
    throw new Error("Percentile must be between 0 and 1.");
  }
  const sorted = values.map((value, index) => ({ value, index }))
    .sort((left, right) => left.value - right.value || left.index - right.index)
    .map(({ value }) => value);
  return probabilities.map((probability) => percentileFromSorted(sorted, probability));
}

export function cholesky3(matrix: number[][]): number[][] {
  if (matrix.length !== 3 || matrix.some((row) => row.length !== 3)) {
    throw new Error("Atlas expects a 3 x 3 correlation matrix.");
  }
  const result = Array.from({ length: 3 }, () => [0, 0, 0]);
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let residual = matrix[i][j];
      for (let k = 0; k < j; k += 1) residual -= result[i][k] * result[j][k];
      if (i === j) {
        if (residual <= 0 || !Number.isFinite(residual)) {
          throw new Error("Correlation matrix must be positive definite.");
        }
        result[i][j] = Math.sqrt(residual);
      } else {
        result[i][j] = residual / result[j][j];
      }
    }
  }
  return result;
}

export function correlate3(draw: number[], factor: number[][]): [number, number, number] {
  if (draw.length !== 3) throw new Error("Atlas expects three independent draws.");
  return [0, 1, 2].map((row) =>
    factor[row].reduce((sum, coefficient, column) => sum + coefficient * draw[column], 0),
  ) as [number, number, number];
}
