import { env } from "../config/env.js";
import { DEFAULT_RATE_WIGGLE_PCT } from "../constants/fx.js";
import { SUPPORTED_CURRENCIES, type CurrencyCode } from "../constants/currencies.js";

type UsdRates = Record<CurrencyCode, number>;

function initialUsdRates(): UsdRates {
  return {
    USD: 1,
    EUR: 0.92,
    INR: 83,
    GBP: 0.78,
    JPY: 150
  };
}

function wiggle(x: number, pct: number): number {
  const r = (Math.random() * 2 - 1) * pct; // [-pct, +pct]
  return x * (1 + r);
}

class FxRatesService {
  private usdRates: UsdRates = initialUsdRates();
  private timer: NodeJS.Timeout | null = null;

  start() {
    if (this.timer) return;
    const intervalMs = env.RATE_UPDATE_INTERVAL_SECONDS * 1000;

    // immediate tick to ensure "live"
    this.tick();

    this.timer = setInterval(() => this.tick(), intervalMs);
    // eslint-disable-next-line no-console
    console.log(`updater running every ${env.RATE_UPDATE_INTERVAL_SECONDS}s`);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private tick() {
    // Update every currency vs USD, except USD itself.
    const next: UsdRates = { ...this.usdRates };

    for (const c of SUPPORTED_CURRENCIES) {
      if (c === "USD") continue;
      const prev = this.usdRates[c];
      // keep within reasonable bounds
      const w = wiggle(prev, DEFAULT_RATE_WIGGLE_PCT);
      next[c] = Math.max(0.000001, w);
    }

    next.USD = 1;
    this.usdRates = next;
  }

  getRate(from: CurrencyCode, to: CurrencyCode): number {
    if (from === to) return 1;

    const usdToFrom = this.usdRates[from];
    const usdToTo = this.usdRates[to];
    return usdToTo / usdToFrom;
  }
}

export const fxRatesService = new FxRatesService();