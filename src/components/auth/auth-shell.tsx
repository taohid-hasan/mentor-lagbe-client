import Link from "next/link";
import { ArrowLeft, CheckCircle2, MapPin, Star } from "lucide-react";

import { Logo } from "@/components/shared/logo";

const HIGHLIGHTS = [
  "Verified tutors, reviewed by your peers",
  "Apply to tuitions in a single click",
  "One dashboard for applications & payments",
];

/**
 * Full-page split shell shared by /sign-in and /sign-up.
 * Form on the left, brand illustration panel on the right (desktop only).
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[1fr_minmax(0,44%)] xl:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-4 py-6 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <Logo size="default" />

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          © MentorLagbe. All rights reserved.
        </p>
      </div>

      {/* Illustration side */}
      <aside className="relative hidden overflow-hidden bg-[#150f33] lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_15%_0%,rgba(124,92,255,0.45),transparent_60%),radial-gradient(90%_70%_at_100%_100%,rgba(255,178,86,0.28),transparent_55%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:linear-gradient(to_right,rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(80%_60%_at_50%_40%,black,transparent)]"
        />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/80 uppercase backdrop-blur-sm">
            <Star className="size-3 fill-amber-300 text-amber-300" />
            4.9 average tutor rating
          </span>

          <h2 className="mt-6 font-heading text-3xl leading-tight font-semibold text-balance text-white xl:text-4xl">
            Find the right tutor,{" "}
            <span className="text-amber-300">faster.</span>
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
            Post a tuition or browse verified tutors across Bangladesh — every
            application, bookmark and payment in one place.
          </p>

          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-white/85">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-amber-300" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Mock tuition card */}
        <div className="relative z-10 mt-10 rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-wide text-white/60 uppercase">
                Featured tuition
              </p>
              <p className="mt-1 font-heading text-base font-semibold text-white">
                Mathematics — Class 9 &amp; 10
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-white/60">
                <MapPin className="size-3.5" />
                Dhanmondi, Dhaka · 3 days/week
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-amber-300 px-3 py-1 text-xs font-semibold text-[#241a05]">
              ৳4,000/mo
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <div className="flex items-center gap-2">
              <span className="flex -space-x-2">
                {["AR", "SN", "TM"].map((initials) => (
                  <span
                    key={initials}
                    className="inline-flex size-6 items-center justify-center rounded-full border border-white/20 bg-white/15 text-[10px] font-semibold text-white"
                  >
                    {initials}
                  </span>
                ))}
              </span>
              <span className="text-[11px] text-white/60">
                12 tutors applied
              </span>
            </div>
            <span className="rounded-full border border-white/20 px-3 py-1 text-[11px] font-medium text-white/80">
              Apply now
            </span>
          </div>
        </div>

        <p className="relative z-10 mt-8 text-xs leading-relaxed text-white/50">
          “MentorLagbe made it easy to compare tutors and pick the right one for
          my daughter. Everything happened in one dashboard.”
          <span className="mt-2 block font-medium text-white/75">
            — Farhana R., Guardian · Uttara
          </span>
        </p>
      </aside>
    </div>
  );
}
