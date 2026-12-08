"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/layout/language-provider";
import { LOCALE_LABELS, SUPPORTED_LOCALES, Locale, getLocalizedUrl, findRouteByPath, withLocalePath } from "@/lib/i18n";
import { CountryFlag } from "@/components/ui/country-flag";

const ARTICLES_LABEL: Record<Locale, string> = {
    en: "Articles",
    de: "Artikel",
    fi: "Artikkelit",
    es: "Artículos",
    it: "Articoli",
    ar: "المقالات",
};

export function Footer() {
    const { locale, t } = useLanguage();
    const pathname = usePathname() || "/";
    const routeMatch = findRouteByPath(pathname);

    return (
        <footer className="bg-[#0F172A] text-slate-400 border-t border-slate-800/80">
            <div className="container mx-auto px-4 py-14">
                {/* International SEO Language Links */}
                <div className="flex justify-center items-center flex-wrap gap-2.5 pb-10 mb-10 border-b border-slate-800/80 text-xs font-medium">
                    {SUPPORTED_LOCALES.map((loc) => {
                        const targetUrl = routeMatch?.routeKey
                            ? getLocalizedUrl(routeMatch.routeKey, loc)
                            : withLocalePath(pathname, loc);
                        return (
                            <Link
                                key={loc}
                                href={targetUrl}
                                className={`px-3 py-1.5 rounded-md border transition-colors inline-flex items-center ${
                                    locale === loc
                                        ? "border-[#D59B2B]/70 text-[#D59B2B] bg-[#D59B2B]/10"
                                        : "border-slate-800 text-slate-400 hover:text-white hover:border-slate-600"
                                }`}
                            >
                                <span className="hidden sm:inline-flex items-center mr-1.5 rtl:mr-0 rtl:ml-1.5">
                                    <CountryFlag code={LOCALE_LABELS[loc].flagCode} alt={LOCALE_LABELS[loc].name} className="w-3.5 h-2.5" />
                                </span>
                                <span>{LOCALE_LABELS[loc].name}</span>
                            </Link>
                        );
                    })}
                    <a
                        href="https://www.gainable.fr"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-md border border-slate-800 text-slate-300 hover:text-[#D59B2B] hover:border-[#D59B2B]/60 transition-colors inline-flex items-center"
                        title="Gainable.fr - Réseau officiel France"
                    >
                        <span className="hidden sm:inline-flex items-center mr-1.5 rtl:mr-0 rtl:ml-1.5">
                            <CountryFlag code="fr" alt="France" className="w-3.5 h-2.5" />
                        </span>
                        <span>France (Gainable.fr) ↗</span>
                    </a>
                    <a
                        href="https://www.gainable.ma"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-md border border-slate-800 text-slate-300 hover:text-[#D59B2B] hover:border-[#D59B2B]/60 transition-colors inline-flex items-center"
                        title="Gainable.ma - Réseau officiel Maroc"
                    >
                        <span className="hidden sm:inline-flex items-center mr-1.5 rtl:mr-0 rtl:ml-1.5">
                            <CountryFlag code="ma" alt="Morocco" className="w-3.5 h-2.5" />
                        </span>
                        <span>Morocco (Gainable.ma) ↗</span>
                    </a>
                </div>

                {/* Structured 4-column footer */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800/80">
                    {/* Brand */}
                    <div className="space-y-3">
                        <span className="text-xl font-bold text-white tracking-tight block">
                            DuctedExpert.com
                        </span>
                        <p className="text-sm text-slate-400 leading-relaxed">
                            {t.home.metaDesc}
                        </p>
                    </div>

                    {/* Directory & Services */}
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-4">
                            {t.nav.experts}
                        </h3>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <Link href={getLocalizedUrl('findInstaller', locale)} className="text-slate-300 hover:text-[#D59B2B] transition-colors">
                                    {t.footer.findInstaller}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('airConditioning', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.nav.climatisation}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('engineeringOffice', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.nav.bureauEtude}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('verifiedExpert', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.nav.verifiedExpert}
                                </Link>
                            </li>
                            <li>
                                <Link href={withLocalePath("/articles", locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {ARTICLES_LABEL[locale] || "Articles"}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Platform & Pros */}
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-4">
                            {t.footer.proSpace}
                        </h3>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <Link href={withLocalePath("/inscription", locale)} className="text-slate-300 hover:text-[#D59B2B] transition-colors">
                                    {t.footer.proSpace}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('whyDuctedExpert', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.footer.whyDuctedExpert}
                                </Link>
                            </li>
                            <li>
                                <Link href={withLocalePath("/carrieres", locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.nav.careers}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('contact', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.footer.contact}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-4">
                            {t.footer.legalNotice}
                        </h3>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <Link href={getLocalizedUrl('legalNotice', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.footer.legalNotice}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('privacyPolicy', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.footer.privacyPolicy}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('cookiesPolicy', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.footer.cookiesPolicy}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('termsOfUse', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.footer.termsOfUse}
                                </Link>
                            </li>
                            <li>
                                <Link href={getLocalizedUrl('termsOfSale', locale)} className="hover:text-[#D59B2B] transition-colors">
                                    {t.footer.termsOfSale}
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                    <p>&copy; {new Date().getFullYear()} DuctedExpert.com. {t.footer.rightsReserved}</p>
                    <div className="flex items-center gap-5">
                        <Link href="/commercial/login" className="hover:text-slate-300 transition-colors">
                            Sales CRM
                        </Link>
                        <span className="text-slate-700" aria-hidden="true">·</span>
                        <Link href="/admin" className="hover:text-slate-300 transition-colors">
                            Admin
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
