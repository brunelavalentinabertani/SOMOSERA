"use client";

import Image from "next/image";
import Link from "next/link";
import { productPath } from "../../lib/seo";
import { catalogNavigation } from "../../lib/catalog-navigation";
import { CHRISTMAS_OFFERS_PATH } from "../../lib/christmasOffers";
import { useEffect, useState } from "react";
import { Menu, MessageCircle, Search, X } from "lucide-react";
import { useCurrencyPreference } from "../pricing/CurrencyPreference";

type SearchResult = {
    id: string;
    name: string;
    category: string | null;
    hasChristmasOffer: boolean;
};

const navItems = [
    ...catalogNavigation,
    { id: "used", label: "Usados", href: "/usados", accent: true },
    { label: "Nosotros", href: "/nosotros" },
];

const christmasTickerText = "Ofertas de navidad! Ahorra 40usd en productos seleccionados";
const christmasTickerItems = Array.from({ length: 4 }, (_, index) => (
    <span key={index} className="flex shrink-0 items-center gap-7 px-4 sm:gap-12 sm:px-6">
        {christmasTickerText}
        <span className="size-2 rotate-45 rounded-[1px] bg-[#a9e8a8]" />
    </span>
));

function ChristmasTicker() {
    return (
        <Link
            href={CHRISTMAS_OFFERS_PATH}
            aria-label={christmasTickerText}
            className="announcement-ticker block h-9 overflow-hidden bg-[#aa192c] text-[12px] font-black tracking-[0.08em] text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
        >
            <span className="announcement-ticker-track flex h-full w-max items-center whitespace-nowrap" aria-hidden="true">
                <span className="flex min-w-[100vw] shrink-0 justify-around">{christmasTickerItems}</span>
                <span className="flex min-w-[100vw] shrink-0 justify-around">{christmasTickerItems}</span>
            </span>
        </Link>
    );
}

function HeaderSearch() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const trimmedQuery = query.trim();

        if (!trimmedQuery) {
            setResults([]);
            setLoading(false);
            return;
        }

        const timeout = setTimeout(async () => {
            setLoading(true);

            try {
                const response = await fetch(`/api/products/search?q=${encodeURIComponent(trimmedQuery)}`);
                if (!response.ok) {
                    setResults([]);
                    return;
                }

                const data = (await response.json()) as SearchResult[];
                setResults(data);
            } catch {
                setResults([]);
            } finally {
                setLoading(false);
            }
        }, 250);

        return () => clearTimeout(timeout);
    }, [query]);

    return (
        <div className="relative">
            <button
                type="button"
                aria-label="Buscar productos"
                onClick={() => setOpen((value) => !value)}
                className="cursor-pointer"
            >
                <Search size={24} strokeWidth={1.8} />
            </button>

            {open && (
                <div className="fixed inset-x-4 top-[116px] z-50 border border-era-line bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-10 sm:w-[340px]">
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-era-text-muted"
                        />
                        <input
                            autoFocus
                            type="text"
                            placeholder="Buscar productos..."
                            value={query}
                            onChange={(event) => {
                                const nextQuery = event.target.value;
                                setQuery(nextQuery);

                                if (!nextQuery.trim()) {
                                    setResults([]);
                                    setLoading(false);
                                }
                            }}
                            className="h-12 w-full border-b border-era-line bg-white pl-11 pr-4 text-[13px] outline-none"
                        />
                    </div>

                    {query && (
                        <div className="max-h-[270px] overflow-y-auto">
                            {loading && (
                                <p className="px-4 py-3 text-[13px] text-era-text-muted">
                                    Buscando...
                                </p>
                            )}

                            {!loading && results.length === 0 && (
                                <p className="px-4 py-3 text-[13px] text-era-text-muted">
                                    No se encontraron resultados
                                </p>
                            )}

                            {results.map((product) => (
                                <Link
                                    key={product.id}
                                    href={productPath(product)}
                                    onClick={() => setOpen(false)}
                                    className="block border-b border-era-line px-4 py-3 text-[13px] transition hover:bg-era-white"
                                >
                                    <span className="font-bold text-era-black">{product.name}</span>
                                    {product.category && (
                                        <span className="ml-2 text-era-text-muted">
                                            {product.category}
                                        </span>
                                    )}
                                {product.hasChristmasOffer && (
                                    <span className="mt-1 block text-[11px] font-bold text-[#175a39]">Oferta de Navidad</span>
                                )}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default function EraHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { currency, openCurrencySelector } = useCurrencyPreference();
    const nextCurrency = currency === "ARS" ? "USD" : "ARS";

    return (
        <>
            <div aria-hidden="true" className="h-[108px] lg:h-[122px]" />
            <header className="fixed inset-x-0 top-0 z-50 border-b border-era-line bg-era-white/95 backdrop-blur-md">
                <ChristmasTicker />
                <div className="relative mx-auto flex h-[72px] max-w-[1420px] items-center justify-between px-5 sm:px-8 lg:h-[86px] lg:px-12">
                    <Link href="/" aria-label="ERA home" onClick={() => setMobileMenuOpen(false)}>
                        <Image
                            src="/era-logo-transparent.png"
                            alt="ERA"
                            width={1219}
                            height={367}
                            priority
                            className="h-auto w-[96px] object-contain lg:w-[116px]"
                        />
                    </Link>

                    <nav className="hidden items-center gap-5 text-[12px] font-semibold xl:flex 2xl:gap-9 2xl:text-[13px]">
                        {navItems.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={"accent" in item && item.accent
                                    ? "text-era-orange transition hover:text-era-black"
                                    : "hover:text-era-blue"}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4 lg:gap-7">
                        <button
                            type="button"
                            onClick={openCurrencySelector}
                            aria-label={`Ver precios en ${nextCurrency}`}
                            className="h-9 cursor-pointer rounded-[4px] border border-era-line bg-white px-3 text-[11px] font-black transition hover:border-era-black sm:text-[12px]"
                        >
                            Ver en {nextCurrency}
                        </button>
                        <HeaderSearch />
                        <Link
                            href="https://wa.me/5491171254322"
                            target="_blank"
                            className="hidden h-11 items-center gap-2 rounded-[4px] bg-era-black px-5 text-[13px] font-bold text-white sm:flex"
                        >
                            <MessageCircle size={18} />
                            Escribinos
                        </Link>
                        <button
                            type="button"
                            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                            aria-expanded={mobileMenuOpen}
                            onClick={() => setMobileMenuOpen((value) => !value)}
                            className="flex h-10 w-10 items-center justify-center xl:hidden"
                        >
                            {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
                        </button>
                    </div>

                    {mobileMenuOpen && (
                        <div className="absolute inset-x-0 top-full border-y border-era-line bg-white px-5 py-5 shadow-lg sm:px-8 xl:hidden">
                            <nav className="grid grid-cols-2 gap-x-6 gap-y-1 text-[14px] font-semibold sm:grid-cols-4">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={"accent" in item && item.accent
                                            ? "border-b border-era-line py-3 font-black text-era-orange"
                                            : "border-b border-era-line py-3 hover:text-era-blue"}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </nav>
                            <Link
                                href="https://wa.me/5491171254322"
                                target="_blank"
                                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-era-black text-[13px] font-bold text-white sm:hidden"
                            >
                                <MessageCircle size={18} />
                                Escribinos
                            </Link>
                        </div>
                    )}
                </div>
            </header>
        </>
    );
}
