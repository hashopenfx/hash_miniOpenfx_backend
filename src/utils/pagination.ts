export function clampInt(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

export function getPagination(pageRaw: unknown, limitRaw: unknown) {
  const page = clampInt(Number(pageRaw ?? 1), 1, 10_000);
  const limit = clampInt(Number(limitRaw ?? 20), 1, 100);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}
