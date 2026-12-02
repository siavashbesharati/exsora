import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { tenantMembers, users } from "@/db/schema";
import { normalizeIrMobile } from "@/lib/sms/smsir";

export const MEMBER_ROLES = ["owner", "manager", "staff"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const ROLE_LABELS: Record<MemberRole, string> = {
  owner: "مالک",
  manager: "مدیر",
  staff: "پشتیبانی / انبار",
};

export async function listTenantMembers(tenantId: string) {
  const rows = await db
    .select({
      id: tenantMembers.id,
      userId: tenantMembers.userId,
      role: tenantMembers.role,
      phone: users.phone,
      firstName: users.firstName,
      lastName: users.lastName,
      createdAt: tenantMembers.createdAt,
    })
    .from(tenantMembers)
    .innerJoin(users, eq(users.id, tenantMembers.userId))
    .where(eq(tenantMembers.tenantId, tenantId));

  return rows.map((r) => ({
    ...r,
    roleLabel: ROLE_LABELS[r.role as MemberRole] ?? r.role,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function inviteTenantMember(
  tenantId: string,
  phoneRaw: string,
  role: MemberRole,
) {
  if (role === "owner") {
    throw new Error("نقش مالک از اینجا قابل افزودن نیست");
  }

  const phone = normalizeIrMobile(phoneRaw);

  let [user] = await db
    .select()
    .from(users)
    .where(eq(users.phone, phone))
    .limit(1);

  if (!user) {
    [user] = await db.insert(users).values({ phone }).returning();
  }

  const [existing] = await db
    .select()
    .from(tenantMembers)
    .where(
      and(
        eq(tenantMembers.tenantId, tenantId),
        eq(tenantMembers.userId, user.id),
      ),
    )
    .limit(1);

  if (existing?.role === "owner") {
    throw new Error("این کاربر مالک فروشگاه است");
  }

  await db
    .insert(tenantMembers)
    .values({ tenantId, userId: user.id, role })
    .onConflictDoUpdate({
      target: [tenantMembers.tenantId, tenantMembers.userId],
      set: { role },
    });

  return { userId: user.id, phone, role };
}

export async function removeTenantMember(tenantId: string, memberId: string) {
  const [row] = await db
    .select()
    .from(tenantMembers)
    .where(
      and(eq(tenantMembers.id, memberId), eq(tenantMembers.tenantId, tenantId)),
    )
    .limit(1);
  if (!row) throw new Error("عضو یافت نشد");
  if (row.role === "owner") throw new Error("مالک قابل حذف نیست");

  const owners = await db
    .select({ id: tenantMembers.id })
    .from(tenantMembers)
    .where(
      and(eq(tenantMembers.tenantId, tenantId), eq(tenantMembers.role, "owner")),
    );
  if (owners.length === 1 && row.role === "owner") {
    throw new Error("حداقل یک مالک لازم است");
  }

  await db.delete(tenantMembers).where(eq(tenantMembers.id, memberId));
}