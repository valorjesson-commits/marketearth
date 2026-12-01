// Convert decimal coin input to integer hundredths without floating-point rounding.
export function parseAmount(raw: string): bigint | null {
  const match = /^(?:(\d+)(?:\.(\d{0,2}))?|\.(\d{1,2}))$/.exec(raw.trim());
  if (!match) return null;
  const whole = match[1] ?? "0";
  const fraction = match[2] ?? match[3] ?? "";
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}
