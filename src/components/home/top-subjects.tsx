import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  Calculator,
  Code,
  Dna,
  FlaskConical,
  Languages,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Subject = {
  /** Value sent to `/tuitions?subject=` — matches the server's distinct subjects. */
  name: string;
  blurb: string;
  icon: LucideIcon;
  tint: string;
};

const SUBJECTS: Subject[] = [
  {
    name: "Mathematics",
    blurb: "Class 6 – HSC & admission",
    icon: Calculator,
    tint: "bg-primary/10 text-primary",
  },
  {
    name: "Physics",
    blurb: "HSC, A-level & admission",
    icon: Atom,
    tint: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    name: "Chemistry",
    blurb: "HSC & university prep",
    icon: FlaskConical,
    tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    name: "Biology",
    blurb: "HSC & medical admission",
    icon: Dna,
    tint: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    name: "English",
    blurb: "School, HSC & spoken",
    icon: BookOpen,
    tint: "bg-amber-500/10 text-amber-600 dark:text-amber-500",
  },
  {
    name: "IELTS",
    blurb: "Band 7+ preparation",
    icon: Languages,
    tint: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    name: "Programming",
    blurb: "Web, Python & contests",
    icon: Code,
    tint: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  },
  {
    name: "Bangla",
    blurb: "School & HSC syllabus",
    icon: BookOpen,
    tint: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
];

/** Subject shortcuts that deep-link into the browse page's `subject` filter. */
export function TopSubjects() {
  return (
    <section
      id="top-subjects"
      aria-labelledby="top-subjects-heading"
      className="border-y border-border/60 bg-muted/25 py-14 sm:py-16 lg:py-20"
    >
      <Container className="flex flex-col gap-8">
        <SectionHeading
          align="left"
          eyebrow="Popular right now"
          title={<span id="top-subjects-heading">Top subjects students ask for</span>}
          description="Jump straight into the subject you need — every card opens the tuition list pre-filtered."
          action={
            <Link
              href="/tuitions"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}
            >
              All subjects
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          }
        />

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUBJECTS.map(({ name, blurb, icon: Icon, tint }) => (
            <li key={name} className="h-full">
              <Link
                href={`/tuitions?subject=${encodeURIComponent(name)}`}
                className="group flex h-full items-center gap-3 rounded-xl border border-border/70 bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-lg",
                    tint
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate font-heading text-sm font-semibold text-foreground">
                    {name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {blurb}
                  </span>
                </span>

                <ArrowUpRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
