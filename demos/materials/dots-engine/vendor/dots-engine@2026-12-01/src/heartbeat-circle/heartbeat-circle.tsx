"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HeartbeatCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HeartbeatCircle({ look, ...props }: HeartbeatCircleProps) {
  return (
    <DotMatrix
      pattern="heartbeat"
      lattice="circle"
      color="var(--chart-3)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
