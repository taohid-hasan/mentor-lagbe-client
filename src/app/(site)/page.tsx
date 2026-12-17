import type { Metadata } from "next";
import { Suspense } from "react";

import {
  FeaturedTuitions,
  FeaturedTuitionsFallback,
} from "@/components/home/featured-tuitions";
import { HomeHero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { PlatformStats } from "@/components/home/platform-stats";
import { PricingSection } from "@/components/home/pricing-section";
import { Testimonials } from "@/components/home/testimonials";
import { TopSubjects } from "@/components/home/top-subjects";

export const metadata: Metadata = {
  title: { absolute: "MentorLagbe — Find the right tutor, faster" },
  description:
    "MentorLagbe connects students with verified tutors. Post tuitions, apply in one click, and manage everything from a single dashboard.",
};

export default function Home() {
  return (
    <>
      <HomeHero />
      <Suspense fallback={<FeaturedTuitionsFallback />}>
        <FeaturedTuitions />
      </Suspense>
      <HowItWorks />
      <TopSubjects />
      <PlatformStats />
      <Testimonials />
      <PricingSection />
    </>
  );
}
