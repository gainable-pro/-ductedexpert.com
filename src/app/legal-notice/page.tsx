import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Building2, Server, Scale, ShieldCheck, Mail } from 'lucide-react';
import { getServerLocale } from '@/lib/server-locale';
import { getDictionary, getLocalizedAlternates, getLocalizedUrl, withLocalePath } from '@/lib/i18n';

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    const canonicalUrl = `https://www.ductedexpert.com${getLocalizedUrl('legalNotice', locale)}`;

    return {
        title: `${dict.footer.legalNotice} | DuctedExpert`,
        description: "Official publisher, hosting, and intellectual property legal notice for DuctedExpert.com.",
        alternates: {
            canonical: canonicalUrl,
            languages: getLocalizedAlternates('legalNotice'),
        },
        robots: {
            index: false,
            follow: true,
        },
    };
}

export default async function LegalNoticePage() {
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
                        <Link href={getLocalizedUrl('termsOfUse', locale)} className="hover:underline">{dict.footer.termsOfUse}</Link>
                        <span>•</span>
                        <Link href={getLocalizedUrl('termsOfSale', locale)} className="hover:underline">{dict.footer.termsOfSale}</Link>
                        <span>•</span>
                        <Link href={getLocalizedUrl('privacyPolicy', locale)} className="hover:underline">{dict.footer.privacyPolicy}</Link>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/80 shadow-sm">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold uppercase tracking-wider mb-4">
                        <Scale className="w-4 h-4 text-[#D59B2B]" />
                        <span>Official Regulatory Notice</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#1F2D3D] mb-2">
                        {dict.footer.legalNotice}
                    </h1>
                    <p className="text-sm font-bold text-[#D59B2B] uppercase tracking-wider">
                        DUCTEDEXPERT.COM — EXCEED DIGITAL SAS
                    </p>
                </div>

                <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/80 shadow-sm space-y-8 text-slate-700 leading-relaxed text-sm md:text-base">
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Building2 className="w-5 h-5 text-[#D59B2B]" />
                            <span>1. Platform Publisher</span>
                        </h2>
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1.5 text-sm">
                            <p><strong>Platform:</strong> www.ductedexpert.com (DuctedExpert)</p>
                            <p><strong>Corporate Entity:</strong> EXCEED DIGITAL SAS (Simplified Joint-Stock Company)</p>
                            <p><strong>Registered Office:</strong> 60 Rue François 1er, 75008 Paris, France</p>
                            <p><strong>Contact Email:</strong> <a href="mailto:contact@ductedexpert.com" className="text-[#D59B2B] font-semibold underline">contact@ductedexpert.com</a></p>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Server className="w-5 h-5 text-[#D59B2B]" />
                            <span>2. Cloud Infrastructure & Hosting</span>
                        </h2>
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1 text-sm">
                            <p className="font-bold text-slate-900">Vercel Inc.</p>
                            <p>440 N Barranca Ave #4133, Covina, CA 91723, United States</p>
                            <p><a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-[#D59B2B] underline">https://vercel.com</a></p>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <ShieldCheck className="w-5 h-5 text-[#D59B2B]" />
                            <span>3. Platform Role & Independence of Contractors</span>
                        </h2>
                        <p>
                            DuctedExpert.com is an independent digital directory and direct-connection platform specializing in concealed ducted air conditioning, VRF/VRV multi-zone climate systems, and central HVAC engineering.
                        </p>
                        <p>
                            Listed HVAC contractors and MEP engineering offices operate as independent legal entities responsible for their own surveys, quotes, licenses, insurance coverage, and project execution. DuctedExpert charges 0% sales commission on project contracts agreed between property owners and professionals.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-[#1F2D3D] flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Mail className="w-5 h-5 text-[#D59B2B]" />
                            <span>4. Intellectual Property & Inquiries</span>
                        </h2>
                        <p>
                            All original texts, brand marks, software architecture, graphics, and directory structures on www.ductedexpert.com are protected under international intellectual property and database protection laws. Any unauthorized scraping, reproduction, or commercial extraction is prohibited.
                        </p>
                        <p>
                            For legal notices, compliance inquiries, or data protection requests: <a href="mailto:contact@ductedexpert.com" className="text-[#D59B2B] font-semibold underline">contact@ductedexpert.com</a>.
                        </p>
                    </section>
                </div>
            </div>
        </main>
    );
}
