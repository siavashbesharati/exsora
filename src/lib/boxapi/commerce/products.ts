import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { proxiedImageUrl } from "@/lib/images/proxy";

export type ProductCard = {
  id: string;
  title: string;
  coverUrl: string | null;
  priceRials: bigint | null;
};

const TOKEN_MIN = 3;

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= TOKEN_MIN);
}

export function parseBuyProductId(payload: string | undefined): string | null {
  if (!payload?.startsWith("BUY_")) return null;
  const id = payload.slice(4).trim();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return id;
}

export function productPageUrl(baseUrl: string, slug: string, productId: string) {
  return `${baseUrl.replace(/\/+$/, "")}/${slug}/p/${productId}`;
}

export async function loadProduct(
  tenantId: string,
  productId: string,
): Promise<ProductCard | null> {
  const [p] = await db
    .select({
      id: products.id,
      title: products.title,
      coverUrl: products.coverUrl,
      priceRials: products.priceRials,
    })
    .from(products)
    .where(
      and(
        eq(products.tenantId, tenantId),
        eq(products.id, productId),
        eq(products.status, "ready"),
      ),
    )
    .limit(1);
  return p ?? null;
}

export async function matchProductsFromText(
  tenantId: string,
  text: string,
  limit = 3,
): Promise<ProductCard[]> {
  const words = tokens(text);
  if (!words.length) return [];

  const catalog = await db
    .select({
      id: products.id,
      title: products.title,
      coverUrl: products.coverUrl,
      priceRials: products.priceRials,
    })
    .from(products)
    .where(and(eq(products.tenantId, tenantId), eq(products.status, "ready")))
    .limit(200);

  const scored = catalog
    .map((p) => {
      const title = p.title.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (title.includes(w)) score += w.length;
      }
      return { product: p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((x) => x.product);
}

export function formatPriceToman(priceRials: bigint | null): string {
  if (priceRials == null) return "";
  return `${(Number(priceRials) / 10).toLocaleString("fa-IR")} تومان`;
}

export function buildGenericElements(
  items: ProductCard[],
  opts: {
    baseUrl: string;
    slug: string;
    buyPostback?: boolean;
  },
) {
  return items.map((p) => {
    const productUrl = productPageUrl(opts.baseUrl, opts.slug, p.id);
    const proxied = p.coverUrl ? proxiedImageUrl(p.coverUrl) : null;
    const image = proxied
      ? proxied.startsWith("http")
        ? proxied
        : `${opts.baseUrl}${proxied}`
      : p.coverUrl ?? undefined;

    const buttons: Record<string, string>[] = [
      { type: "web_url", title: "صفحه محصول", url: productUrl },
    ];
    if (opts.buyPostback) {
      buttons.unshift({
        type: "postback",
        title: "خرید",
        payload: `BUY_${p.id}`,
      });
    }

    return {
      title: p.title.slice(0, 80) || "محصول",
      image_url: image,
      subtitle: formatPriceToman(p.priceRials),
      default_action: { type: "web_url", url: productUrl },
      buttons,
    };
  });
}