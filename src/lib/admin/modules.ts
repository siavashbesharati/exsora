export type AdminModule = {
  slug: string;
  label: string;
  tagline: string;
  description: string;
  features: string[];
};

export const ADMIN_MAIN_NAV = [
  { href: "/admin", label: "داشبورد" },
  { href: "/admin/products", label: "محصولات" },
  { href: "/admin/categories", label: "دسته‌بندی‌ها" },
  { href: "/admin/inventory", label: "موجودی انبار" },
  { href: "/admin/discounts", label: "تخفیف‌ها" },
  { href: "/admin/orders", label: "سفارش‌ها" },
  { href: "/admin/customers", label: "مشتریان" },
  { href: "/admin/users", label: "کاربران" },
  { href: "/admin/transactions", label: "تراکنش‌ها" },
  { href: "/admin/payment-gateway", label: "درگاه پرداخت" },
  { href: "/admin/domain", label: "دامنه" },
  { href: "/admin/sms", label: "پیامک" },
  { href: "/admin/instagram", label: "اینستاگرام" },
  { href: "/admin/settings", label: "تنظیمات فروشگاه" },
] as const;

export const ADMIN_UPCOMING_MODULES: AdminModule[] = [];

export function moduleHref(slug: string) {
  return `/admin/upcoming/${slug}`;
}

export function getModuleBySlug(slug: string): AdminModule | undefined {
  return ADMIN_UPCOMING_MODULES.find((m) => m.slug === slug);
}