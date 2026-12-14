"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { BadgeCheck, GraduationCap, Star, Users } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";

type Stat = {
  value: number;
  decimals?: number;
  suffix?: string;
  label: string;
  icon: typeof Users;
};

const STATS: Stat[] = [
  { value: 8000, suffix: "+", label: "Students learning", icon: GraduationCap },
  { value: 1200, suffix: "+", label: "Verified tutors", icon: BadgeCheck },
  { value: 12000, suffix: "+", label: "Tuitions matched", icon: Users },
  { value: 4.9, decimals: 1, suffix: "/5", label: "Average tutor rating", icon: Star },
];

function formatNumber(value: number, decimals = 0) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Counts up once when it first scrolls into view.
 * SSR renders the final number so the band is readable without JS; reduced
 * motion keeps it static.
 */
function Counter({ value, decimals = 0, suffix }: Omit<Stat, "label" | "icon">) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduceMotion) return;
    const element = ref.current;
    if (!element) return;

    let controls: ReturnType<typeof animate> | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();

        setDisplay(0);
        controls = animate(0, value, {
          duration: 1.4,
          ease: "easeOut",
          onUpdate: (latest) => setDisplay(latest),
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      controls?.stop();
    };
  }, [value, reduceMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {formatNumber(display, decimals)}
      {suffix}
    </span>
  );
}

/** Branded stats band with animated counters. */
export function PlatformStats() {
  return (
    <section
      id="stats"
      aria-labelledby="stats-heading"
      className="relative isolate overflow-hidden bg-primary py-14 text-primary-foreground sm:py-16"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_10%_0%,color-mix(in_oklab,var(--accent)_35%,transparent),transparent_60%),radial-gradient(60%_80%_at_95%_100%,color-mix(in_oklab,#ffffff_20%,transparent),transparent_55%)]"
      />

      <Container className="flex flex-col gap-10">
        <SectionHeading
          title={<span id="stats-heading">Trusted across Bangladesh</span>}
          description="Real numbers from students, tutors and parents using MentorLagbe every month."
          titleClassName="text-primary-foreground"
          descriptionClassName="text-primary-foreground/70"
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map(({ value, decimals, suffix, label, icon: Icon }) => (
            <div
              key={label}
              className="flex h-full flex-col items-center gap-2 rounded-2xl bg-primary-foreground/10 p-5 text-center ring-1 ring-primary-foreground/15 backdrop-blur-sm"
            >
              <Icon aria-hidden className="size-5 text-primary-foreground/80" />
              <p className="font-heading text-2xl font-bold sm:text-3xl">
                <Counter value={value} decimals={decimals} suffix={suffix} />
              </p>
              <p className="text-[11px] font-medium tracking-wide text-primary-foreground/75 uppercase">
                {label}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
