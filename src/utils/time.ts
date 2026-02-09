export function now(): Date {
  return new Date();
}

export function addSeconds(d: Date, seconds: number): Date {
  return new Date(d.getTime() + seconds * 1000);
}

export function isExpired(expiresAt: Date, at: Date = now()): boolean {
  return expiresAt.getTime() <= at.getTime();
}
