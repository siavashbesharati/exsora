import Link from "next/link";

export type StoreCategoryChip = {
  id: string;
  name: string;
  sortOrder: number;
};

export function StoreCategoryFilter({
  basePath,
  categories,
  activeCategoryId,
}: {
  basePath: string;
  categories: StoreCategoryChip[];
  activeCategoryId?: string | null;
}) {
  if (categories.length === 0) return null;

  const sorted = [...categories].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );

  return (
    <nav
      className="mx-auto max-w-2xl overflow-x-auto px-3 pb-2"
      aria-label="فیلتر دسته"
    >
      <ul className="flex gap-2">
        <li>
          <FilterChip
            href={basePath}
            active={!activeCategoryId}
            label="همه"
          />
        </li>
        {sorted.map((c) => (
          <li key={c.id}>
            <FilterChip
              href={`${basePath}?cat=${c.id}`}
              active={activeCategoryId === c.id}
              label={c.name}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FilterChip({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "bg-zinc-900 text-white"
          : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
      }`}
    >
      {label}
    </Link>
  );
}