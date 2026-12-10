export type PricingMultipliers = {
    transferMultiplier?: number; // default 1.05
    listMultiplier?: number;     // default 1.55
};

export type PricingSettings = {
    usd_rate: number;
    transfer_multiplier: number;
    list_multiplier: number;
};

const INSTALLMENT_TRANSFER_MULTIPLIER = 1.05;

export const INSTALLMENT_OPTIONS = [
    { count: 3, financingMultiplier: 1.26 },
    { count: 6, financingMultiplier: 1.34 },
    { count: 9, financingMultiplier: 1.45 },
    { count: 12, financingMultiplier: 1.55 },
] as const;

export type InstallmentCount = (typeof INSTALLMENT_OPTIONS)[number]["count"];

export function applyUsdDiscount(priceUsd: number, discountUsd: number) {
    return Math.max(0, priceUsd - discountUsd);
}

export function calculateInstallmentAmount(
    priceUsd: number,
    usdRate: number,
    count: InstallmentCount,
) {
    const option = INSTALLMENT_OPTIONS.find((item) => item.count === count);

    if (!option) return 0;

    return priceUsd * usdRate * INSTALLMENT_TRANSFER_MULTIPLIER * option.financingMultiplier / count;
}

export function calculatePrices(
    priceUsd: number,
    usdRate: number,
    multipliers?: { transferMultiplier?: number; listMultiplier?: number }
) {
    const base = priceUsd * usdRate;
    const transferPrice = base * (multipliers?.transferMultiplier ?? 1.05);
    const listPrice = transferPrice * (multipliers?.listMultiplier ?? 1.55);

    return {
        cashPrice: base,
        transferPrice,
        listPrice,
        installments: INSTALLMENT_OPTIONS.map(({ count }) => ({
            count,
            amount: calculateInstallmentAmount(priceUsd, usdRate, count),
        })),
    };
}

export function getPriceDisplay(priceUsd: number, settings: PricingSettings | null, previousPriceUsd?: number) {
    const multipliers = {
        transferMultiplier: settings?.transfer_multiplier,
        listMultiplier: settings?.list_multiplier,
    };
    const prices = settings?.usd_rate ? calculatePrices(priceUsd, settings.usd_rate, multipliers) : null;
    const regularPrice = previousPriceUsd === undefined ? undefined : {
        usd: previousPriceUsd,
        ars: settings?.usd_rate ? calculatePrices(previousPriceUsd, settings.usd_rate, multipliers) : null,
    };

    return { priceUsd, prices, regularPrice };
}
