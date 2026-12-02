const MIN_PERCENT = 15;
const MAX_PERCENT = 100;
const DEFAULT_PERCENT = 100;

const BASE_ALPHAS = {
  chrome: 0.42,
  surface: 0.55,
  surfaceStrong: 0.86,
} as const;

export function clampBackgroundOpacity(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_PERCENT;
  const rounded = Math.round(parsed);
  if (rounded < MIN_PERCENT) return MIN_PERCENT;
  if (rounded > MAX_PERCENT) return MAX_PERCENT;
  return rounded;
}

export function backgroundAlphas(percent: unknown): {
  chrome: number;
  surface: number;
  surfaceStrong: number;
} {
  const factor = clampBackgroundOpacity(percent) / 100;
  return {
    chrome: BASE_ALPHAS.chrome * factor,
    surface: BASE_ALPHAS.surface * factor,
    surfaceStrong: BASE_ALPHAS.surfaceStrong * factor,
  };
}
