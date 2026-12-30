"use client";

import { ReactNode, useEffect, useRef } from "react";

/** Native dialog: the browser traps focus, closes on Escape and returns focus afterwards. */
export default function Dialog({ open, onClose, label, className, children }: {
  open: boolean; onClose: () => void; label: string; className: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} className={`panel ${className}`}>
      {children}
    </dialog>
  );
}
