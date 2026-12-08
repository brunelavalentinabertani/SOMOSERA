import type { Metadata } from "next";
import type { Product } from "@/types/product";
import EraHeader from "../../components/layout/EraHeader";
import SelectedProductsGrid from "../../components/product/SelectedProductsGrid";
import { isProductHidden } from "../../lib/catalogVisibility";
import {
  CHRISTMAS_DISCOUNT_USD,
  CHRISTMAS_OFFER_QUERY,
  CHRISTMAS_OFFERS_PATH,
  isChristmasOfferProduct,
  OSMO_POCKET_VLOG_ID,
} from "../../lib/christmasOffers";
import { hasActiveProductPrice } from "../../lib/productSort";
import { supabase } from "../../lib/supabaseClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ofertas de Navidad",
  description: "Ahorrá USD 40 en drones seleccionados, celulares Samsung, Xiaomi y Motorola, Osmo Pocket 4 Pro Vlog Combo y MacBooks.",
  alternates: { canonical: CHRISTMAS_OFFERS_PATH },
};

export default async function ChristmasOffersPage() {
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      brand,
      category,
      image_url,
      price_usd,
      description,
      product_variants (id, color_name, color_hex, storage_gb, ram_gb, price_usd, image_url),
      products_colors (id, name, hex, image_url)
    `)
    .eq("is_active", true)
    .or(`category.in.(Drones,Celulares,Macbooks),id.eq.${OSMO_POCKET_VLOG_ID}`)
    .order("brand")
    .order("name");

  const products: Product[] = (data ?? []).filter((product) =>
    isChristmasOfferProduct(product) && !isProductHidden(product) && hasActiveProductPrice(product),
  );

  return (
    <main className="min-h-screen bg-era-white text-era-black">
      <EraHeader />

      <section className="border-b-4 border-[#216140] bg-[#aa192c] text-white">
        <div className="mx-auto max-w-[1420px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <h1 className="text-[clamp(2.5rem,7vw,5rem)] font-black leading-none tracking-[-0.05em]">
            Ofertas de Navidad
          </h1>
          <p className="mt-5 text-lg font-semibold sm:text-2xl">
            Ahorrá <strong>USD {CHRISTMAS_DISCOUNT_USD}</strong> en productos seleccionados.
          </p>
        </div>
      </section>

      <section aria-label="Productos seleccionados" className="mx-auto max-w-[1420px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        {products.length > 0 ? (
          <SelectedProductsGrid
            products={products}
            offer={{ query: new URLSearchParams(CHRISTMAS_OFFER_QUERY).toString(), discountUsd: CHRISTMAS_DISCOUNT_USD }}
          />
        ) : (
          <p className="text-era-text-muted">
            {error ? "No pudimos cargar las ofertas. Volvé a intentar en unos minutos." : "Por el momento no hay ofertas disponibles."}
          </p>
        )}
      </section>
    </main>
  );
}
