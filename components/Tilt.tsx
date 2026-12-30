"use client";

import { ReactNode, useRef } from "react";

/** Leans an image towards the pointer. Only for pictures: buttons must stay still under the cursor. */
export default function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current!.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
  };
  return (
    <div className={`[perspective:1200px] ${className}`} onPointerMove={move} onPointerLeave={() => (ref.current!.style.transform = "")}>
      <div ref={ref} className="h-full transition-transform duration-500 ease-out will-change-transform">{children}</div>
    </div>
  );
}
