import type { Product } from "@/types/product";
import { getChristmasDiscountUsd } from "./christmasOffers";
import { applyUsdDiscount } from "./pricing";

export type ProductSortOrder = "" | "price-asc" | "price-desc";

export function hasActiveProductPrice(product: {
  price_usd?: number | null;
  product_variants?: Array<{ price_usd?: number | null }>;
}) {
  return [product.price_usd, ...(product.product_variants ?? []).map((variant) => variant.price_usd)]
    .some((price) => typeof price === "number" && Number.isFinite(price) && price > 0);
}

function getRegularDisplayPrice(product: Product) {
  const variant = [...(product.product_variants ?? [])]
    .filter((item) => typeof item.price_usd === "number" && Number.isFinite(item.price_usd) && item.price_usd > 0)
    .sort((a, b) => {
      const storageDiff = (a.storage_gb ?? 0) - (b.storage_gb ?? 0);
      return storageDiff || (a.ram_gb ?? 0) - (b.ram_gb ?? 0);
    })[0];

  if (variant) return variant.price_usd;
  return typeof product.price_usd === "number" && Number.isFinite(product.price_usd) && product.price_usd > 0
    ? product.price_usd
    : null;
}

export function getProductDisplayPrice(product: Product) {
  const regularPriceUsd = getRegularDisplayPrice(product);
  if (regularPriceUsd === null) return null;

  const discountUsd = getChristmasDiscountUsd(product);
  return {
    priceUsd: applyUsdDiscount(regularPriceUsd, discountUsd),
    previousPriceUsd: discountUsd > 0 ? regularPriceUsd : undefined,
  };
}

export function sortProductsByPrice(products: Product[], order: ProductSortOrder) {
  if (!order) return products;

  return products
    .map((product) => ({ product, price: getProductDisplayPrice(product)?.priceUsd ?? null }))
    .sort((a, b) => {
      if (a.price === null) return b.price === null ? 0 : 1;
      if (b.price === null) return -1;
      return order === "price-asc" ? a.price - b.price : b.price - a.price;
    })
    .map(({ product }) => product);
}
