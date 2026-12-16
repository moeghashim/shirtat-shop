import { type ReactNode, useEffect, useState } from "react";

import { createPortal } from "react-dom";
export function PageActions({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("page-actions")), []);
  return slot ? createPortal(children, slot) : null;
}
