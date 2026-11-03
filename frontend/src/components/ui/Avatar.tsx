import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface AvatarProps { name?: string; src?: string | null; size?: number; className?: string }
function initials(name = ""): string {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}
export function Avatar({ name = "", src, size = 40, className }: AvatarProps) {
  const style: CSSProperties = { width: size, height: size, fontSize: size * 0.36 };
  return <div className={cn("relative inline-flex items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold overflow-hidden ring-2 ring-[var(--surface)]", className)} style={style}>
    {src ? <img src={src} alt={name} className="w-full h-full object-cover" /> : <span>{initials(name) || "?"}</span>}
  </div>;
}
