export const ONBOARDING_COOKIE = "ie_onboarding";
export const SESSION_COOKIE = "ie_session";

/** Draft onboarding + tenant data kept for returning users (same browser cookie). */
export const ONBOARDING_TTL_SEC = 30 * 24 * 60 * 60;

export const WIZARD_STEPS = [
  { key: "instagram", label: "لینک اینستاگرام" },
  { key: "preview", label: "پیش‌نمایش فروشگاه" },
  { key: "products", label: "تکمیل محصولات" },
  { key: "phone", label: "تأیید موبایل" },
  { key: "owner", label: "اطلاعات مالک" },
  { key: "payment", label: "پرداخت" },
  { key: "success", label: "فعال‌سازی" },
] as const;

export type WizardStepKey = (typeof WIZARD_STEPS)[number]["key"];