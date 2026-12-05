"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SwellRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SwellRing({ look, ...props }: SwellRingProps) {
  return (
    <DotMatrix
      pattern="swell"
      lattice="ring"
      color="var(--chart-4)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
