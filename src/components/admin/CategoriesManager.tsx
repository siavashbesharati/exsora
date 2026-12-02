"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  productCount: number;
};

export function CategoriesManager() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newParentId, setNewParentId] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const byParent = useMemo(() => {
    const roots: CategoryRow[] = [];
    const children = new Map<string, CategoryRow[]>();
    for (const c of categories) {
      if (!c.parentId) roots.push(c);
      else {
        const list = children.get(c.parentId) ?? [];
        list.push(c);
        children.set(c.parentId, list);
      }
    }
    roots.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
    return { roots, children };
  }, [categories]);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/categories");
    const json = await res.json().catch(() => ({}));
    if (res.status === 401 && retry) {
      const resumed = await fetch("/api/auth/resume", { method: "POST" });
      if (resumed.ok) {
        await load(false);
        return;
      }
    }
    if (!res.ok) {
      setError(json.error ?? "خطا");
      setLoading(false);
      return;
    }
    setCategories(json.categories as CategoryRow[]);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createCategory() {
    const name = newName.trim();
    if (!name) {
      setError("نام دسته را وارد کنید");
      return;
    }
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, parentId: newParentId || null }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "ذخیره نشد");
    else {
      setCategories(json.categories as CategoryRow[]);
      setNewName("");
      setNewParentId("");
    }
    setSaving(false);
  }

  async function saveCategory(
    id: string,
    patch: { name?: string; parentId?: string | null; sortOrder?: number },
  ) {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "ذخیره نشد");
    else {
      setCategories(json.categories as CategoryRow[]);
      setEditingId(null);
    }
    setSaving(false);
  }

  async function removeCategory(id: string) {
    if (!confirm("این دسته حذف شود؟")) return;
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "حذف نشد");
    else setCategories(json.categories as CategoryRow[]);
    setSaving(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری دسته‌ها…" minHeight="6rem" />;
  }

  return (
    <div className="relative space-y-6">
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-zinc-900">دستهٔ جدید</h3>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label className="block text-xs text-zinc-500">نام</label>
            <input
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div className="min-w-0 flex-1">
            <label className="block text-xs text-zinc-500">زیرمجموعهٔ (اختیاری)</label>
            <select
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              value={newParentId}
              onChange={(e) => setNewParentId(e.target.value)}
            >
              <option value="">— دستهٔ اصلی —</option>
              {categories.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <LoadingButton loading={saving} onClick={() => void createCategory()}>
            افزودن
          </LoadingButton>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-zinc-900">دسته‌های فعلی</h3>
        {categories.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">هنوز دسته‌ای نیست.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {byParent.roots.map((root) => (
              <CategoryTree
                key={root.id}
                row={root}
                depth={0}
                all={categories}
                childrenMap={byParent.children}
                editingId={editingId}
                saving={saving}
                onEdit={setEditingId}
                onSave={(id, patch) => void saveCategory(id, patch)}
                onDelete={(id) => void removeCategory(id)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function CategoryTree({
  row,
  depth,
  all,
  childrenMap,
  editingId,
  saving,
  onEdit,
  onSave,
  onDelete,
}: {
  row: CategoryRow;
  depth: number;
  all: CategoryRow[];
  childrenMap: Map<string, CategoryRow[]>;
  editingId: string | null;
  saving: boolean;
  onEdit: (id: string | null) => void;
  onSave: (
    id: string,
    patch: { name?: string; parentId?: string | null; sortOrder?: number },
  ) => void;
  onDelete: (id: string) => void;
}) {
  const kids = childrenMap.get(row.id) ?? [];

  return (
    <li>
      {editingId === row.id ? (
        <CategoryEditRow
          row={row}
          all={all}
          saving={saving}
          onCancel={() => onEdit(null)}
          onSave={(patch) => onSave(row.id, patch)}
        />
      ) : (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-100 bg-zinc-50/80 px-3 py-2"
          style={{ marginInlineStart: depth * 16 }}
        >
          <div>
            <p className="text-sm font-medium text-zinc-900">{row.name}</p>
            <p className="text-xs text-zinc-500">
              {row.productCount} محصول · ترتیب {row.sortOrder}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-zinc-300 px-2 py-1 text-xs"
              onClick={() => onEdit(row.id)}
            >
              ویرایش
            </button>
            <button
              type="button"
              className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700"
              onClick={() => onDelete(row.id)}
            >
              حذف
            </button>
          </div>
        </div>
      )}
      {kids.length > 0 ? (
        <ul className="mt-1 space-y-1">
          {kids.map((child) => (
            <CategoryTree
              key={child.id}
              row={child}
              depth={depth + 1}
              all={all}
              childrenMap={childrenMap}
              editingId={editingId}
              saving={saving}
              onEdit={onEdit}
              onSave={onSave}
              onDelete={onDelete}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function CategoryEditRow({
  row,
  all,
  saving,
  onCancel,
  onSave,
}: {
  row: CategoryRow;
  all: CategoryRow[];
  saving: boolean;
  onCancel: () => void;
  onSave: (patch: {
    name: string;
    parentId: string | null;
    sortOrder: number;
  }) => void;
}) {
  const [name, setName] = useState(row.name);
  const [parentId, setParentId] = useState(row.parentId ?? "");
  const [sortOrder, setSortOrder] = useState(String(row.sortOrder));
  const parentOptions = all.filter((c) => c.id !== row.id);

  return (
    <div className="rounded-xl border border-rose-200 bg-white p-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <input
          className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام"
        />
        <select
          className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm"
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
        >
          <option value="">دستهٔ اصلی</option>
          {parentOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm"
          dir="ltr"
          inputMode="numeric"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value.replace(/\D/g, ""))}
          placeholder="ترتیب"
        />
      </div>
      <div className="mt-2 flex gap-2">
        <LoadingButton
          loading={saving}
          onClick={() =>
            onSave({
              name: name.trim(),
              parentId: parentId || null,
              sortOrder: sortOrder ? Number(sortOrder) : 0,
            })
          }
        >
          ذخیره
        </LoadingButton>
        <button
          type="button"
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
          onClick={onCancel}
        >
          انصراف
        </button>
      </div>
    </div>
  );
}