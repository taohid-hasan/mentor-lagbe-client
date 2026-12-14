import Link from "next/link";
import {
  ClipboardCheck,
  GraduationCap,
  Search,
  Send,
  UserPlus,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: UserPlus,
    title: "Create a free account",
    audience: "Students & tutors",
    description:
      "Pick Student to apply for tuitions or Tutor to publish your own classes. No card needed.",
  },
  {
    icon: Search,
    title: "Find or post a tuition",
    audience: "Students & tutors",
    description:
      "Students filter by subject, class and mode. Tutors post a tuition with banner, budget and schedule.",
  },
  {
    icon: Send,
    title: "Apply or review applicants",
    audience: "One click, both sides",
    description:
      "Students apply with a short message; tutors accept or reject every applicant from the dashboard.",
  },
  {
    icon: GraduationCap,
    title: "Start learning",
    audience: "Accepted students",
    description:
      "Once accepted, the student and tutor connect directly and classes begin — no middlemen.",
  },
] as const;

/**
 * Landing "How it works" band. Four numbered steps cover both sides of the
 * marketplace; the audience label makes it explicit who each step is for.
 */
export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="py-14 sm:py-16 lg:py-20">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="How it works"
          title={<span id="how-it-works-heading">How MentorLagbe works</span>}
          description="Four steps from signing up to your first class — the same flow whether you are hiring a tutor or taking on a batch."
        />

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, audience, description }, index) => (
            <li key={title} className="h-full">
              <div className="group relative flex h-full flex-col gap-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
                <span
                  aria-hidden
                  className="absolute top-5 right-5 font-heading text-2xl font-bold text-primary/15 tabular-nums"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>

                <div className="space-y-1.5">
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    {title}
                  </h3>
                  <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                    {audience}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/sign-up"
            className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-5 text-sm")}
          >
            <ClipboardCheck aria-hidden className="size-4" />
            Get started free
          </Link>
          <Link
            href="/tuitions"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-full px-5 text-sm"
            )}
          >
            Browse tuitions
          </Link>
        </div>
      </Container>
    </section>
  );
}
