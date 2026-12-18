export function formatEtb(amountSantim: number): string {
  return `ETB ${(amountSantim / 100).toFixed(2)}`;
}
