import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MouseEvent as ReactMouseEvent } from "react";
import { Plus, Package, Pencil, Trash2, X, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useItems, useItemMutations } from "@/hooks/useFeatures";
import { formatMoney } from "@/lib/utils";
import type { CatalogItem } from "@/types/domain";
import { ApiClientError } from "@/api/client";

interface ItemDraft { name: string; description: string; rate: number | string; unit: string }
export default function Items() {
  const { data: items, isLoading } = useItems();
  const [modal, setModal] = useState<Partial<CatalogItem> | null>(null);
  const { remove } = useItemMutations();

  async function onDelete(e: ReactMouseEvent<HTMLButtonElement>, item: CatalogItem) {
    e.stopPropagation();
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    await remove.mutateAsync(item.id);
  }

  return (
    <div>
      <PageHeader
        title="Items & Services"
        description="Reusable products and services you can drop into any invoice."
        actions={
          <Button variant="accent" onClick={() => setModal({})}>
            <Plus size={16} /> Add Item
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-3xl" />
          ))}
        </div>
      ) : !items?.length ? (
        <EmptyState
          icon={Package}
          title="No items yet"
          description="Save your common services and their rates to speed up invoicing."
          action={
            <Button variant="accent" onClick={() => setModal({})}>
              <Plus size={16} /> Add Item
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Card key={item.id} padding="lg" className="group cursor-pointer" onClick={() => setModal(item)}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-[var(--ink)] truncate">{item.name}</div>
                  {item.description && (
                    <p className="text-xs text-[var(--ink-muted)] mt-1 line-clamp-2">{item.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); setModal(item); }}
                    className="h-7 w-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={(e) => onDelete(e, item)}
                    className="h-7 w-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--danger)]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="flex items-baseline gap-1 mt-4">
                <span className="font-display text-xl font-semibold tabular text-[var(--accent-strong)]">
                  {formatMoney(item.rate)}
                </span>
                {item.unit && <span className="text-xs text-[var(--ink-muted)]">/ {item.unit}</span>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <ItemModal open={!!modal} item={modal?.id ? modal : null} onClose={() => setModal(null)} />
    </div>
  );
}

const EMPTY = { name: "", description: "", rate: 0, unit: "" };

function ItemModal({ open, item, onClose }: { open: boolean; item: Partial<CatalogItem> | null; onClose: () => void }) {
  const isEdit = !!item;
  const { create, update } = useItemMutations();
  const [form, setForm] = useState(EMPTY);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(item?.id ? { name: item.name || "", description: item.description || "", rate: item.rate || 0, unit: item.unit || "" } : EMPTY);
      setErr("");
    }
  }, [open, item]);

  const set = (key: keyof ItemDraft) => (event: ChangeEvent<HTMLInputElement>) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim()) return setErr("Name is required");
    setSaving(true);
    setErr("");
    try {
      const payload = { ...form, rate: Number(form.rate) || 0 };
      if (isEdit && item?.id) await update.mutateAsync({ id: item.id, payload });
      else await create.mutateAsync(payload);
      onClose();
    } catch (error) {
      setErr(error instanceof ApiClientError ? error.message : "Couldn't save item");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[var(--ink)]/30 backdrop-blur-sm" onClick={onClose} />
          <motion.form
            onSubmit={onSubmit}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[460px] rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-hover p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-semibold tracking-tight">{isEdit ? "Edit item" : "Add item"}</h3>
              <button type="button" onClick={onClose} className="h-8 w-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-2)]">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3">
              <Field label="Name *">
                <Input value={form.name} onChange={set("name")} placeholder="Frontend development" />
              </Field>
              <Field label="Description">
                <Input value={form.description} onChange={set("description")} placeholder="Short description" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Rate">
                  <Input type="number" min="0" step="0.01" value={form.rate} onChange={set("rate")} className="tabular" />
                </Field>
                <Field label="Unit">
                  <Input value={form.unit} onChange={set("unit")} placeholder="hour / project" />
                </Field>
              </div>
            </div>
            {err && <p className="text-sm text-[var(--danger)] mt-3">{err}</p>}
            <div className="flex items-center justify-end gap-2 mt-6">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="accent" disabled={saving}>
                {saving && <Loader2 size={14} className="animate-spin" />}
                {isEdit ? "Save" : "Add item"}
              </Button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">{label}</span>
      {children}
    </label>
  );
}


