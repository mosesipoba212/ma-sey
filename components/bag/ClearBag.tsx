"use client";

import { useEffect } from "react";
import { useBag } from "@/lib/bag";

/** Empties the bag once an order is confirmed. */
export function ClearBag() {
  const clear = useBag((s) => s.clear);
  useEffect(() => {
    clear();
  }, [clear]);
  return null;
}
