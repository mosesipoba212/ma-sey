import { formatPrice } from "@/lib/format";

export function Price({ pence, className = "" }: { pence: number | null; className?: string }) {
  if (pence == null) {
    return (
      <span className={`tnum whitespace-nowrap text-mute ${className}`} title="Price to be confirmed">
        £—<span className="sr-only"> (price to be confirmed)</span>
      </span>
    );
  }
  return <span className={`tnum ${className}`}>{formatPrice(pence)}</span>;
}
