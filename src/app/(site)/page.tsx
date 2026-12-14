import { Suspense } from "react";

import {
  FeaturedTuitions,
  FeaturedTuitionsFallback,
} from "@/components/home/featured-tuitions";
import { HomeHero } from "@/components/home/hero";

export default function Home() {
  return (
    <>
      <HomeHero />
      <Suspense fallback={<FeaturedTuitionsFallback />}>
        <FeaturedTuitions />
      </Suspense>
    </>
  );
}
