"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Search,
  ShieldCheck,
  Star,
  Wallet,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const POPULAR_SUBJECTS = ["Mathematics", "Physics", "English", "IELTS", "Programming"];

const TRUST_BADGES = [
  { icon: ShieldCheck, label: "Verified tutors only" },
  { icon: BadgeCheck, label: "Free student account" },
  { icon: Wallet, label: "Secure Stripe payments" },
];

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=1200&q=80";

const AVATARS = ["AR", "SN", "TM", "FK"];

export function HomeHero() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");

  const goToTuitions = (search?: string) => {
    const value = (search ?? query).trim();
    router.push(value ? `/tuitions?search=${encodeURIComponent(value)}` : "/tuitions");
  };

  const float = (delay: number) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, -10, 0] },
          transition: {
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut" as const,
            delay,
          },
        };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden"
    >
      {/* Soft brand background */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_15%_0%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_60%),radial-gradient(70%_60%_at_85%_10%,color-mix(in_oklab,var(--accent)_60%,transparent),transparent_65%)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-b from-transparent to-background"
      />

      <Container className="grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-20 xl:py-24">
        {/* Copy + search */}
        <motion.div
          initial={reduceMotion ? false : { y: 22 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-primary uppercase">
            <Star className="size-3.5 fill-current" />
            Trusted by 8,000+ students across Bangladesh
          </span>

          <h1
            id="hero-heading"
            className="mt-5 font-heading text-4xl leading-[1.08] font-bold tracking-tight text-balance text-foreground sm:text-5xl xl:text-[3.4rem]"
          >
            Find Your{" "}
            <span className="bg-linear-to-r from-primary via-primary to-primary/60 bg-clip-text text-transparent">
              Ideal Tutor
            </span>{" "}
            or Mentorship Batch Today
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            Compare verified tutors by subject, class and area — then apply to
            tuitions in one click. Post your own batch and manage every applicant
            from a single dashboard.
          </p>

          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              goToTuitions();
            }}
            className="mt-7 flex w-full max-w-xl flex-col gap-2.5 sm:flex-row"
          >
            <div className="relative flex-1">
              <label htmlFor="hero-search" className="sr-only">
                Search tuitions by subject, class or area
              </label>
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="hero-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try “Physics HSC” or “Dhanmondi”"
                className="h-12 w-full rounded-full border-border bg-background/90 pr-4 pl-11 text-sm shadow-sm backdrop-blur-sm"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="h-12 shrink-0 rounded-full px-6 text-sm"
            >
              Search tuitions
              <ArrowRight className="size-4" />
            </Button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted-foreground">Popular:</span>
            {POPULAR_SUBJECTS.map((subject) => (
              <Link
                key={subject}
                href={`/tuitions?search=${encodeURIComponent(subject)}`}
                className="rounded-full border border-border/80 bg-background/70 px-3 py-1 font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {subject}
              </Link>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="lg"
              nativeButton={false}
              className="h-11 rounded-full px-5 text-sm"
              render={<Link href="/tuitions" />}
            >
              Browse all tuitions
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="lg"
              nativeButton={false}
              className="h-11 rounded-full px-5 text-sm"
              render={<Link href="/sign-up" />}
            >
              Create a free account
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-muted-foreground">
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <Icon className="size-4 text-primary" />
                {label}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Image + floating cards */}
        <motion.div
          initial={reduceMotion ? false : { scale: 0.96, y: 18 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          <div
            aria-hidden
            className="absolute -inset-3 -z-10 rounded-[2.25rem] bg-linear-to-br from-primary/25 via-accent/40 to-transparent blur-2xl"
          />

          <div className="relative aspect-square overflow-hidden rounded-[1.75rem] border border-border/70 bg-muted shadow-2xl ring-1 ring-foreground/5 sm:aspect-4/5">
            <Image
              src={HERO_IMAGE}
              alt="A tutor guiding a student through a one-to-one lesson"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 520px"
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-[#150f33]/45 via-transparent to-transparent"
            />
          </div>

          {/* Rating card */}
          <motion.div
            {...float(0.4)}
            className="absolute top-4 -left-2 rounded-2xl border border-border/70 bg-card/95 p-3.5 shadow-lg backdrop-blur-sm sm:-left-5"
          >
            <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="size-3.5 fill-current" />
              ))}
            </div>
            <p className="mt-1 text-sm font-semibold text-foreground">
              4.9/5 average rating
            </p>
            <p className="text-[11px] text-muted-foreground">
              from 1,200+ verified reviews
            </p>
          </motion.div>

          {/* Tutors online card */}
          <motion.div
            {...float(1.6)}
            className="absolute -right-2 bottom-5 hidden rounded-2xl border border-border/70 bg-card/95 p-3.5 shadow-lg backdrop-blur-sm sm:block sm:-right-5"
          >
            <div className="flex items-center gap-2">
              <span className="flex -space-x-2">
                {AVATARS.map((initials) => (
                  <span
                    key={initials}
                    className="inline-flex size-7 items-center justify-center rounded-full border-2 border-card bg-primary/15 text-[10px] font-semibold text-primary"
                  >
                    {initials}
                  </span>
                ))}
              </span>
              <span className="text-xs font-semibold text-foreground">
                500+ tutors
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              available to teach this week
            </p>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
