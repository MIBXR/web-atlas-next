"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FormsRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FormsRounded({ look, ...props }: FormsRoundedProps) {
  return (
    <DotMatrix
      pattern="forms"
      lattice="rounded"
      color="var(--chart-2)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
