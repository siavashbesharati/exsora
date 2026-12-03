import "dotenv/config";
import postgres from "postgres";

const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_TENANT_ID = "00000000-0000-4000-8000-000000000002";
const DEMO_CATEGORY_ID = "00000000-0000-4000-8000-000000000003";
const DEMO_PRODUCT_IDS = [
  "00000000-0000-4000-8000-000000000011",
  "00000000-0000-4000-8000-000000000012",
  "00000000-0000-4000-8000-000000000013",
];
const DEMO_ORDER_IDS = [
  "00000000-0000-4000-8000-000000000021",
  "00000000-0000-4000-8000-000000000022",
  "00000000-0000-4000-8000-000000000023",
];
const DEMO_ORDER_ITEM_IDS = [
  "00000000-0000-4000-8000-000000000031",
  "00000000-0000-4000-8000-000000000032",
  "00000000-0000-4000-8000-000000000033",
];
const DEMO_PHONE = "+980000000000";
const DEMO_SLUG = "demo";
const productData = [
  {
    id: DEMO_PRODUCT_IDS[0],
    title: "مانتو کتی آوید",
    description: "مانتو کتی خوش‌دوخت با پارچه کرپ، مناسب استفاده روزمره و رسمی.",
    price: 18_900_000n,
    stock: 12,
    sortOrder: 1,
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: DEMO_PRODUCT_IDS[1],
    title: "شومیز لینن بهار",
    description: "شومیز لینن سبک با برش آزاد و رنگ‌بندی ملایم.",
    price: 9_800_000n,
    stock: 3,
    sortOrder: 2,
    image:
      "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: DEMO_PRODUCT_IDS[2],
    title: "کیف دستی ماهور",
    description: "کیف دستی مینیمال برای استایل روزانه و مهمانی.",
    price: 12_500_000n,
    stock: 0,
    sortOrder: 3,
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
  },
];
const orderData = [
  {
    id: DEMO_ORDER_IDS[0],
    publicId: "DEMO-1042",
    status: "paid",
    customerName: "نگار محمدی",
    phone: "09120000001",
    productIndex: 0,
    quantity: 1,
    created: 1,
  },
  {
    id: DEMO_ORDER_IDS[1],
    publicId: "DEMO-1041",
    status: "processing",
    customerName: "سارا رضایی",
    phone: "09120000002",
    productIndex: 1,
    quantity: 2,
    created: 2,
  },
  {
    id: DEMO_ORDER_IDS[2],
    publicId: "DEMO-1040",
    status: "shipped",
    customerName: "مینا کریمی",
    phone: "09120000003",
    productIndex: 2,
    quantity: 1,
    created: 4,
  },
];

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required");

const sql = postgres(databaseUrl, { max: 1, connect_timeout: 10 });

try {
  await sql.begin(async (tx) => {
    const existingUsers = await tx`
      select id from users
      where id = ${DEMO_USER_ID} or phone = ${DEMO_PHONE}
      for update
    `;
    if (existingUsers.some((row) => row.id !== DEMO_USER_ID)) {
      throw new Error("Demo phone is already used by another account");
    }

    const existingTenants = await tx`
      select id from tenants
      where id = ${DEMO_TENANT_ID} or slug = ${DEMO_SLUG}
      for update
    `;
    if (existingTenants.some((row) => row.id !== DEMO_TENANT_ID)) {
      throw new Error("Demo slug is already used by another tenant");
    }

    const existingProducts = await tx`
      select id, tenant_id from products
      where id = any(${DEMO_PRODUCT_IDS})
      for update
    `;
    if (existingProducts.some((row) => row.tenant_id !== DEMO_TENANT_ID)) {
      throw new Error("A demo product ID belongs to another tenant");
    }

    const existingOrders = await tx`
      select id, tenant_id from store_orders
      where id = any(${DEMO_ORDER_IDS})
      for update
    `;
    if (existingOrders.some((row) => row.tenant_id !== DEMO_TENANT_ID)) {
      throw new Error("A demo order ID belongs to another tenant");
    }

    const existingCategories = await tx`
      select id, tenant_id from product_categories
      where id = ${DEMO_CATEGORY_ID}
      for update
    `;
    if (existingCategories.some((row) => row.tenant_id !== DEMO_TENANT_ID)) {
      throw new Error("The demo category ID belongs to another tenant");
    }

    const existingOrderItems = await tx`
      select id, order_id from store_order_items
      where id = any(${DEMO_ORDER_ITEM_IDS})
      for update
    `;
    const demoOrderIdSet = new Set(DEMO_ORDER_IDS);
    if (existingOrderItems.some((row) => !demoOrderIdSet.has(row.order_id))) {
      throw new Error("A demo order item ID belongs to another order");
    }

    await tx`
      insert into users (id, phone, first_name, last_name)
      values (${DEMO_USER_ID}, ${DEMO_PHONE}, 'مدیر', 'فروشگاه دمو')
      on conflict (id) do update set
        phone = excluded.phone,
        first_name = excluded.first_name,
        last_name = excluded.last_name
    `;

    await tx`
      insert into tenants (
        id, slug, status, instagram_username, display_name, biography,
        owner_user_id, phone_verified, activation_paid_at
      ) values (
        ${DEMO_TENANT_ID}, ${DEMO_SLUG}, 'active', 'demo.boutique',
        'بوتیک ماهور', 'نمونه فروشگاه برای آشنایی با پنل و تجربه خرید آنلاین.',
        ${DEMO_USER_ID}, true, now()
      )
      on conflict (id) do update set
        slug = excluded.slug,
        status = excluded.status,
        instagram_username = excluded.instagram_username,
        display_name = excluded.display_name,
        biography = excluded.biography,
        owner_user_id = excluded.owner_user_id,
        phone_verified = excluded.phone_verified,
        activation_paid_at = excluded.activation_paid_at,
        updated_at = now()
    `;

    await tx`
      insert into tenant_members (tenant_id, user_id, role)
      values (${DEMO_TENANT_ID}, ${DEMO_USER_ID}, 'owner')
      on conflict (tenant_id, user_id) do nothing
    `;

    await tx`
      insert into product_categories (id, tenant_id, name, slug, sort_order)
      values (${DEMO_CATEGORY_ID}, ${DEMO_TENANT_ID}, 'پوشاک و اکسسوری', 'fashion', 1)
      on conflict (id) do update set
        tenant_id = excluded.tenant_id,
        name = excluded.name,
        slug = excluded.slug,
        sort_order = excluded.sort_order,
        updated_at = now()
    `;

    for (const product of productData) {
      await tx`
        insert into products (
          id, tenant_id, category_id, title, description, price_rials,
          stock, status, cover_url, sort_order
        ) values (
          ${product.id}, ${DEMO_TENANT_ID}, ${DEMO_CATEGORY_ID},
          ${product.title}, ${product.description}, ${product.price},
          ${product.stock}, 'ready', ${product.image}, ${product.sortOrder}
        )
        on conflict (id) do update set
          tenant_id = excluded.tenant_id,
          category_id = excluded.category_id,
          title = excluded.title,
          description = excluded.description,
          price_rials = excluded.price_rials,
          stock = excluded.stock,
          status = excluded.status,
          cover_url = excluded.cover_url,
          sort_order = excluded.sort_order,
          updated_at = now()
      `;
    }

    for (const [index, order] of orderData.entries()) {
      const product = productData[order.productIndex];
      const unitPrice = product.price;
      const total = unitPrice * BigInt(order.quantity);
      await tx`
        insert into store_orders (
          id, tenant_id, public_id, customer_phone, customer_name,
          status, subtotal_rials, discount_rials, total_rials,
          created_at, updated_at
        ) values (
          ${order.id}, ${DEMO_TENANT_ID}, ${order.publicId}, ${order.phone},
          ${order.customerName}, ${order.status}, ${total}, 0, ${total},
          now() - (${order.created} * interval '1 day'),
          now() - (${order.created} * interval '1 day')
        )
        on conflict (id) do update set
          tenant_id = excluded.tenant_id,
          public_id = excluded.public_id,
          customer_phone = excluded.customer_phone,
          customer_name = excluded.customer_name,
          status = excluded.status,
          subtotal_rials = excluded.subtotal_rials,
          discount_rials = 0,
          total_rials = excluded.total_rials,
          created_at = excluded.created_at,
          updated_at = excluded.updated_at
      `;

      await tx`
        insert into store_order_items (
          id, order_id, product_id, title, quantity,
          unit_price_rials, line_total_rials
        ) values (
          ${DEMO_ORDER_ITEM_IDS[index]}, ${order.id}, ${product.id},
          ${product.title}, ${order.quantity}, ${unitPrice}, ${total}
        )
        on conflict (id) do update set
          order_id = excluded.order_id,
          product_id = excluded.product_id,
          title = excluded.title,
          quantity = excluded.quantity,
          unit_price_rials = excluded.unit_price_rials,
          line_total_rials = excluded.line_total_rials
      `;
    }

    await tx`
      insert into tenant_payment_settings (
        tenant_id, zibal_merchant, use_sandbox, checkout_enabled
      ) values (${DEMO_TENANT_ID}, null, true, false)
      on conflict (tenant_id) do update set
        zibal_merchant = null,
        use_sandbox = true,
        checkout_enabled = false,
        updated_at = now()
    `;

    await tx`
      insert into tenant_sms_settings (
        tenant_id, sms_enabled, order_paid_notify, order_shipped_notify
      ) values (${DEMO_TENANT_ID}, false, false, false)
      on conflict (tenant_id) do update set
        sms_enabled = false,
        order_paid_notify = false,
        order_shipped_notify = false,
        updated_at = now()
    `;
  });

  console.log(`Demo store seeded: /${DEMO_SLUG} (3 products, 3 sample orders)`);
} finally {
  await sql.end({ timeout: 5 });
}
