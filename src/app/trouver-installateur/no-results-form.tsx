"use client";

import { useState } from "react";
import Link from "next/link";
import { SimpleRequestForm } from "@/components/features/contact/forms/simple-form";
import { CvcRequestForm } from "@/components/features/contact/forms/cvc-form";
import { CheckCircle, ShieldCheck, Wrench } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/layout/language-provider";
import { getFormsDictionary } from "@/lib/forms-i18n";
import { Locale, translateTerm, withLocalePath } from "@/lib/i18n";

interface NoResultsFormProps {
    location?: string;
    country?: string;
}

type FormType = 'cvc' | 'bureau';

const ONBOARDING_TEXT: Record<Locale, {
    badge: string;
    title: (area: string) => string;
    desc: string;
    proCta: string;
}> = {
    en: {
        badge: "Verified Contractor Onboarding Open",
        title: (area) => area ? `Verified Contractor Onboarding Open in ${area}` : "Verified International Contractor Onboarding Open",
        desc: "We never show unverified or out-of-country fallback listings. Submit your project brief below for direct 0% commission matching, or apply for Verified Expert accreditation if you are a licensed HVAC contractor.",
        proCta: "Licensed HVAC Contractor? Apply for Accreditation →",
    },
    de: {
        badge: "Akkreditierung für Fachbetriebe geöffnet",
        title: (area) => area ? `Akkreditierung für geprüfte Klima-Fachbetriebe in ${area} geöffnet` : "Akkreditierung für geprüfte Kälte-Klima-Fachbetriebe geöffnet",
        desc: "Wir blenden keine ungeprüften oder ausländischen Ersatzprofile ein. Senden Sie unten Ihre Projektanfrage für eine provisionsfreie Direktvermittlung oder registrieren Sie Ihren Fachbetrieb.",
        proCta: "Zertifizierter Kälteanlagenbauer / TGA-Büro? Jetzt registrieren →",
    },
    es: {
        badge: "Acreditación Abierta de Instaladores",
        title: (area) => area ? `Acreditación Abierta para Instaladores Habilitados en ${area}` : "Acreditación Abierta para Instaladores HVAC Habilitados",
        desc: "Nunca mostramos empresas no verificadas ni de otros países. Envíe los detalles de su proyecto a continuación con 0 % de comisión, o solicite el alta si es instalador habilitado.",
        proCta: "¿Empresa Instaladora o Ingeniería HVAC? Solicitar Alta →",
    },
    it: {
        badge: "Accreditamento Installatori Aperto",
        title: (area) => area ? `Accreditamento Aperto per Installatori Qualificati in ${area}` : "Accreditamento Aperto per Installatori F-Gas & Studi Termotecnici",
        desc: "Non mostriamo mai profili esteri o non verificati. Invia qui sotto la tua richiesta di progetto a zero commissioni oppure candidati come professionista abilitato.",
        proCta: "Sei un Installatore F-Gas o Studio Termotecnico? Candidati →",
    },
    fi: {
        badge: "Urakoitsijahaku Avoinna",
        title: (area) => area ? `Varmennettujen LVI-Urakoitsijoiden Haku Avoinna: ${area}` : "Varmennettujen Kansainvälisten LVI-Urakoitsijoiden Haku Avoinna",
        desc: "Emme koskaan näytä ulkomaisia tai tarkastamattomia täyteprofiileja. Jätä projektisi tiedot alla suoraa 0 % provision tarjousta varten tai hae sertifioiduksi urakoitsijaksi.",
        proCta: "Oletko LVI-Urakoitsija tai Suunnittelutoimisto? Liity Verkostoon →",
    },
    ar: {
        badge: "باب اعتماد المقاولين مفتوح",
        title: (area) => area ? `باب اعتماد مقاولي التكييف المخفي مفتوح في ${area}` : "باب اعتماد مقاولي ومكاتب هندسة التكييف مفتوح دولياً",
        desc: "نحن لا نعرض أبداً شركات غير موثقة أو من خارج الدولة. أرسل تفاصيل مشروعك أدناه للحصول على عرض سعر مباشر بنسبة 0% عمولة، أو سجل شركتك إذا كنت مقاول تكييف معتمداً.",
        proCta: "هل أنت مقاول تكييف أو مكتب هندسي مرخص؟ سجل شركتك الآن ←",
    },
};

export function NoResultsForm({ location = "", country = "" }: NoResultsFormProps) {
    const { locale } = useLanguage();
    const nr = getFormsDictionary(locale).noResults;
    const ob = ONBOARDING_TEXT[locale] || ONBOARDING_TEXT.en;

    const [isSuccess, setIsSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formType, setFormType] = useState<FormType>('cvc');

    const areaLabel = [location, country ? translateTerm(country, locale) : ""].filter(Boolean).join(", ");

    const handleSubmit = async (data: any) => {
        setIsSubmitting(true);
        const address = data.address || "";
        const zipMatch = address.match(/\b\d{4,6}\b/) || location.match(/\b\d{4,6}\b/);
        const extractedZip = zipMatch ? zipMatch[0] : "00000";

        const payload = {
            type: formType,
            nom: data.lastName,
            prenom: data.firstName,
            email: data.email,
            telephone: data.phone,
            code_postal: extractedZip,
            ville: data.ville || location || country || "International",
            adresse: address,
            projet: data.propertyType || data.projet || "",
            surface: data.surface ? String(data.surface) : undefined,
            message: data.description,
            details: {
                ...data,
                origin: "no-results-search",
                search_location: location,
                search_country: country,
                form_type: formType
            }
        };

        try {
            const res = await fetch('/api/leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setIsSuccess(true);
                window.location.href = `${withLocalePath('/confirmation-devis', locale)}?source=fallback_${formType}`;
            } else {
                const err = await res.json();
                alert(err.error || "An error occurred.");
            }
        } catch (e) {
            console.error(e);
            alert("Connection error.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center py-16">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">{nr.successTitle}</h3>
                <p className="text-slate-600 mt-2">{nr.successText}</p>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200/90 space-y-8">
            {/* Honest Localized Onboarding & Direct Matching Notice */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-[#D59B2B] border border-amber-200 text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{ob.badge}</span>
                </div>
                <h3 className="text-xl font-bold text-[#1F2D3D]">
                    {ob.title(areaLabel)}
                </h3>
                <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
                    {ob.desc}
                </p>
                <div className="pt-2">
                    <Link href={withLocalePath('/inscription', locale)}>
                        <Button variant="outline" size="sm" className="border-[#D59B2B]/50 text-[#1F2D3D] hover:bg-amber-50 font-semibold">
                            <Wrench className="w-3.5 h-3.5 mr-1.5 text-[#D59B2B]" />
                            {ob.proCta}
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="max-w-xl mx-auto bg-slate-50 p-6 rounded-xl border border-slate-200">
                <div className="mb-8">
                    <Label className="block mb-2 font-bold text-[#1F2D3D]">{nr.requestTypeLabel}</Label>
                    <Select value={formType} onValueChange={(val) => setFormType(val as FormType)}>
                        <SelectTrigger className="w-full bg-white h-12">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="cvc">{nr.hvacOption}</SelectItem>
                            <SelectItem value="bureau">{nr.engineeringOption}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {formType === 'cvc' && <CvcRequestForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />}
                {formType === 'bureau' && <SimpleRequestForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />}
            </div>
        </div>
    );
}
