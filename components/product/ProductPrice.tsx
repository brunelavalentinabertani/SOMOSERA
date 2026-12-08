"use client";

import { useState } from "react";
import { formatPrice } from "../../lib/formatPrices";
import type { calculatePrices } from "../../lib/pricing";
import { type Currency, useCurrencyPreference } from "../pricing/CurrencyPreference";

type CalculatedPrices = ReturnType<typeof calculatePrices>;

function getInstallmentPlan(prices: CalculatedPrices) {
    return prices.installments.find((installment) => installment.count === 6) ?? prices.installments[0];
}

function getFinancedPrice(plan: ReturnType<typeof getInstallmentPlan>) {
    return Math.round(plan.amount) * plan.count;
}

function PreviousPrice({ price }: { price: string }) {
    return <p className="mt-2 text-[13px] font-semibold text-era-text-muted">Antes <s>{price}</s></p>;
}

export default function ProductPrice({
    priceUsd,
    prices,
    regularPrice,
    variant = "card",
}: {
    priceUsd: number;
    prices: CalculatedPrices | null;
    regularPrice?: { usd: number; ars: CalculatedPrices | null };
    variant?: "card" | "detail";
}) {
    const { currency, currencyRevision } = useCurrencyPreference();
    const [localCurrency, setLocalCurrency] = useState<{
        currency: Currency;
        globalRevision: number;
    } | null>(null);
    const isDetail = variant === "detail";
    const displayCurrency =
        isDetail && localCurrency?.globalRevision === currencyRevision
            ? localCurrency.currency
            : currency;
    if (displayCurrency === "USD" || !prices) {
        return (
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className={`${isDetail ? "text-[13px]" : "text-[11px]"} font-bold uppercase tracking-[0.08em] text-era-text-muted`}>
                        Precio abonando en USD
                    </p>
                    {regularPrice && <PreviousPrice price={`USD ${formatPrice(regularPrice.usd)}`} />}
                    <p className={`${isDetail ? "mt-1 text-[34px] sm:text-[38px]" : "mt-1 text-[20px]"} font-black leading-none text-era-orange`}>
                        {regularPrice && <span className="mr-2 align-middle text-[13px] font-bold text-era-black">Ahora</span>}
                        USD {formatPrice(priceUsd)}
                    </p>
                </div>

                {isDetail && prices && (
                    <button
                        type="button"
                        onClick={() => setLocalCurrency({ currency: "ARS", globalRevision: currencyRevision })}
                        className="cursor-pointer rounded-[5px] border border-era-orange bg-[#fff6f1] px-4 py-3 text-left text-[12px] font-bold leading-tight text-era-black transition hover:bg-era-orange hover:text-white"
                    >
                        Ver precio en ARS
                    </button>
                )}
            </div>
        );
    }

    const installmentPlan = getInstallmentPlan(prices);
    const financedPrice = getFinancedPrice(installmentPlan);
    const regularArs = regularPrice?.ars;

    return (
        <div className={isDetail ? "space-y-4" : "space-y-3"}>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    {regularArs && <PreviousPrice price={`$${formatPrice(getFinancedPrice(getInstallmentPlan(regularArs)))}`} />}
                    <p aria-live="polite" className={`${isDetail ? "text-[32px] sm:text-[36px]" : "text-[20px]"} font-black leading-none text-era-black`}>
                        {regularArs && <span className="mr-2 align-middle text-[13px] font-bold">Ahora</span>}
                        ${formatPrice(financedPrice)}
                    </p>
                </div>

                {isDetail && (
                    <button
                        type="button"
                        onClick={() => setLocalCurrency({ currency: "USD", globalRevision: currencyRevision })}
                        className="max-w-[220px] cursor-pointer rounded-[5px] border border-era-orange bg-[#fff6f1] px-4 py-3 text-left text-[12px] font-bold leading-tight text-era-black transition hover:bg-era-orange hover:text-white"
                    >
                        Obtené un mejor precio abonando en USD
                    </button>
                )}
            </div>

            <p className={`${isDetail ? "text-[15px]" : "text-[12px]"} font-bold text-era-text-muted`}>
                6 cuotas sin interés de ${formatPrice(installmentPlan.amount)}
            </p>

            {regularArs ? (
                <div className="text-[13px] font-semibold">
                    <p>Transferencia bancaria</p>
                    <p className="mt-1 text-era-text-muted">Antes <s>${formatPrice(regularArs.transferPrice)}</s></p>
                    <p className="mt-1 font-bold text-era-orange">Ahora ${formatPrice(prices.transferPrice)}</p>
                </div>
            ) : (
                <p className={`${isDetail ? "text-[16px]" : "text-[13px]"} font-bold text-era-orange`}>
                    Transferencia bancaria: ${formatPrice(prices.transferPrice)}
                </p>
            )}
        </div>
    );
}
