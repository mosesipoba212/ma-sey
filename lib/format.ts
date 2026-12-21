const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

/** null → "£—" (price not yet set by the designer). */
export function formatPrice(pence: number | null | undefined): string {
  if (pence == null) return "£—";
  return gbp.format(pence / 100);
}
