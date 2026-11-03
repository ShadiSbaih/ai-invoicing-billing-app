import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}
export function PageHeader({ title, description, actions, className, ...props }: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 mb-7", className)} {...props}>
      <div><h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>{description && <p className="text-sm text-[var(--ink-muted)] mt-1">{description}</p>}</div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
