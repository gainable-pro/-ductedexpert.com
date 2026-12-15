import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Lock, ShieldCheck, UserCheck, Database } from 'lucide-react';
import { getServerLocale } from '@/lib/server-locale';
import { getDictionary, getLocalizedAlternates, getLocalizedUrl, withLocalePath } from '@/lib/i18n';

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    const canonicalUrl = `https://www.ductedexpert.com${getLocalizedUrl('privacyPolicy', locale)}`;

    return {
        title: `${dict.footer.privacyPolicy} | DuctedExpert`,
        description: "GDPR and international personal data protection policy for DuctedExpert.com.",
        alternates: {
            canonical: canonicalUrl,
            languages: getLocalizedAlternates('privacyPolicy'),
        },
        robots: {
            index: false,
            follow: true,
        },
    };
}

export default async function PrivacyPolicyPage() {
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
                        <Link href={getLocalizedUrl('legalNotice', locale)} className="hover:underline">{dict.footer.legalNotice}</Link>
                        <span>•</span>
                        <Link href={getLocalizedUrl('cookiesPolicy', locale)} className="hover:underline">{dict.footer.cookiesPolicy}</Link>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/80 shadow-sm">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase tracking-wider mb-4">
                        <Lock className="w-4 h-4 text-emerald-600" />
                        <span>GDPR & Data Protection</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#1F2D3D] mb-2">
                        {dict.footer.privacyPolicy}
                    </h1>
                    <p className="text-sm font-bold text-[#D59B2B] uppercase tracking-wider">
                        DUCTEDEXPERT.COM — EXCEED DIGITAL SAS
                    </p>
                </div>

                <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/80 shadow-sm space-y-8 text-slate-700 leading-relaxed text-sm md:text-base">
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <ShieldCheck className="w-5 h-5 text-[#D59B2B]" />
                            <span>1. Data Controller & Zero Lead-Resale Commitment</span>
                        </h2>
                        <p>
                            Personal data collected on <strong>www.ductedexpert.com</strong> is controlled by <strong>EXCEED DIGITAL SAS</strong> (60 Rue François 1er, 75008 Paris, France — <a href="mailto:contact@ductedexpert.com" className="text-[#D59B2B] underline">contact@ductedexpert.com</a>).
                        </p>
                        <p>
                            DuctedExpert never sells or auctions user contact details to third-party lead brokers or call centers. Project inquiries are transmitted strictly to the specific HVAC contractor(s) or engineering office(s) selected or requested by the user.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Database className="w-5 h-5 text-[#D59B2B]" />
                            <span>2. Categories of Data Processed & Retention</span>
                        </h2>
                        <ul className="list-disc list-inside space-y-1.5 text-sm">
                            <li><strong>Project Inquiries:</strong> Name, email, phone number, city/country, and HVAC project specifications submitted voluntarily via quote forms.</li>
                            <li><strong>Professional Accounts:</strong> Corporate identity, representative contact details, trade licenses, insurance certificates, and billing records (retained per statutory accounting rules).</li>
                            <li><strong>Technical Security Logs:</strong> Session authentication tokens, IP security logs, and cookie consent status.</li>
                        </ul>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <UserCheck className="w-5 h-5 text-[#D59B2B]" />
                            <span>3. Your Privacy Rights</span>
                        </h2>
                        <p>
                            Under GDPR, UK GDPR, and applicable international privacy laws, you may exercise your rights of access, correction, erasure, restriction, portability, or objection at any time by emailing <a href="mailto:contact@ductedexpert.com" className="text-[#D59B2B] font-semibold underline">contact@ductedexpert.com</a>.
                        </p>
                    </section>
                </div>
            </div>
        </main>
    );
}
