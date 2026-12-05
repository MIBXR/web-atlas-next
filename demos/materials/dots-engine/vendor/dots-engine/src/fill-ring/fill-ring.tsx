"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FillRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FillRing({ look, ...props }: FillRingProps) {
  return (
    <DotMatrix
      pattern="fill"
      lattice="ring"
      color="var(--chart-5)"
      value={0.66}
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
