"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FormsRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FormsRing({ look, ...props }: FormsRingProps) {
  return (
    <DotMatrix
      pattern="forms"
      lattice="ring"
      color="var(--chart-5)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
