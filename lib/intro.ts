/** Runs cb once the brand intro has begun to lift, or straight away when it is already gone. Returns a cleanup. */
export const OPEN = "brand:open";
export function onOpen(cb: () => void) {
  if (document.documentElement.hasAttribute("data-open") || !document.getElementById("brand-intro")) { cb(); return () => {}; }
  addEventListener(OPEN, cb, { once: true });
  return () => removeEventListener(OPEN, cb);
}
