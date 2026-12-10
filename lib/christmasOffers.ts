import type { Product } from "@/types/product";
import { isDiscountEligibleProduct } from "./discountProducts";

export const CHRISTMAS_OFFERS_PATH = "/ofertas-de-navidad";
export const CHRISTMAS_DISCOUNT_USD = 40;
export const OSMO_POCKET_VLOG_ID = "862cddaa-2cee-46e5-acb3-f4430398b881";

type ChristmasProduct = Pick<Product, "id" | "brand" | "category" | "name">;

const phoneBrands = new Set(["samsung", "xiaomi", "motorola"]);
const cameraBrands = new Set(["sony", "canon", "nikon"]);
const excludedDrones = new Set([
  "dji control avata rc motion 2",
  "dji goggles 2",
  "dji control rc w screen",
]);

function normalize(value: string | null) {
  return (value ?? "").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function isChristmasOfferProduct(product: ChristmasProduct) {
  const category = normalize(product.category);
  const brand = normalize(product.brand);

  if (category === "drones") {
    const name = normalize(product.name);
    return !excludedDrones.has(name) && !/\bhelices mini\b/.test(name);
  }

  return category === "macbooks"
    || (category === "celulares" && phoneBrands.has(brand))
    || (category === "fotografia" && cameraBrands.has(brand) && isDiscountEligibleProduct(product))
    || product.id === OSMO_POCKET_VLOG_ID;
}

export function getChristmasDiscountUsd(product: ChristmasProduct) {
  return isChristmasOfferProduct(product) ? CHRISTMAS_DISCOUNT_USD : 0;
}
