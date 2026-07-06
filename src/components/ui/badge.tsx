import * as React from "react";

import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "success" | "error";
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        variant === "default" && "bg-zinc-100 text-zinc-700",
        variant === "success" && "bg-emerald-100 text-emerald-700",
        variant === "error" && "bg-red-100 text-red-700",
        className,
      )}
      {...props}
    />
  );
}
