"use client";

import Link from "next/link";
import { Globe, Menu, ChevronDown } from "lucide-react";
import Image from "next/image";
import { LoginDropdown } from "@/components/layout/login-dropdown";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { useLanguage } from "@/components/layout/language-provider";
import { LOCALE_LABELS, Locale, SUPPORTED_LOCALES, stripLocalePrefix, withLocalePath, findRouteByPath, getLocalizedUrl } from "@/lib/i18n";

function LanguageSelector({ mobile = false }: { mobile?: boolean }) {
    const { locale, setLocale } = useLanguage();
    const pathname = usePathname() || "/";
    const router = useRouter();
    const [open, setOpen] = React.useState(false);

    const handleSwitch = (newLocale: Locale) => {
        setLocale(newLocale);
        setOpen(false);
        const stripped = stripLocalePrefix(pathname);
        if (
            stripped.startsWith('/dashboard') ||
            stripped.startsWith('/admin') ||
            stripped.startsWith('/commercial')
        ) {
            router.refresh();
            return;
        }

        const routeMatch = findRouteByPath(pathname);
        let target: string;
        if (routeMatch && routeMatch.routeKey) {
            target = getLocalizedUrl(routeMatch.routeKey, newLocale);
        } else {
            target = withLocalePath(stripped, newLocale);
        }

        const search = typeof window !== 'undefined' ? window.location.search : '';
        router.push(target + search);
    };

    if (mobile) {
        return (
            <div className="flex flex-wrap items-center gap-2 py-2">
                <a
                    href="https://www.gainable.fr"
                    className="flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold border bg-slate-50 text-slate-700 border-slate-200 hover:border-[#D59B2B] transition-all"
                >
                    <span>FR ↗</span>
                </a>
                <a
                    href="https://www.gainable.ma"
                    className="flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold border bg-slate-50 text-slate-700 border-slate-200 hover:border-[#D59B2B] transition-all"
                >
                    <span>MA ↗</span>
                </a>
                {SUPPORTED_LOCALES.map((loc) => (
                    <button
                        key={loc}
                        type="button"
                        onClick={() => handleSwitch(loc)}
                        className={`flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            locale === loc
                                ? "bg-[#1F2D3D] text-white border-[#1F2D3D]"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-[#D59B2B]"
                        }`}
                    >
                        <span className="uppercase">{loc}</span>
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-[#D59B2B] text-xs font-bold text-[#1F2D3D] transition-all"
                aria-label="Select Language"
            >
                <Globe className="w-3.5 h-3.5 text-[#D59B2B]" />
                <span className="uppercase tracking-wider">{locale}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-48 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50">
                        <div className="px-3.5 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            Language
                        </div>
                        <a
                            href="https://www.gainable.fr"
                            onClick={() => setOpen(false)}
                            className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            <span className="font-medium">Français</span>
                            <span className="uppercase text-[10px] font-bold text-[#D59B2B]">FR ↗</span>
                        </a>
                        <a
                            href="https://www.gainable.ma"
                            onClick={() => setOpen(false)}
                            className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            <span className="font-medium">Maroc</span>
                            <span className="uppercase text-[10px] font-bold text-[#D59B2B]">MA ↗</span>
                        </a>
                        {SUPPORTED_LOCALES.map((loc) => (
                            <button
                                key={loc}
                                type="button"
                                onClick={() => handleSwitch(loc)}
                                className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors ${
                                    locale === loc
                                        ? "bg-amber-50 text-[#D59B2B] font-bold"
                                        : "text-slate-700 hover:bg-slate-50"
                                }`}
                            >
                                <span className="font-medium">{LOCALE_LABELS[loc].name}</span>
                                <span className="uppercase text-[10px] font-bold text-slate-400">{loc}</span>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export function Header() {
    const pathname = usePathname() || "/";
    const stripped = stripLocalePrefix(pathname);
    const isLandingPage = stripped === '/demo' || stripped.startsWith('/demo');
    const { locale, t } = useLanguage();

    const logoSrc = "/ductedexpert-logo.png";
    const logoAlt = "DuctedExpert — Concealed Ducted Air Conditioning & VRF Central HVAC Engineering";

    if (isLandingPage) {
        return (
            <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-slate-100 shadow-sm">
                <div className="container mx-auto flex py-2 items-center justify-between px-4">
                    <Link href={withLocalePath("/", locale)} className="shrink-0 flex items-center">
                        <Image
                            src={logoSrc}
                            alt={logoAlt}
                            width={224}
                            height={64}
                            sizes="(max-width: 768px) 180px, 224px"
                            className="h-14 md:h-16 w-auto object-contain"
                            priority
                        />
                    </Link>
                    <LanguageSelector />
                </div>
            </header>
        );
    }

    return (
        <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="container mx-auto flex h-16 md:h-20 items-center justify-between gap-4 px-3 sm:px-4">
                {/* Logo with explicit intrinsic width, height, and responsive sizes */}
                <Link
                    href={withLocalePath("/", locale)}
                    className="shrink-0 flex items-center transition-opacity hover:opacity-90"
                    aria-label={logoAlt}
                >
                    <Image
                        src={logoSrc}
                        alt={logoAlt}
                        width={224}
                        height={64}
                        sizes="(max-width: 640px) 160px, (max-width: 768px) 192px, 224px"
                        className="h-11 sm:h-12 md:h-14 w-auto object-contain"
                        priority
                    />
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden lg:flex items-center gap-6">
                    <Link
                        href={getLocalizedUrl('home', locale)}
                        className="text-[13.5px] font-medium text-slate-600 hover:text-[#1F2D3D] transition-colors"
                    >
                        {t.nav.experts}
                    </Link>
                    <Link
                        href={getLocalizedUrl('airConditioning', locale)}
                        className="text-[13.5px] font-medium text-slate-600 hover:text-[#1F2D3D] transition-colors"
                    >
                        {t.nav.climatisation}
                    </Link>
                    <Link
                        href={getLocalizedUrl('engineeringOffice', locale)}
                        className="text-[13.5px] font-medium text-slate-600 hover:text-[#1F2D3D] transition-colors"
                    >
                        {t.nav.bureauEtude}
                    </Link>
                    <Link
                        href={getLocalizedUrl('verifiedExpert', locale)}
                        className="text-[13.5px] font-medium text-slate-600 hover:text-[#1F2D3D] transition-colors"
                    >
                        {t.nav.verifiedExpert}
                    </Link>
                    <Link
                        href={getLocalizedUrl('whyDuctedExpert', locale)}
                        className="text-[13.5px] font-medium text-slate-600 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.whyUs}
                    </Link>
                    <Link
                        href={getLocalizedUrl('contact', locale)}
                        className="text-[13.5px] font-medium text-slate-600 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.contact}
                    </Link>
                </nav>

                {/* Right Side: Language Switcher & Pro Portal */}
                <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                    <LanguageSelector />
                    <div className="hidden md:block">
                        <LoginDropdown />
                    </div>
                    <div className="lg:hidden">
                        <MobileMenu />
                    </div>
                </div>
            </div>
        </header>
    );
}

function MobileMenu() {
    const [isOpen, setIsOpen] = React.useState(false);
    const { locale, t } = useLanguage();

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <button className="p-2 text-slate-700" aria-label="Menu">
                    <Menu className="h-6 w-6" />
                </button>
            </SheetTrigger>
            <SheetContent side={locale === "ar" ? "left" : "right"}>
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <SheetDescription className="sr-only">Main mobile menu</SheetDescription>
                <nav className="flex flex-col space-y-4 mt-8">
                    <div className="mb-2">
                        <LoginDropdown />
                    </div>
                    <LanguageSelector mobile />
                    <hr className="border-slate-100" />

                    <Link
                        href={getLocalizedUrl('home', locale)}
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-semibold text-slate-800 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.experts}
                    </Link>
                    <Link
                        href={getLocalizedUrl('airConditioning', locale)}
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-semibold text-slate-800 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.climatisation}
                    </Link>
                    <Link
                        href={getLocalizedUrl('engineeringOffice', locale)}
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-semibold text-slate-800 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.bureauEtude}
                    </Link>
                    <Link
                        href={getLocalizedUrl('verifiedExpert', locale)}
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-medium text-slate-700 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.verifiedExpert}
                    </Link>
                    <Link
                        href={getLocalizedUrl('whyDuctedExpert', locale)}
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-medium text-slate-700 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.whyUs}
                    </Link>
                    <Link
                        href={getLocalizedUrl('contact', locale)}
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-medium text-slate-700 hover:text-[#D59B2B] transition-colors"
                    >
                        {t.nav.contact}
                    </Link>
                </nav>
            </SheetContent>
        </Sheet>
    );
}
