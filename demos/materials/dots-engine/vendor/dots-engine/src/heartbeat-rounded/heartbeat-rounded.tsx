"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HeartbeatRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HeartbeatRounded({ look, ...props }: HeartbeatRoundedProps) {
  return (
    <DotMatrix
      pattern="heartbeat"
      lattice="rounded"
      color="var(--chart-1)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
