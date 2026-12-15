import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Cookie, ShieldCheck, Settings } from 'lucide-react';
import { getServerLocale } from '@/lib/server-locale';
import { getDictionary, getLocalizedAlternates, getLocalizedUrl, withLocalePath } from '@/lib/i18n';

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    const canonicalUrl = `https://www.ductedexpert.com${getLocalizedUrl('cookiesPolicy', locale)}`;

    return {
        title: `${dict.footer.cookiesPolicy} | DuctedExpert`,
        description: "Cookie and local storage preferences policy for DuctedExpert.com.",
        alternates: {
            canonical: canonicalUrl,
            languages: getLocalizedAlternates('cookiesPolicy'),
        },
        robots: {
            index: false,
            follow: true,
        },
    };
}

export default async function CookiesPolicyPage() {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    const isRtl = locale === 'ar';

    return (
        <main className={`min-h-screen bg-slate-50/60 py-16 ${isRtl ? 'font-tajawal text-right' : 'text-left'}`}>
            <div className="container mx-auto px-4 max-w-4xl space-y-8">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <Link
                        href={withLocalePath('/', locale)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#D59B2B] transition-colors"
                    >
                        <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                        <span>DuctedExpert</span>
                    </Link>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                        <Link href={getLocalizedUrl('privacyPolicy', locale)} className="hover:underline">{dict.footer.privacyPolicy}</Link>
                        <span>•</span>
                        <Link href={getLocalizedUrl('legalNotice', locale)} className="hover:underline">{dict.footer.legalNotice}</Link>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/80 shadow-sm">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wider mb-4">
                        <Cookie className="w-4 h-4 text-[#D59B2B]" />
                        <span>Cookies & Local Storage</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#1F2D3D] mb-2">
                        {dict.footer.cookiesPolicy}
                    </h1>
                    <p className="text-sm font-bold text-[#D59B2B] uppercase tracking-wider">
                        DUCTEDEXPERT.COM — EXCEED DIGITAL SAS
                    </p>
                </div>

                <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/80 shadow-sm space-y-8 text-slate-700 leading-relaxed text-sm md:text-base">
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <ShieldCheck className="w-5 h-5 text-[#D59B2B]" />
                            <span>1. Strictly Necessary Cookies & Storage</span>
                        </h2>
                        <p>
                            DuctedExpert.com uses minimal technical cookies and local storage entries required for platform operation:
                        </p>
                        <div className="overflow-x-auto pt-2">
                            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                                <thead className="bg-slate-100 text-slate-700 font-bold uppercase">
                                    <tr>
                                        <th className="p-3 border-b border-slate-200">Identifier</th>
                                        <th className="p-3 border-b border-slate-200">Provider</th>
                                        <th className="p-3 border-b border-slate-200">Purpose</th>
                                        <th className="p-3 border-b border-slate-200">Duration</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 text-slate-600">
                                    <tr>
                                        <td className="p-3 font-semibold text-slate-900">NEXT_LOCALE</td>
                                        <td className="p-3">DuctedExpert.com</td>
                                        <td className="p-3">Remembers selected language edition (EN, DE, ES, IT, FI, AR)</td>
                                        <td className="p-3">12 months</td>
                                    </tr>
                                    <tr className="bg-slate-50/50">
                                        <td className="p-3 font-semibold text-slate-900">cookie-consent</td>
                                        <td className="p-3">DuctedExpert.com</td>
                                        <td className="p-3">Stores your cookie banner choice in browser localStorage</td>
                                        <td className="p-3">Persistent</td>
                                    </tr>
                                    <tr>
                                        <td className="p-3 font-semibold text-slate-900">auth_token</td>
                                        <td className="p-3">DuctedExpert.com</td>
                                        <td className="p-3">Authenticated session security for Pro Dashboard users</td>
                                        <td className="p-3">Session / 7 days</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Settings className="w-5 h-5 text-[#D59B2B]" />
                            <span>2. Analytics & Browser Controls</span>
                        </h2>
                        <p>
                            Privacy-friendly aggregated performance telemetry (Vercel Web Analytics) is used to monitor page speed and Core Web Vitals without cross-site advertising profiles. You may clear or block cookies at any time via your browser privacy settings or contact <a href="mailto:contact@ductedexpert.com" className="text-[#D59B2B] font-semibold underline">contact@ductedexpert.com</a>.
                        </p>
                    </section>
                </div>
            </div>
        </main>
    );
}
