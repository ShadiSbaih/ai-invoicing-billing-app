import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";
interface ToastOptions { title?: string; description?: string; variant?: ToastVariant; duration?: number }
interface ToastMessage extends ToastOptions { id: number; variant: ToastVariant }
interface ToastApi {
  success: (title: string, description?: string, options?: Omit<ToastOptions, "title" | "description" | "variant">) => number;
  error: (title: string, description?: string, options?: Omit<ToastOptions, "title" | "description" | "variant">) => number;
  info: (title: string, description?: string, options?: Omit<ToastOptions, "title" | "description" | "variant">) => number;
}
interface UIContextValue { toast: ToastApi; dismiss: (id: number) => void }
const UIContext = createContext<UIContextValue | null>(null);
const VARIANTS = {
  success: { icon: CheckCircle2, iconClass: "text-[var(--success)] bg-[var(--accent-soft)]" },
  error: { icon: AlertCircle, iconClass: "text-[var(--danger)] bg-[#F8E3E0]" },
  info: { icon: Info, iconClass: "text-[var(--accent-strong)] bg-[var(--accent-soft)]" },
};
let _id = 0;
const nextId = () => ++_id;

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const dismiss = useCallback((id: number) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) { clearTimeout(timer); timers.current.delete(id); }
  }, []);
  const addToast = useCallback((options: ToastOptions = {}) => {
    const id = nextId();
    setToasts((previous) => [...previous, { id, ...options, variant: options.variant ?? "info" }]);
    const duration = options.duration ?? 4200;
    if (duration > 0) timers.current.set(id, setTimeout(() => dismiss(id), duration));
    return id;
  }, [dismiss]);
  const toast: ToastApi = {
    success: (title, description, options) => addToast({ ...options, title, description, variant: "success" }),
    error: (title, description, options) => addToast({ ...options, title, description, variant: "error" }),
    info: (title, description, options) => addToast({ ...options, title, description, variant: "info" }),
  };

  useEffect(() => () => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current.clear();
  }, []);
  return <UIContext.Provider value={{ toast, dismiss }}>{children}<ToastViewport toasts={toasts} dismiss={dismiss} /></UIContext.Provider>;
}
export function useToast(): ToastApi {
  const context = useContext(UIContext);
  if (!context) throw new Error("useToast must be used inside UIProvider");
  return context.toast;
}
export function useUI(): UIContextValue {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI must be used inside UIProvider");
  return context;
}
function ToastViewport({ toasts, dismiss }: { toasts: ToastMessage[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed top-5 right-5 z-50 flex flex-col gap-2.5 w-[360px] max-w-[calc(100vw-32px)]">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const variant = VARIANTS[toast.variant];
          const Icon = variant.icon;
          return (
            <motion.div key={toast.id} layout initial={{ opacity: 0, y: -12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97, transition: { duration: 0.18 } }} transition={{ type: "spring", duration: 0.4, bounce: 0.18 }} className="pointer-events-auto bg-[var(--surface)] border border-[var(--border)] shadow-hover rounded-2xl p-3.5 flex items-start gap-3">
              <div className={cn("h-8 w-8 shrink-0 rounded-xl flex items-center justify-center", variant.iconClass)}><Icon size={15} /></div>
              <div className="flex-1 min-w-0">
                {toast.title && <div className="text-sm font-semibold text-[var(--ink)] leading-tight">{toast.title}</div>}
                {toast.description && <div className="text-xs text-[var(--ink-muted)] mt-0.5 leading-snug">{toast.description}</div>}
              </div>
              <button onClick={() => dismiss(toast.id)} className="h-7 w-7 rounded-full hover:bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)] shrink-0" aria-label="Dismiss"><X size={13} /></button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
