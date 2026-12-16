import Link from "next/link";
import { ArrowRight, Quote, Star } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  location: string;
  rating: number;
};

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I found a Physics tutor for my HSC preparation in two days. The tuition details were accurate — budget, days per week, everything matched what we agreed on.",
    name: "Nusrat Jahan",
    role: "HSC student",
    location: "Dhanmondi, Dhaka",
    rating: 5,
  },
  {
    quote:
      "Posting a batch used to mean endless Facebook groups. Here I publish once, get verified applicants, and accept or reject them straight from my dashboard.",
    name: "Tanvir Ahmed",
    role: "Physics tutor",
    location: "Mirpur, Dhaka",
    rating: 5,
  },
  {
    quote:
      "As a parent I wanted proof before paying anyone. The tutor profiles, ratings and approved listings made the choice simple, and classes started the same week.",
    name: "Farhana Rahman",
    role: "Parent of a Class 9 student",
    location: "Uttara, Dhaka",
    rating: 5,
  },
];

/** Three equal-height social-proof cards. */
export function Testimonials() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-14 sm:py-16 lg:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Testimonials"
          title={<span id="testimonials-heading">Loved by students and tutors</span>}
          description="A few words from the people matching and teaching on MentorLagbe right now."
        />

        <ul className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map(({ quote, name, role, location, rating }) => (
            <li key={name} className="h-full">
              <figure className="relative flex h-full flex-col gap-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <Quote
                  aria-hidden
                  className="absolute top-5 right-5 size-7 text-primary/10"
                />

                <div
                  className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400"
                  aria-label={`${rating} out of 5 stars`}
                >
                  {Array.from({ length: rating }).map((_, index) => (
                    <Star key={index} aria-hidden className="size-3.5 fill-current" />
                  ))}
                </div>

                <blockquote className="flex-1 text-sm leading-relaxed text-pretty text-muted-foreground">
                  “{quote}”
                </blockquote>

                <figcaption className="mt-auto flex items-center gap-3 border-t border-border/60 pt-4">
                  <span
                    aria-hidden
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                  >
                    {initialsOf(name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-heading text-sm font-semibold text-foreground">
                      {name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {role} · {location}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <div className="flex justify-center">
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-full px-5 text-sm"
            )}
          >
            Join MentorLagbe free
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
