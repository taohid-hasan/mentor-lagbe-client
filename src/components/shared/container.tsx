import * as React from "react";

import { cn } from "@/lib/utils";

const containerSizes = {
  sm: "max-w-3xl",
  default: "max-w-6xl",
  lg: "max-w-7xl",
} as const;

type ContainerProps = React.ComponentProps<"div"> & {
  /** Vertical gutters + max width. Use `lg` for wide dashboard tables. */
  size?: keyof typeof containerSizes;
  /** Wrap children in a `<section>` element. */
  as?: "div" | "section" | "main" | "article";
};

/**
 * The only horizontal wrapper in the app. Keeps padding and max-width
 * identical on every page (landing, browse, dashboard).
 */
function Container({
  className,
  size = "default",
  as: Comp = "div",
  ...props
}: ContainerProps) {
  return (
    <Comp
      data-slot="container"
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        containerSizes[size],
        className
      )}
      {...props}
    />
  );
}

export { Container };
