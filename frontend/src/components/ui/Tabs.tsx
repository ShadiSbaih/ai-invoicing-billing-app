import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TabsContextValue { value: string; onValueChange: (value: string) => void }
const TabsCtx = createContext<TabsContextValue | null>(null);
function useTabsContext() {
  const context = useContext(TabsCtx);
  if (!context) throw new Error("Tabs components must be nested in Tabs");
  return context;
}
interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
}
export function Tabs({ value, onValueChange, children, className, ...props }: TabsProps) {
  return <TabsCtx.Provider value={{ value, onValueChange }}><div className={cn("", className)} {...props}>{children}</div></TabsCtx.Provider>;
}
export function TabsList({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("inline-flex items-center gap-1 bg-[var(--surface-2)] border border-[var(--border)] p-1 rounded-full", className)} {...props}>{children}</div>;
}
interface TabsTriggerProps extends HTMLAttributes<HTMLButtonElement> { value: string; children: ReactNode }
export function TabsTrigger({ value, children, className, ...props }: TabsTriggerProps) {
  const context = useTabsContext();
  const active = context.value === value;
  return (
    <button type="button" onClick={() => context.onValueChange(value)} className={cn("relative px-3.5 h-8 text-xs font-medium rounded-full transition-colors", active ? "text-[var(--bg)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]", className)} {...props}>
      {active && <motion.span layoutId="tab-active" className="absolute inset-0 rounded-full bg-[var(--ink)]" transition={{ type: "spring", duration: 0.4, bounce: 0.18 }} />}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
interface TabsContentProps extends HTMLAttributes<HTMLDivElement> { value: string; children: ReactNode }
export function TabsContent({ value, children, className, ...props }: TabsContentProps) {
  const context = useTabsContext();
  return context.value === value ? <div className={cn("", className)} {...props}>{children}</div> : null;
}
