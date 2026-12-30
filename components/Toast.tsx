"use client";

import { Check } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function Toast() {
  const { toast } = useCart();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(78px+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-8">
      {toast && <p key={toast} className="card-in flex items-center gap-2 rounded-full bg-charcoal px-5 py-3 text-[14px] font-semibold text-white shadow-lift"><Check size={17} className="text-gold" />{toast}</p>}
    </div>
  );
}
