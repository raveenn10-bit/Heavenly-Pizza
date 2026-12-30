import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/lib/order";

export default function Qty({ value, onChange, min = 1, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  const b = "grid h-11 w-11 place-items-center rounded-full transition hover:bg-charcoal/10 disabled:opacity-30";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-full border border-charcoal/20">
      <button type="button" className={b} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="One less"><Minus size={16} /></button>
      <span className="w-7 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={b} disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)} aria-label="One more"><Plus size={16} /></button>
    </div>
  );
}
