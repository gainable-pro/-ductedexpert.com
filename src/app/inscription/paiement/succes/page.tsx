"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, Loader2, AlertTriangle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/layout/language-provider";
import { withLocalePath } from "@/lib/i18n";

function PaymentSuccessContent() {
    const { locale, t } = useLanguage();
    const searchParams = useSearchParams();
    const sessionId = searchParams?.get("session_id") || "";

    const [status, setStatus] = useState<"verifying" | "ready" | "error">(
        sessionId ? "verifying" : "ready"
    );
    const [companyName, setCompanyName] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [autoConnected, setAutoConnected] = useState<boolean>(false);
    const [errorMsg, setErrorMsg] = useState<string>("");

    useEffect(() => {
        if (!sessionId) {
            setStatus("ready");
            return;
        }

        let cancelled = false;

        async function verifyAndConnect() {
            try {
                const res = await fetch("/api/stripe/verify-checkout", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ sessionId }),
                });
                const data = await res.json();
                if (cancelled) return;

                if (!res.ok || !data.ok) {
                    setErrorMsg(data?.message || t.signup.paymentPendingTitle);
                    setStatus("error");
                    return;
                }

                setCompanyName(data.nomEntreprise || "");
                setEmail(data.email || "");
                setAutoConnected(Boolean(data.autoConnected));
                setStatus("ready");
            } catch {
                if (!cancelled) {
                    setErrorMsg(t.signup.paymentPendingTitle);
                    setStatus("error");
                }
            }
        }

        verifyAndConnect();
        return () => {
            cancelled = true;
        };
    }, [sessionId, t.signup.paymentPendingTitle]);

    if (status === "verifying") {
        return (
            <div className="bg-white rounded-3xl shadow-xl p-10 md:p-12 max-w-lg w-full text-center border border-slate-100">
                <div className="flex justify-center mb-6">
                    <Image
                        src="/ductedexpert-logo.png"
                        alt="DuctedExpert.com"
                        width={200}
                        height={58}
                        className="h-12 w-auto object-contain"
                        priority
                    />
                </div>
                <div className="w-20 h-20 bg-amber-50 text-[#D59B2B] rounded-full flex items-center justify-center mx-auto mb-6">
                    <Loader2 className="w-10 h-10 animate-spin" />
                </div>
                <h1 className="text-2xl font-bold text-[#1F2D3D] mb-3">
                    {t.signup.verifyingPaymentTitle}
                </h1>
                <p className="text-slate-600 text-base">
                    {t.signup.verifyingPaymentText}
                </p>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="bg-white rounded-3xl shadow-xl p-10 md:p-12 max-w-lg w-full text-center border border-slate-100">
                <div className="flex justify-center mb-6">
                    <Image
                        src="/ductedexpert-logo.png"
                        alt="DuctedExpert.com"
                        width={200}
                        height={58}
                        className="h-12 w-auto object-contain"
                        priority
                    />
                </div>
                <div className="w-20 h-20 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle className="w-10 h-10" />
                </div>
                <h1 className="text-2xl font-bold text-[#1F2D3D] mb-3">
                    {t.signup.paymentPendingTitle}
                </h1>
                <p className="text-slate-600 mb-6 text-base leading-relaxed">
                    {errorMsg}
                </p>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 text-sm text-slate-600">
                    {t.signup.paymentPendingHelp}
                </div>
                <Button asChild className="w-full bg-[#1F2D3D] hover:bg-slate-800 text-white py-6 text-base rounded-xl">
                    <Link href={withLocalePath("/inscription", locale)}>
                        {t.signup.backToSignupBtn}
                    </Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 max-w-xl w-full text-center border border-slate-100">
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

            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5 animate-in zoom-in duration-500">
                <CheckCircle2 className="w-11 h-11" />
            </div>

            {autoConnected && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-4">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {t.signup.autoConnectedBadge}
                    {companyName ? ` — ${companyName}` : ""}
                </div>
            )}

            <h1 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] mb-3">
                {t.signup.paymentSuccessTitle}
            </h1>

            <p className="text-slate-600 mb-6 text-base md:text-lg leading-relaxed">
                {t.signup.paymentSuccessSubtitle}
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-8 text-left rtl:text-right space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-2.5">
                    <Mail className="w-5 h-5 text-[#D59B2B] shrink-0 mt-0.5" />
                    <p>
                        <strong className="text-[#1F2D3D]">{t.signup.confirmationEmailSentTitle}</strong>{" "}
                        {t.signup.confirmationEmailSentText}
                        {email ? <span className="font-semibold text-[#1F2D3D]"> ({email})</span> : null}
                    </p>
                </div>
                <p className="pt-2 border-t border-slate-200/80">
                    <strong className="text-[#1F2D3D]">{t.signup.nextStepBold}</strong>{" "}
                    {t.signup.nextStepText}
                </p>
            </div>

            <div className="space-y-4">
                <Button
                    asChild
                    className="w-full bg-[#D59B2B] hover:bg-[#b88622] text-white py-6 text-base md:text-lg font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                    <Link href={autoConnected ? "/dashboard" : "/auth/login?redirect=/dashboard"}>
                        {t.signup.goToProSpaceBtn}
                    </Link>
                </Button>
                <Link
                    href={withLocalePath("/", locale)}
                    className="block text-slate-400 hover:text-slate-600 text-sm"
                >
                    {t.signup.backHomeBtn}
                </Link>
            </div>
        </div>
    );
}

export default function PaymentSuccessPage() {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <Suspense
                fallback={
                    <div className="bg-white rounded-3xl shadow-xl p-12 max-w-lg w-full text-center">
                        <Loader2 className="w-10 h-10 animate-spin text-[#D59B2B] mx-auto mb-4" />
                    </div>
                }
            >
                <PaymentSuccessContent />
            </Suspense>
        </div>
    );
}
