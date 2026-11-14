import type { Metadata } from "next";
import { BatteryCharging, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import EraHeader from "../../components/layout/EraHeader";
import { supabase } from "../../lib/supabaseClient";
import { absoluteUrl } from "../../lib/seo";
import UsedPhonesClient from "./UsedPhonesClient";
import { parseUsedPhone } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "iPhone usados seleccionados",
  description: "iPhone usados impecables, revisados y con salud de batería informada. Consultá el stock disponible en Somos Era.",
  alternates: { canonical: "/usados" },
  openGraph: {
    title: "iPhone usados seleccionados | Somos Era",
    description: "Equipos impecables, revisados y listos para usar.",
    url: "/usados",
  },
};

const benefits = [
  { title: "Seleccionados", text: "Equipos en estado impecable", Icon: Sparkles },
  { title: "Batería informada", text: "Porcentaje real en cada equipo", Icon: BatteryCharging },
  { title: "Revisados", text: "Controlados antes de publicarse", Icon: CheckCircle2 },
  { title: "Compra acompañada", text: "Atención personalizada", Icon: ShieldCheck },
];

export default async function UsedPhonesPage() {
  const { data } = await supabase
    .from("products")
    .select("id, name, description, price_usd, stock")
    .eq("category", "Usados")
    .eq("is_active", true)
    .gt("stock", 0)
    .order("created_at", { ascending: true });

  const phones = (data ?? [])
    .map(parseUsedPhone)
    .filter((phone) => phone !== null)
    .sort((a, b) => b.line - a.line || b.priceUsd - a.priceUsd || b.batteryHealth - a.batteryHealth);

  return (
    <main className="min-h-screen bg-era-white text-era-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "iPhone usados seleccionados",
            url: absoluteUrl("/usados"),
            description: "iPhone usados impecables con salud de batería informada.",
          }),
        }}
      />
      <EraHeader />

      <section className="bg-era-black text-white">
        <div className="mx-auto flex min-h-[360px] max-w-[1420px] items-center px-5 py-14 sm:px-8 lg:min-h-[410px] lg:px-12 lg:py-20">
          <div>
            <h1 className="max-w-[900px] text-[48px] font-black leading-[0.92] tracking-[-0.055em] sm:text-[68px] xl:text-[84px]">
              Usados seleccionados<span className="text-era-orange"> *</span>
            </h1>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-era-black text-white">
        <div className="mx-auto grid max-w-[1420px] grid-cols-1 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12">
          {benefits.map(({ title, text, Icon }) => (
            <div key={title} className="flex min-h-[82px] items-center gap-4 border-b border-white/10 py-4 last:border-b-0 sm:px-3 lg:border-b-0">
              <Icon size={23} strokeWidth={1.7} />
              <div>
                <p className="text-[12px] font-black">{title}</p>
                <p className="text-[11px] text-white/60">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {phones.length > 0 ? (
        <UsedPhonesClient phones={phones} />
      ) : (
        <section className="mx-auto max-w-[1420px] px-5 py-20 text-center sm:px-8 lg:px-12">
          <h2 className="text-[30px] font-black">Próximamente nuevos equipos</h2>
          <p className="mt-3 text-era-text-muted">Estamos actualizando el stock de usados seleccionados.</p>
        </section>
      )}
    </main>
  );
}
