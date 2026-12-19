export const fmtUsd = (n: number): string => {
  const abs = Math.abs(n);
  const digits = abs >= 100 ? 0 : 2;
  return (n < 0 ? "-" : "") + "$" + abs.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
};
export const fmtInt = (n: number): string => n.toLocaleString("en-US");
