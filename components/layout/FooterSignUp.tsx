"use client";

import { usePathname } from "next/navigation";
import { SignUpForm } from "@/components/ui/SignUpForm";

/** The footer sign-up, hidden on the home page where the full "Be the first" section already sits. */
export function FooterSignUp() {
  const pathname = usePathname();
  if (pathname === "/") return <p className="caps text-mute">MA SEY · London</p>;
  return (
    <>
      <p className="caps mb-4 text-mute">Be the first</p>
      <SignUpForm compact />
    </>
  );
}
