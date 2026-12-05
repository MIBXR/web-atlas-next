"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HeartbeatRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HeartbeatRing({ look, ...props }: HeartbeatRingProps) {
  return (
    <DotMatrix
      pattern="heartbeat"
      lattice="ring"
      color="var(--chart-4)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
