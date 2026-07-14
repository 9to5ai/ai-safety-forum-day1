/** Mulberry32: compact, deterministic 32-bit PRNG used for reproducible demos. */
export function createSeededRandom(seed: number): () => number {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffff_ffff) {
    throw new Error("Seed must be an unsigned 32-bit integer.");
  }
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** Generate independent standard-normal rows with a deterministic Box-Muller transform. */
export function createStandardNormalDraws(
  rows: number,
  dimensions: number,
  seed: number,
): number[][] {
  if (!Number.isInteger(rows) || rows < 1 || !Number.isInteger(dimensions) || dimensions < 1) {
    throw new Error("Draw dimensions must be positive integers.");
  }
  const random = createSeededRandom(seed);
  const draws: number[][] = [];
  let spare: number | undefined;
  const normal = () => {
    if (spare !== undefined) {
      const value = spare;
      spare = undefined;
      return value;
    }
    const u1 = Math.max(random(), Number.EPSILON);
    const u2 = random();
    const radius = Math.sqrt(-2 * Math.log(u1));
    const angle = 2 * Math.PI * u2;
    spare = radius * Math.sin(angle);
    return radius * Math.cos(angle);
  };
  for (let row = 0; row < rows; row += 1) {
    draws.push(Array.from({ length: dimensions }, normal));
  }
  return draws;
}

/** Small stable digest for audit comparison; not intended as a security hash. */
export function digestDraws(draws: number[][]): string {
  let hash = 0x811c9dc5;
  for (const row of draws) {
    for (const value of row) {
      const quantized = Math.round(value * 1_000_000);
      hash ^= quantized;
      hash = Math.imul(hash, 0x01000193);
    }
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}
