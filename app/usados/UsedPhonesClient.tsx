"use client";

import { useEffect, useMemo, useState } from "react";
import { Battery, Database, MessageCircle, Palette } from "lucide-react";
import ProductPrice from "../../components/product/ProductPrice";
import { useCurrencyPreference } from "../../components/pricing/CurrencyPreference";
import { calculatePrices } from "../../lib/pricing";
import type { UsedPhone } from "./types";

type Settings = {
  usd_rate: number;
  transfer_multiplier: number;
  list_multiplier: number;
};

type UsedPhoneGroup = UsedPhone & {
  quantity: number;
  codes: string[];
};

function groupPhones(phones: UsedPhone[]) {
  const groups = new Map<string, UsedPhoneGroup>();

  phones.forEach((phone) => {
    const key = [
      phone.model,
      phone.color,
      phone.storageGb,
      phone.batteryHealth,
      phone.priceUsd,
    ].join("|");
    const current = groups.get(key);

    if (current) {
      current.quantity += 1;
      current.codes.push(phone.code);
      return;
    }

    groups.set(key, { ...phone, quantity: 1, codes: [phone.code] });
  });

  return Array.from(groups.values());
}

function whatsappHref(phone: UsedPhoneGroup) {
  const message = [
    "Hola! Quiero consultar por este usado seleccionado:",
    `${phone.model} - ${phone.color} - ${phone.storageGb ? `${phone.storageGb} GB` : "Capacidad sin dato"} - Batería ${phone.batteryHealth}%`,
    `USD ${phone.priceUsd} - Código ${phone.codes[0]}`,
  ].join("\n");

  return `https://wa.me/5491171254322?text=${encodeURIComponent(message)}`;
}

export default function UsedPhonesClient({ phones }: { phones: UsedPhone[] }) {
  const { currency } = useCurrencyPreference();
  const lines = useMemo(
    () => Array.from(new Set(phones.map((phone) => phone.line))).sort((a, b) => b - a),
    [phones],
  );
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((response) => response.ok ? response.json() : null)
      .then((data: Settings | null) => setSettings(data))
      .catch(() => setSettings(null));
  }, []);

  const filteredPhones = activeLine
    ? phones.filter((phone) => phone.line === activeLine)
    : phones;
  const groupedPhones = groupPhones(filteredPhones);
  const groupedByLine = lines
    .filter((line) => !activeLine || line === activeLine)
    .map((line) => ({
      line,
      phones: groupedPhones.filter((phone) => phone.line === line),
      units: filteredPhones.filter((phone) => phone.line === line).length,
    }));

  return (
    <section className="mx-auto max-w-[1420px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <div className="flex flex-col gap-5 border-b border-era-line pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-black uppercase tracking-[0.18em] text-era-orange">
            Stock actualizado
          </p>
          <h2 className="mt-2 text-[28px] font-black tracking-[-0.04em] sm:text-[36px]">
            Elegí tu iPhone
          </h2>
          <p className="mt-2 text-[13px] text-era-text-muted">
            {phones.length} equipos disponibles · Cada porcentaje corresponde a la salud de la batería.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" aria-label="Filtrar por línea">
          <button
            type="button"
            onClick={() => setActiveLine(null)}
            className={`h-9 cursor-pointer rounded-full border px-4 text-[12px] font-bold transition ${
              activeLine === null
                ? "border-era-black bg-era-black text-white"
                : "border-era-line bg-white hover:border-era-black"
            }`}
          >
            Todos
          </button>
          {lines.map((line) => (
            <button
              key={line}
              type="button"
              onClick={() => setActiveLine(line)}
              className={`h-9 cursor-pointer rounded-full border px-4 text-[12px] font-bold transition ${
                activeLine === line
                  ? "border-era-black bg-era-black text-white"
                  : "border-era-line bg-white hover:border-era-black"
              }`}
            >
              iPhone {line}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-12 pt-9">
        {groupedByLine.map(({ line, phones: linePhones, units }) => (
          <section key={line} aria-labelledby={`line-${line}`}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <h3 id={`line-${line}`} className="text-[22px] font-black tracking-[-0.03em] sm:text-[28px]">
                Línea iPhone {line}<span className="text-era-orange"> *</span>
              </h3>
              <span className="text-[12px] font-bold text-era-text-muted">
                {units} {units === 1 ? "equipo" : "equipos"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {linePhones.map((phone) => {
                const prices = settings?.usd_rate
                  ? calculatePrices(phone.priceUsd, settings.usd_rate, {
                      transferMultiplier: settings.transfer_multiplier,
                      listMultiplier: settings.list_multiplier,
                    })
                  : null;

                return (
                  <article
                    key={phone.codes.join("-")}
                    className="flex min-h-[275px] flex-col rounded-[8px] border border-era-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-era-gray-niebla hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-[18px] font-black leading-tight">{phone.model}</h4>
                      </div>
                      {phone.quantity > 1 && (
                        <span className="shrink-0 rounded-full bg-[#fff1e9] px-2.5 py-1 text-[10px] font-black text-era-orange">
                          {phone.quantity} disponibles
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2 border-y border-era-line py-4 text-[11px] font-bold">
                      <span className="flex min-w-0 flex-col gap-1.5">
                        <Palette size={16} strokeWidth={1.8} />
                        <span className="truncate" title={phone.color}>{phone.color}</span>
                      </span>
                      <span className="flex flex-col gap-1.5">
                        <Database size={16} strokeWidth={1.8} />
                        {phone.storageGb ? `${phone.storageGb} GB` : "Sin dato"}
                      </span>
                      <span className="flex flex-col gap-1.5">
                        <Battery size={16} strokeWidth={1.8} />
                        {phone.batteryHealth}%
                      </span>
                    </div>

                    <div className="mt-5">
                      {prices ? (
                        <ProductPrice priceUsd={phone.priceUsd} prices={prices} />
                      ) : (
                        <p className="text-[20px] font-black text-era-orange">USD {phone.priceUsd}</p>
                      )}
                    </div>

                    <div className={`mt-auto ${currency === "ARS" ? "pt-5" : ""}`}>
                      <a
                        href={whatsappHref(phone)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-10 items-center justify-center gap-2 rounded-[4px] bg-era-black px-4 text-[12px] font-bold text-white transition hover:bg-era-blue"
                      >
                        <MessageCircle size={16} />
                        Consultar
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
