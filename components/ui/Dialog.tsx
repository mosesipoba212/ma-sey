"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Native <dialog> as a modal: focus trap, Esc to close and focus return come from the browser.
 * `variant` maps to the .drawer / .sheet / .modal styles in globals.css.
 */
export function Dialog({
  open,
  onClose,
  labelledBy,
  variant,
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  variant: "drawer" | "sheet" | "modal";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={`${variant} ${className}`}
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); /* backdrop click */ }}
    >
      {children}
    </dialog>
  );
}
