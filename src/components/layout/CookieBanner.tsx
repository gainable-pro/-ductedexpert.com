"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/layout/language-provider";
import { Locale, getLocalizedUrl, stripLocalePrefix } from "@/lib/i18n";

const COOKIE_COPY: Record<Locale, {
    title: string;
    message: string;
    policyLink: string;
    accept: string;
    decline: string;
    closeAria: string;
}> = {
    en: {
        title: "Cookie Preferences",
        message: "We use essential and analytics cookies to ensure reliable site performance.",
        policyLink: "Cookie Policy",
        accept: "Accept",
        decline: "Essential Only",
        closeAria: "Close cookie banner",
    },
    de: {
        title: "Cookie-Einstellungen",
        message: "Wir verwenden technisch notwendige und analytische Cookies für die Plattformleistung.",
        policyLink: "Cookie-Richtlinie",
        accept: "Akzeptieren",
        decline: "Nur Essenzielle",
        closeAria: "Cookie-Banner schließen",
    },
    es: {
        title: "Preferencias de Cookies",
        message: "Utilizamos cookies esenciales y analíticas para optimizar el funcionamiento del sitio.",
        policyLink: "Política de Cookies",
        accept: "Aceptar",
        decline: "Solo Esenciales",
        closeAria: "Cerrar aviso de cookies",
    },
    it: {
        title: "Preferenze Cookie",
        message: "Utilizziamo cookie tecnici e analitici per migliorare le prestazioni della piattaforma.",
        policyLink: "Cookie Policy",
        accept: "Accetta",
        decline: "Solo Essenziali",
        closeAria: "Chiudi banner cookie",
    },
    fi: {
        title: "Evästeasetukset",
        message: "Käytämme välttämättömiä ja analytiikkaevästeitä sivuston toiminnan varmistamiseksi.",
        policyLink: "Evästekäytäntö",
        accept: "Hyväksy",
        decline: "Vain Välttämättömät",
        closeAria: "Sulje evästeilmoitus",
    },
    ar: {
        title: "إعدادات ملفات تعريف الارتباط",
        message: "نستخدم ملفات تعريف الارتباط الأساسية والتحليلية لتحسين أداء المنصة وتجربة التصفح.",
        policyLink: "سياسة ملفات الارتباط",
        accept: "موافقة",
        decline: "الضرورية فقط",
        closeAria: "إغلاق",
    },
};

export function CookieBanner() {
    const pathname = usePathname() || "/";
    const stripped = stripLocalePrefix(pathname);
    const isLandingPage = stripped === '/demo' || stripped === '/inscription' || stripped.startsWith('/demo');
    const { locale } = useLanguage();
    const copy = COOKIE_COPY[locale] || COOKIE_COPY.en;

    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isLandingPage) return;
        const consent = localStorage.getItem("cookie-consent");
        if (!consent) {
            const timer = setTimeout(() => setIsVisible(true), 2000);
            return () => clearTimeout(timer);
        }
    }, [isLandingPage]);

    if (isLandingPage || !isVisible) return null;

    const handleAccept = () => {
        localStorage.setItem("cookie-consent", "accepted");
        setIsVisible(false);
    };

    const handleDecline = () => {
        localStorage.setItem("cookie-consent", "declined");
        setIsVisible(false);
    };

    return (
        <div
            role="region"
            aria-label={copy.title}
            className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-sm z-[100] animate-in slide-in-from-bottom-4 duration-300"
        >
            <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-xl border border-slate-200/90 px-3.5 py-3 sm:p-4">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                        <Cookie className="w-4 h-4 text-[#D59B2B] shrink-0" />
                        <span className="text-xs sm:text-sm font-bold text-slate-900">{copy.title}</span>
                    </div>
                    <button
                        type="button"
                        onClick={handleDecline}
                        className="text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                        aria-label={copy.closeAria}
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <p className="text-[11.5px] sm:text-xs text-slate-600 leading-snug mb-2.5">
                    {copy.message}{" "}
                    <Link
                        href={getLocalizedUrl('cookiesPolicy', locale)}
                        className="text-[#D59B2B] hover:underline font-semibold"
                    >
                        {copy.policyLink}
                    </Link>
                    .
                </p>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleAccept}
                        className="bg-[#1F2D3D] hover:bg-slate-800 text-white text-xs font-bold h-8 px-3 flex-1"
                    >
                        {copy.accept}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleDecline}
                        variant="outline"
                        className="border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium h-8 px-3 flex-1"
                    >
                        {copy.decline}
                    </Button>
                </div>
            </div>
        </div>
    );
}
