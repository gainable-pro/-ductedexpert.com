"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Eye,
    EyeOff,
    Building2,
    Briefcase,
    CheckCircle2,
    Lock,
    ArrowRight,
    PhoneCall,
    Mail,
} from "lucide-react";
import { useLanguage } from "@/components/layout/language-provider";
import { INTERNATIONAL_COUNTRIES, translateTerm, withLocalePath } from "@/lib/i18n";

const LOCALE_DEFAULT_COUNTRY: Record<string, string> = {
    en: "United Kingdom",
    de: "Germany",
    fi: "Finland",
    es: "Spain",
    it: "Italy",
    ar: "United Arab Emirates",
};

export function SignUpForm() {
    const { locale, t } = useLanguage();
    const [selectedPlan, setSelectedPlan] = useState<'societe' | 'bureau_etude' | null>(null);
    const [billingInterval, setBillingInterval] = useState<'yearly' | 'monthly'>('yearly');
    const formRef = useRef<HTMLDivElement>(null);

    const [formData, setFormData] = useState({
        representativeName: "",
        email: "",
        telephone: "",
        password: "",
        confirmPassword: "",
        showPassword: false,
        nomEntreprise: "",
        adresse: "",
        codePostal: "",
        ville: "",
        siret: "",
        tvaNumber: "",
        pays: LOCALE_DEFAULT_COUNTRY[locale] || "United Kingdom",
        promoCode: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [showErrors, setShowErrors] = useState(false);
    const [paymentCanceledBanner, setPaymentCanceledBanner] = useState(false);

    useEffect(() => {
        const defaultCountry = LOCALE_DEFAULT_COUNTRY[locale];
        if (defaultCountry && !formData.nomEntreprise && !formData.ville) {
            setFormData(prev => ({ ...prev, pays: defaultCountry }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locale]);

    useEffect(() => {
        if (selectedPlan && formRef.current) {
            formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const refParam = params.get("ref") || params.get("promo");
            if (refParam) {
                setFormData(prev => ({ ...prev, promoCode: refParam.toUpperCase() }));
            }
            if (params.get("payment_canceled") === "1" || params.get("canceled") === "true") {
                setPaymentCanceledBanner(true);
            }
        }
    }, [selectedPlan]);

    const handleCommonChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRegister = async () => {
        if (!selectedPlan) return;

        // Fast 2-step validation (same process as Gainable.fr — advisor calls afterwards to write presentation & technical filters)
        if (
            !formData.representativeName ||
            !formData.email ||
            !formData.telephone ||
            !formData.password ||
            !formData.confirmPassword ||
            !formData.nomEntreprise ||
            !formData.adresse ||
            !formData.ville
        ) {
            setShowErrors(true);
            alert(t.signup.requiredFieldsAlert);
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            alert(t.signup.passwordMismatchAlert);
            return;
        }

        setShowErrors(false);
        setIsSubmitting(true);

        const autoDescription = `${formData.nomEntreprise}${formData.ville ? ` — ${formData.ville}` : ""}${formData.pays ? `, ${formData.pays}` : ""}.`;

        const payload = {
            ...formData,
            description: autoDescription,
            expertType: selectedPlan,
            billingInterval,
            locale,
            technologies: [],
            interventionsClim: [],
            interventionsEtude: [],
            batiments: [],
            marques: [],
            certifications: [],
        };

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || "Registration error");
                setIsSubmitting(false);
                return;
            }

            // CASE 1: Paid plan -> Redirect directly to Stripe Checkout (account + confirmation email finalized upon payment)
            if (data.mode === "STRIPE_CHECKOUT" && data.checkoutUrl) {
                window.location.href = data.checkoutUrl;
                return;
            }

            // CASE 2: Free plan (Engineering Office) -> Account created + localized email sent + auto-logged in!
            setIsSuccess(true);
            setIsSubmitting(false);
            if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        } catch (error) {
            console.error(error);
            alert("An unexpected connection error occurred.");
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="p-8 md:p-12 text-center max-w-2xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 my-8">
                <div className="flex justify-center mb-6">
                    <Image
                        src="/ductedexpert-logo.png"
                        alt="DuctedExpert.com"
                        width={210}
                        height={60}
                        className="h-12 md:h-14 w-auto object-contain"
                        priority
                    />
                </div>

                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-4">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {t.signup.autoConnectedBadge}
                </div>

                <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] mb-4">
                    {t.signup.successTitle}
                </h2>

                <p className="text-slate-600 mb-6 text-base md:text-lg leading-relaxed">
                    {t.signup.successText}
                    {formData.nomEntreprise ? ` (${formData.nomEntreprise})` : ""}
                </p>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-8 text-left rtl:text-right space-y-3 text-sm text-slate-700">
                    <div className="flex items-start gap-2.5">
                        <Mail className="w-5 h-5 text-[#D59B2B] shrink-0 mt-0.5" />
                        <p>
                            <strong className="text-[#1F2D3D]">{t.signup.confirmationEmailSentTitle}</strong>{" "}
                            {t.signup.confirmationEmailSentText}
                            {formData.email ? (
                                <span className="font-semibold text-[#1F2D3D]"> ({formData.email})</span>
                            ) : null}
                        </p>
                    </div>
                    <p className="pt-2 border-t border-slate-200/80">
                        <strong className="text-[#1F2D3D]">{t.signup.nextStepBold}</strong>{" "}
                        {t.signup.nextStepText}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-3">
                    <Button
                        className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold px-8 py-6 text-base rounded-xl shadow-lg"
                        onClick={() => (window.location.href = "/dashboard")}
                    >
                        {t.signup.goToProSpaceBtn}
                    </Button>
                    <Button
                        variant="outline"
                        className="py-6 rounded-xl"
                        onClick={() => (window.location.href = withLocalePath("/", locale))}
                    >
                        {t.signup.backHomeBtn}
                    </Button>
                </div>
            </div>
        );
    }

    const getPlanName = (p: string) => {
        if (p === 'societe') return t.signup.hvacCardTitle;
        if (p === 'bureau_etude') return t.signup.officeCardTitle;
        return "";
    };

    const formatEuro = (amount: number) => {
        if (locale === 'ar' || locale === 'en') {
            return `${amount.toLocaleString('en-US')} €`;
        }
        return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")} €`;
    };

    const getTTCPrice = (p: string) => {
        if (p === 'societe') {
            return billingInterval === 'yearly'
                ? { ht: formatEuro(1200), tva: formatEuro(240), ttc: formatEuro(1440) }
                : { ht: formatEuro(120), tva: formatEuro(24), ttc: formatEuro(144) };
        }
        return null;
    };

    return (
        <div className="w-full bg-gradient-to-b from-slate-50/50 via-white to-slate-50/35">
            {/* --- SECTION 1: PLAN SELECTION (2 Cards: Engineering Office & HVAC Company) --- */}
            <div className="max-w-5xl mx-auto px-4 py-12 mb-12">
                {paymentCanceledBanner && (
                    <div className="max-w-3xl mx-auto mb-10 p-5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 shadow-sm text-left rtl:text-right">
                        <div className="font-bold text-base mb-1">
                            {t.signup.paymentCanceledTitle}
                        </div>
                        <p className="text-sm text-amber-900 leading-relaxed">
                            {t.signup.paymentCanceledText}
                        </p>
                    </div>
                )}

                <div className="text-center max-w-3xl mx-auto mb-14">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black mb-4 uppercase tracking-wider shadow-xs">
                        <span>{t.signup.promoBanner}</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4 leading-tight">
                        {t.signup.chooseTitle1}{" "}
                        <span className="bg-gradient-to-r from-[#D59B2B] to-[#b58221] bg-clip-text text-transparent">
                            {t.signup.chooseTitleHighlight}
                        </span>{" "}
                        {t.signup.chooseTitle2}
                    </h1>
                    <p className="text-slate-500 text-base md:text-lg font-light leading-relaxed max-w-2xl mx-auto mb-6">
                        {t.signup.chooseSubtitle}
                    </p>

                    <div className="mt-2 inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-xs md:text-sm font-semibold border border-emerald-100/60 shadow-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        {t.signup.zeroCommissionBadge}
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-stretch pt-4 max-w-4xl mx-auto">
                    {/* CARD 1: ENGINEERING OFFICE (BUREAU D'ÉTUDE) */}
                    <div
                        onClick={() => setSelectedPlan('bureau_etude')}
                        className={`cursor-pointer rounded-3xl p-8 border transition-all duration-300 relative flex flex-col h-full ${
                            selectedPlan === 'bureau_etude'
                                ? 'border-[#D59B2B] ring-4 ring-[#D59B2B]/20 bg-gradient-to-b from-amber-50/10 to-white shadow-xl hover:-translate-y-1'
                                : 'border-slate-200/80 hover:shadow-xl hover:border-slate-300 hover:-translate-y-1 bg-white'
                        }`}
                    >
                        <div className="mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-5 border border-emerald-100/40">
                                <Briefcase className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">{t.signup.officeCardTitle}</h3>
                            <p className="text-slate-400 text-xs mt-1">{t.signup.officeCardSub}</p>
                            <div className="mt-4">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-emerald-600 font-extrabold text-4xl tracking-tight">
                                        {t.signup.freeLabel}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200/50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                        {t.signup.first100Badge}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-slate-100 w-full mb-6" />

                        <ul className="space-y-3.5 mb-8 flex-1">
                            {t.signup.officeFeatures.map((feat, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                    <span className="leading-snug">{feat}</span>
                                </li>
                            ))}
                        </ul>

                        <div className={`mt-auto w-full py-3 px-4 rounded-xl text-center font-bold text-sm border transition-all ${
                            selectedPlan === 'bureau_etude'
                                ? 'bg-[#D59B2B] text-white border-[#D59B2B] shadow-lg shadow-[#D59B2B]/20'
                                : 'bg-slate-50 text-slate-600 border-slate-200/60 hover:bg-slate-100'
                        }`}>
                            {selectedPlan === 'bureau_etude' ? t.signup.selectedBtn : t.signup.selectOfferBtn}
                        </div>
                    </div>

                    {/* CARD 2: HVAC / CLIMATISATION EXPERT COMPANY */}
                    <div
                        onClick={() => setSelectedPlan('societe')}
                        className={`cursor-pointer rounded-3xl p-8 border-2 transition-all duration-300 relative flex flex-col h-full transform md:-translate-y-4 shadow-xl ${
                            selectedPlan === 'societe'
                                ? 'border-[#D59B2B] ring-4 ring-[#D59B2B]/20 bg-gradient-to-b from-amber-50/30 via-white to-white hover:-translate-y-5'
                                : 'border-[#D59B2B]/60 hover:shadow-2xl hover:border-[#D59B2B] hover:-translate-y-5 bg-white'
                        }`}
                    >
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-[#D59B2B] to-[#b58221] text-white px-4 py-1.5 rounded-full text-xs font-black tracking-wider uppercase shadow-md animate-pulse">
                            {t.signup.recommendedBadge}
                        </div>
                        <div className="mb-6 mt-2">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D59B2B] to-[#b58221] flex items-center justify-center text-white mb-5 shadow-md shadow-[#D59B2B]/20">
                                <Building2 className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">{t.signup.hvacCardTitle}</h3>
                            <p className="text-slate-400 text-xs mt-1">{t.signup.hvacCardSub}</p>

                            {/* Interval Toggle */}
                            <div className="flex items-center gap-1 mt-5 mb-4 bg-slate-100 p-1 rounded-xl w-full border border-slate-200/40" onClick={(e) => e.stopPropagation()}>
                                <button
                                    type="button"
                                    className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${billingInterval === 'yearly' ? 'bg-white text-[#1F2D3D] shadow-sm ring-1 ring-slate-200/30' : 'text-slate-500 hover:text-slate-800'}`}
                                    onClick={() => setBillingInterval('yearly')}
                                >
                                    {t.signup.yearly}
                                </button>
                                <button
                                    type="button"
                                    className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${billingInterval === 'monthly' ? 'bg-[#1F2D3D] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                    onClick={() => setBillingInterval('monthly')}
                                >
                                    {t.signup.monthly}
                                </button>
                            </div>

                            <div className="mt-4">
                                <div className="flex items-baseline gap-2">
                                    <span dir="ltr" className="text-[#D59B2B] font-black text-4xl tracking-tight inline-block [unicode-bidi:isolate]">
                                        {billingInterval === 'yearly' ? formatEuro(1200) : formatEuro(120)}
                                    </span>
                                    <span dir="ltr" className="text-base text-slate-400 line-through font-semibold inline-block [unicode-bidi:isolate]">
                                        {billingInterval === 'yearly' ? formatEuro(1550) : formatEuro(160)}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 mt-1 flex-wrap">
                                    <span className="text-xs text-slate-500 font-medium">
                                        {billingInterval === 'yearly' ? t.signup.perYearExclTax : t.signup.perMonthExclTax}
                                    </span>
                                    <span className="text-[10px] font-black text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-1">
                                        <span>🔥</span> {t.signup.privilegeRate}
                                    </span>
                                </div>
                            </div>

                            {/* Flash Promo Box */}
                            <div className="mt-3.5 p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/15 to-amber-500/10 border border-amber-300/90 text-left rtl:text-right relative overflow-hidden">
                                <div className="flex items-center gap-1.5">
                                    <span className="flex h-2 w-2 relative shrink-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D59B2B]"></span>
                                    </span>
                                    <span className="text-[11px] font-black text-amber-900 uppercase tracking-wide">
                                        ⚡ {t.signup.partnerOfferBadge}
                                    </span>
                                </div>
                                <div className="text-[11px] font-bold text-amber-800 mt-1">
                                    {t.signup.partnerOfferSubtitle}
                                </div>
                                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                                    {t.signup.partnerOfferTextBefore}
                                    <strong>{t.signup.partnerOfferDiscountBold}</strong>
                                    {t.signup.partnerOfferTextMiddle}
                                    <strong>{t.signup.partnerOfferBaseRateBold}</strong>.
                                </p>
                            </div>

                            {/* Commitment Note */}
                            <div className="mt-3 text-[11px] leading-relaxed text-slate-500 bg-amber-50/10 p-3 rounded-xl border border-amber-200/20 text-left rtl:text-right">
                                <span className="text-[#D59B2B] font-bold">
                                    {billingInterval === 'monthly' ? t.signup.commitmentTitleMonthly : t.signup.commitmentTitleYearly}
                                </span>
                                <br />
                                {billingInterval === 'monthly' ? t.signup.commitmentCancelMonthly : t.signup.commitmentCancelYearly}
                            </div>
                        </div>

                        <div className="h-px bg-slate-100 w-full mb-6" />

                        <ul className="space-y-3.5 mb-8 flex-1">
                            {t.signup.hvacFeatures.map((feat, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-800 font-semibold">
                                    <CheckCircle2 className="w-4 h-4 text-[#D59B2B] shrink-0 mt-0.5" />
                                    <span className="leading-snug">{feat}</span>
                                </li>
                            ))}
                        </ul>

                        <div className={`mt-auto w-full py-3.5 px-4 rounded-xl text-center font-bold text-sm transition-all duration-300 ${
                            selectedPlan === 'societe'
                                ? 'bg-gradient-to-r from-[#D59B2B] to-[#b58221] text-white shadow-lg shadow-[#D59B2B]/20'
                                : 'bg-[#1F2D3D] text-white hover:bg-slate-800 hover:shadow-lg'
                        }`}>
                            {selectedPlan === 'societe' ? t.signup.selectedBtn : t.signup.selectExpertOfferBtn}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- SECTION 2: FAST 2-STEP REGISTRATION FORM + SUMMARY (Same process as Gainable.fr) --- */}
            {selectedPlan && (
                <div ref={formRef} className="max-w-7xl mx-auto px-4 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="grid lg:grid-cols-12 gap-12">

                        {/* LEFT COLUMN: THE FORM IN 2 QUICK STEPS */}
                        <div className="lg:col-span-7 space-y-8">

                            {/* BANNER: FAST 2-STEP REGISTRATION + DEDICATED ADVISOR */}
                            <div className="bg-gradient-to-r from-[#1F2D3D] to-slate-800 text-white p-5 md:p-6 rounded-2xl shadow-md border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-[#D59B2B]/20 border border-[#D59B2B]/40 flex items-center justify-center shrink-0">
                                    <PhoneCall className="w-6 h-6 text-[#D59B2B]" />
                                </div>
                                <div className="space-y-1 text-left rtl:text-right">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="bg-[#D59B2B] text-white text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                                            {t.signup.fast2StepBadge}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-200 leading-relaxed pt-0.5">
                                        {t.signup.fast2StepText}
                                    </p>
                                </div>
                            </div>

                            {/* STEP 1 / 2: CONTACT DETAILS */}
                            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
                                <div className="flex items-center justify-between mb-6 gap-2">
                                    <h2 className="text-2xl font-bold text-[#1F2D3D] flex items-center gap-2.5">
                                        <span className="w-8 h-8 rounded-full bg-[#1F2D3D] text-white flex items-center justify-center text-sm font-bold shrink-0">1</span>
                                        {t.signup.step1Title}
                                    </h2>
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-3 py-1 rounded-full shrink-0">
                                        {t.signup.step1Badge}
                                    </span>
                                </div>

                                <div className="grid gap-5">
                                    <div className="space-y-2">
                                        <Label>{t.signup.repNameLabel} <span className="text-red-500">*</span></Label>
                                        <Input
                                            name="representativeName"
                                            value={formData.representativeName}
                                            onChange={handleCommonChange}
                                            placeholder="John Smith"
                                            className={showErrors && !formData.representativeName ? "border-red-500" : ""}
                                        />
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>{t.signup.emailLabel} <span className="text-red-500">*</span></Label>
                                            <Input
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleCommonChange}
                                                placeholder="contact@company.com"
                                                className={showErrors && !formData.email ? "border-red-500" : ""}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{t.signup.phoneLabel} <span className="text-red-500">*</span></Label>
                                            <Input
                                                name="telephone"
                                                type="tel"
                                                value={formData.telephone}
                                                onChange={handleCommonChange}
                                                placeholder="+44 20 1234 5678"
                                                className={showErrors && !formData.telephone ? "border-red-500" : ""}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>{t.signup.passwordLabel} <span className="text-red-500">*</span></Label>
                                            <div className="relative">
                                                <Input
                                                    name="password"
                                                    type={formData.showPassword ? "text" : "password"}
                                                    value={formData.password}
                                                    onChange={handleCommonChange}
                                                    className={showErrors && !formData.password ? "border-red-500" : ""}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                                                    className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                                >
                                                    {formData.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{t.signup.confirmPasswordLabel} <span className="text-red-500">*</span></Label>
                                            <Input
                                                name="confirmPassword"
                                                type="password"
                                                value={formData.confirmPassword}
                                                onChange={handleCommonChange}
                                                className={showErrors && !formData.confirmPassword ? "border-red-500" : ""}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* STEP 2 / 2: COMPANY DETAILS */}
                            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
                                <div className="flex items-center justify-between mb-6 gap-2">
                                    <h2 className="text-2xl font-bold text-[#1F2D3D] flex items-center gap-2.5">
                                        <span className="w-8 h-8 rounded-full bg-[#1F2D3D] text-white flex items-center justify-center text-sm font-bold shrink-0">2</span>
                                        {t.signup.step2Title}
                                    </h2>
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#D59B2B] bg-amber-50 border border-amber-200 px-3 py-1 rounded-full shrink-0">
                                        {t.signup.step2Badge}
                                    </span>
                                </div>

                                <div className="space-y-5">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>{t.signup.countryLabel} <span className="text-red-500">*</span></Label>
                                            <Select value={formData.pays} onValueChange={(val) => setFormData(prev => ({ ...prev, pays: val }))}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    {INTERNATIONAL_COUNTRIES.map((c) => (
                                                        <SelectItem key={c.value} value={c.value}>
                                                            {c.flag} {translateTerm(c.value, locale)}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{t.signup.companyNameLabel} <span className="text-red-500">*</span></Label>
                                            <Input
                                                name="nomEntreprise"
                                                value={formData.nomEntreprise}
                                                onChange={handleCommonChange}
                                                placeholder="Ducted HVAC Solutions Ltd."
                                                className={showErrors && !formData.nomEntreprise ? "border-red-500" : ""}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>{t.signup.companyIdLabel}</Label>
                                            <Input
                                                name="siret"
                                                value={formData.siret}
                                                onChange={handleCommonChange}
                                                placeholder={t.signup.companyIdPlaceholder}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{t.signup.taxNumberLabel}</Label>
                                            <Input
                                                name="tvaNumber"
                                                value={formData.tvaNumber}
                                                onChange={handleCommonChange}
                                                placeholder="VAT / Tax ID"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>{t.signup.addressLabel} <span className="text-red-500">*</span></Label>
                                        <Input
                                            name="adresse"
                                            value={formData.adresse}
                                            onChange={handleCommonChange}
                                            className={showErrors && !formData.adresse ? "border-red-500" : ""}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <Label className="text-xs text-slate-500">{t.signup.postalCodePlaceholder}</Label>
                                            <Input
                                                name="codePostal"
                                                placeholder={t.signup.postalCodePlaceholder}
                                                value={formData.codePostal}
                                                onChange={handleCommonChange}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs text-slate-500">{t.signup.cityPlaceholder} <span className="text-red-500">*</span></Label>
                                            <Input
                                                name="ville"
                                                placeholder={t.signup.cityPlaceholder}
                                                value={formData.ville}
                                                onChange={handleCommonChange}
                                                className={showErrors && !formData.ville ? "border-red-500" : ""}
                                            />
                                        </div>
                                    </div>

                                    {/* Reassuring Dedicated Advisor Callout (Replaces Company Description & Step 3) */}
                                    <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/90 flex items-start gap-3 text-left rtl:text-right">
                                        <PhoneCall className="w-5 h-5 text-[#D59B2B] shrink-0 mt-0.5" />
                                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                                            <strong className="text-[#1F2D3D]">{t.signup.advisorBoxBold}</strong>{" "}
                                            {t.signup.advisorBoxText}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: STICKY ORDER SUMMARY */}
                        <div className="lg:col-span-5">
                            <div className="sticky top-24">
                                <div className="bg-[#1F2D3D] text-white rounded-2xl shadow-xl overflow-hidden">
                                    <div className="p-6 md:p-8">
                                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                            <Lock className="w-5 h-5 text-[#D59B2B]" />
                                            {t.signup.summaryTitle}
                                        </h3>

                                        <div className="space-y-6">
                                            <div className="pb-6 border-b border-slate-700">
                                                <div className="flex justify-between items-start gap-3 mb-4">
                                                    <div>
                                                        <div className="text-slate-400 text-sm mb-1">{t.signup.selectedPlanLabel}</div>
                                                        <div className="font-bold text-lg text-[#D59B2B]">{getPlanName(selectedPlan)}</div>
                                                    </div>
                                                    <div className="text-right rtl:text-left shrink-0">
                                                        <div className="font-bold text-xl text-white">
                                                            {selectedPlan === 'societe' ? (
                                                                <>
                                                                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">
                                                                        {billingInterval === 'yearly' ? formatEuro(1200) : formatEuro(120)}
                                                                    </span>
                                                                    <span>
                                                                        {billingInterval === 'yearly' ? t.signup.perYearExclTax : t.signup.perMonthExclTax}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                t.signup.freeLabel
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {getTTCPrice(selectedPlan) && (() => {
                                                    const prices = getTTCPrice(selectedPlan)!;
                                                    return (
                                                        <div className="bg-slate-800/60 rounded-xl p-4 text-sm space-y-2">
                                                            <div className="flex justify-between text-slate-300">
                                                                <span>{t.signup.subtotalExclTax}</span>
                                                                <span dir="ltr" className="inline-block [unicode-bidi:isolate]">{prices.ht}</span>
                                                            </div>
                                                            <div className="flex justify-between text-slate-400">
                                                                <span>{t.signup.vatLabel}</span>
                                                                <span dir="ltr" className="inline-block [unicode-bidi:isolate]">+ {prices.tva}</span>
                                                            </div>
                                                            <div className="flex justify-between font-bold text-white border-t border-slate-600 pt-2">
                                                                <span>{t.signup.totalInclTax}</span>
                                                                <span dir="ltr" className="text-[#D59B2B] inline-block [unicode-bidi:isolate]">{prices.ttc}</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })()}
                                            </div>

                                            <ul className="space-y-3">
                                                <li className="flex gap-3 text-sm text-slate-300">
                                                    <CheckCircle2 className="w-5 h-5 text-[#D59B2B] shrink-0" />
                                                    <span>{t.signup.noHiddenRenewal}</span>
                                                </li>
                                                <li className="flex gap-3 text-sm text-slate-300">
                                                    <CheckCircle2 className="w-5 h-5 text-[#D59B2B] shrink-0" />
                                                    <span>{t.signup.instantVisibility}</span>
                                                </li>
                                                <li className="flex gap-3 text-sm text-slate-300">
                                                    <CheckCircle2 className="w-5 h-5 text-[#D59B2B] shrink-0" />
                                                    <span>{t.signup.advisorCallIncluded}</span>
                                                </li>
                                                <li className="flex gap-3 text-sm text-slate-300">
                                                    <CheckCircle2 className="w-5 h-5 text-[#D59B2B] shrink-0" />
                                                    <span>{t.signup.techSupportIncluded}</span>
                                                </li>
                                            </ul>

                                            <div className="pt-4 border-t border-slate-700 space-y-2">
                                                <label className="text-xs text-slate-400 font-semibold block">{t.signup.promoCodeLabel}</label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        name="promoCode"
                                                        placeholder="PROMO -5% / -10%"
                                                        value={formData.promoCode}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, promoCode: e.target.value.toUpperCase() }))}
                                                        className="bg-slate-800 border-slate-600 text-white font-mono text-sm uppercase tracking-wider"
                                                    />
                                                </div>
                                            </div>

                                            <div className="pt-6">
                                                <Button
                                                    onClick={handleRegister}
                                                    disabled={isSubmitting}
                                                    className="w-full bg-[#D59B2B] hover:bg-[#b88622] text-white py-6 text-lg font-bold rounded-xl shadow-lg transition-transform hover:scale-[1.02]"
                                                >
                                                    {isSubmitting ? "..." : (
                                                        <span className="flex items-center gap-2">
                                                            {selectedPlan === 'bureau_etude' ? t.signup.submitFreeBtn : t.signup.submitPayBtn}
                                                            <ArrowRight className="w-5 h-5 rtl:rotate-180" />
                                                        </span>
                                                    )}
                                                </Button>
                                                <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-2">
                                                    <Lock className="w-3 h-3" />{" "}
                                                    {selectedPlan === 'bureau_etude' ? t.signup.noCardImmediateNote : t.signup.secureStripeNote}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-slate-800 p-4 text-center text-xs text-slate-400">
                                        {t.signup.termsAcceptNote}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}
