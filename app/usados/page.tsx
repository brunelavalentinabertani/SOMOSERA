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

      <section className="overflow-hidden border-b border-era-line bg-era-black text-white">
        <div className="mx-auto grid min-h-[410px] max-w-[1420px] grid-cols-1 px-5 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:px-12">
          <div className="flex flex-col justify-center py-14 lg:py-20 lg:pr-12">
            <p className="text-[12px] font-black uppercase tracking-[0.22em] text-era-orange">
              Usados impecables
            </p>
            <h1 className="mt-5 max-w-[780px] text-[48px] font-black leading-[0.92] tracking-[-0.055em] sm:text-[68px] xl:text-[84px]">
              Usados seleccionados<span className="text-era-orange"> *</span>
            </h1>
            <p className="mt-7 max-w-[610px] text-[17px] leading-relaxed text-white/70 sm:text-[20px]">
              iPhone revisados, en excelente estado y con toda la información importante a la vista.
            </p>
          </div>

          <div className="relative hidden items-center justify-center border-l border-white/10 lg:flex">
            <div className="relative h-[260px] w-[150px] rounded-[38px] border-[7px] border-white/90 bg-gradient-to-br from-era-orange via-[#ff9a6c] to-era-blue shadow-[0_35px_80px_rgba(37,99,255,0.25)]">
              <div className="absolute left-1/2 top-3 h-6 w-20 -translate-x-1/2 rounded-full bg-era-black" />
              <div className="absolute inset-x-5 bottom-7 rounded-full border border-white/40 bg-white/15 py-2 text-center text-[10px] font-black uppercase tracking-[0.16em] backdrop-blur-sm">
                ERA Selected
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-era-line bg-white">
        <div className="mx-auto grid max-w-[1420px] grid-cols-1 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12">
          {benefits.map(({ title, text, Icon }) => (
            <div key={title} className="flex min-h-[82px] items-center gap-4 border-b border-era-line py-4 last:border-b-0 sm:px-3 lg:border-b-0">
              <Icon size={23} strokeWidth={1.7} />
              <div>
                <p className="text-[12px] font-black">{title}</p>
                <p className="text-[11px] text-era-text-muted">{text}</p>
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
