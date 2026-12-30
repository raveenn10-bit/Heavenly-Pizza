import { ReactNode } from "react";

/** Remounts on every page change, which gives each page its fade in */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-in">{children}</div>;
}
