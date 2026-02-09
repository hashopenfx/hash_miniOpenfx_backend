import Decimal from "decimal.js";

export function dec(value: string | number | Decimal): Decimal {
  return new Decimal(value);
}

export function toDecimalString(value: string | number | Decimal): string {
  return dec(value).toFixed(); 
}

export function mul(a: string | number, b: string | number): string {
  return dec(a).mul(dec(b)).toFixed();
}

export function add(a: string | number, b: string | number): string {
  return dec(a).add(dec(b)).toFixed();
}

export function sub(a: string | number, b: string | number): string {
  return dec(a).sub(dec(b)).toFixed();
}

export function gte(a: string | number, b: string | number): boolean {
  return dec(a).gte(dec(b));
}
