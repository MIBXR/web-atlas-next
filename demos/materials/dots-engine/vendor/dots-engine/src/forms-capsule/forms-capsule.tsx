"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FormsCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FormsCapsule({ look, ...props }: FormsCapsuleProps) {
  return (
    <DotMatrix
      pattern="forms"
      lattice="capsule"
      color="var(--chart-3)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
