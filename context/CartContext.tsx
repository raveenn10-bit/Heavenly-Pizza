"use client";

import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { OrderMode } from "@/data/site";
import { CartLine, MAX_QTY, isValidLine, totals } from "@/lib/order";

interface CartApi {
  lines: CartLine[];
  count: number;
  mode: OrderMode;
  setMode: (m: OrderMode) => void;
  sums: ReturnType<typeof totals>;
  add: (line: CartLine, label: string, replaceKey?: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  /** The menu item shown in the detail dialog, with the cart line being edited if any */
  detail: { slug: string; line?: CartLine } | null;
  setDetail: (d: { slug: string; line?: CartLine } | null) => void;
  studioEdit: CartLine | null;
  setStudioEdit: (l: CartLine | null) => void;
  toast: string;
}

const Ctx = createContext<CartApi | null>(null);
const KEY = "heavenly-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [mode, setMode] = useState<OrderMode>("Dine-In");
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [detail, setDetail] = useState<CartApi["detail"]>(null);
  const [studioEdit, setStudioEdit] = useState<CartLine | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setLines(saved.filter(isValidLine));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const add = useCallback((line: CartLine, label: string, replaceKey?: string) => {
    setLines((prev) => {
      const at = replaceKey ? prev.findIndex((l) => l.key === replaceKey) : -1;
      const rest = prev.filter((l) => l.key !== replaceKey);
      const same = rest.find((l) => l.key === line.key);
      if (same) return rest.map((l) => (l === same ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l));
      return at < 0 ? [...rest, line] : [...rest.slice(0, at), line, ...rest.slice(at)];
    });
    setToast(replaceKey ? `${label} updated` : `${label} added to your cart`);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty < 1 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))
    );
  }, []);

  const value = useMemo<CartApi>(
    () => ({
      lines, mode, setMode, add, setQty, cartOpen, setCartOpen, detail, setDetail, studioEdit, setStudioEdit, toast,
      clear: () => setLines([]),
      count: lines.reduce((s, l) => s + l.qty, 0),
      sums: totals(lines, mode),
    }),
    [lines, mode, add, setQty, cartOpen, detail, studioEdit, toast]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
