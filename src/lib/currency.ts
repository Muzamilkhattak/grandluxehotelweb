export const PKR_TO_USD_RATE = 278;

export function pkrToUsd(pkr: number | undefined | null): number {
  const num =
    typeof pkr === "number"
      ? pkr
      : Number(String(pkr ?? 0).replace(/[^0-9.]/g, "")) || 0;
  if (num <= 0) return 0;
  return Math.round(num / PKR_TO_USD_RATE);
}

export function formatUsdFromPkr(pkr: number | undefined | null): string {
  const usd = pkrToUsd(pkr);
  return `$${usd.toLocaleString()}`;
}
