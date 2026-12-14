import type { ReactNode } from "react";

/** Auth screens (sign in / sign up) use their own full-height split shell. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-dvh flex-1 flex-col">{children}</div>;
}
