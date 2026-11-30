"use client";

import { 
  Users, 
  Target, 
  TrendingUp, 
  ShieldCheck, 
  Smartphone, 
  ArrowRight,
  ChevronRight,
  MousePointerClick,
  Sparkles,
  PhoneCall,
  Clock,
  Play,
  Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/components/layout/language-provider";
import { Locale, withLocalePath } from "@/lib/i18n";
import { CAREERS_JOB_CONTENT } from "@/lib/careers-content";
import EarningCalculator from "@/app/carrieres/commercial-independant/EarningCalculator";
import { CareerPresentationVideo } from "@/components/features/video/CareerPresentationVideo";

export function CommercialJobContent({ initialLocale }: { initialLocale?: Locale }) {
  const { locale: contextLocale } = useLanguage();
  const locale: Locale = contextLocale || initialLocale || "en";
  const c = CAREERS_JOB_CONTENT[locale] || CAREERS_JOB_CONTENT.en;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Back Link */}
      <div className="max-w-7xl mx-auto px-4 pt-8">
        <Link 
          href={withLocalePath("/carrieres", locale)} 
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#D59B2B] transition-colors"
        >
          <ChevronRight className="w-4 h-4 rotate-180" /> {c.backLink}
        </Link>
      </div>

      {/* Hero Header */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        {/* Background Image Container */}
        <div className="absolute inset-0 z-0">
          <Image 
            src="/gainable-fr-climatisation-espace-commercial-hero.png" 
            alt="Commercial B2B SaaS Banner" 
            fill
            priority
            className="object-cover object-center opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1F2D3D]/95 via-[#1F2D3D]/90 to-slate-50" />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10 text-white">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Main Presentation */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-[#D59B2B] text-white border-none py-1.5 px-4 rounded-full font-bold text-xs uppercase tracking-wider shadow-md">
                  {c.badgeOffer}
                </Badge>
                <Badge variant="outline" className="text-emerald-400 border-emerald-400/50 py-1.5 px-4 rounded-full font-bold text-xs">
                  {c.badgeCommission}
                </Badge>
                <Badge variant="outline" className="text-blue-300 border-blue-400/40 py-1.5 px-4 rounded-full font-bold text-xs">
                  {c.badgeCompany}
                </Badge>
              </div>

              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-[1.15] text-white">
                {c.heroTitle} <br />
                <span className="text-[#D59B2B]">{c.heroTitleHighlight}</span>
              </h1>

              <p className="text-base md:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal">
                {c.heroSubtitle}
              </p>

              {/* Fast Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                {[
                  { label: c.stats.commissionLabel, value: c.stats.commissionValue },
                  { label: c.stats.reviewLabel, value: c.stats.reviewValue },
                  { label: c.stats.packagesLabel, value: c.stats.packagesValue },
                  { label: c.stats.workModeLabel, value: c.stats.workModeValue }
                ].map((stat, idx) => (
                  <div key={idx} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 text-center">
                    <p className="text-xl font-black text-[#D59B2B]">{stat.value}</p>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-col sm:flex-row items-center gap-4">
                <Link href={withLocalePath("/contact?subject=Candidature Consultant Commercial B2B", locale)} className="w-full sm:w-auto">
                  <Button className="bg-[#D59B2B] hover:bg-[#D59B2B]/90 text-white font-black py-7 px-8 rounded-2xl text-lg w-full shadow-[0_15px_30px_rgba(213,155,43,0.3)] hover:scale-105 active:scale-95 transition-all">
                    {c.applyBtn} <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <span className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
                  <MousePointerClick className="w-4 h-4 text-[#D59B2B]" /> {c.applyNotice}
                </span>
              </div>
            </div>

            {/* Calculator Card */}
            <div className="lg:col-span-5">
              <EarningCalculator />
            </div>

          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="py-12 md:py-16 max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-12 gap-10">
          
          {/* Detailed Job Description */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* About DuctedExpert.com */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/70 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF8ED] text-[#D59B2B] flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#1F2D3D]">{c.aboutTitle}</h2>
                  <p className="text-xs text-slate-400 font-medium">{c.aboutSubtitle}</p>
                </div>
              </div>

              <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                {c.aboutP1}
              </p>
              <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                {c.aboutP2}
              </p>
              <div className="bg-[#FFF8ED] border border-[#D59B2B]/20 rounded-2xl p-4 text-xs md:text-sm text-slate-700 space-y-1">
                <p className="font-bold text-[#D59B2B] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> {c.missionBadge}
                </p>
                <p className="text-slate-600 font-medium">
                  {c.missionText}
                </p>
              </div>
            </div>

            {/* Multilingual Video Presentation */}
            <CareerPresentationVideo />

            {/* The Role & Missions */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/70 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#1F2D3D]">{c.roleTitle}</h2>
                  <p className="text-xs text-slate-400 font-medium">{c.roleSubtitle}</p>
                </div>
              </div>

              <p className="text-slate-600 text-sm md:text-base">
                {c.roleIntro}
              </p>

              <div className="space-y-3">
                {c.roleMissions.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 bg-slate-50/70 rounded-2xl border border-slate-100">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-slate-700 text-sm leading-relaxed font-medium">
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              {/* Target Audience */}
              <div className="border-t border-slate-100 pt-6 space-y-3">
                <h4 className="text-base font-bold text-[#1F2D3D] flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#D59B2B]" /> {c.targetTitle}
                </h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  {c.targetItems.map((target, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 font-medium flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#D59B2B]" />
                      {target}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Candidate Profile */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/70 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#1F2D3D]">{c.profileTitle}</h2>
                  <p className="text-xs text-slate-400 font-medium">{c.profileSubtitle}</p>
                </div>
              </div>

              <div className="grid gap-3">
                {c.profileItems.map((req, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 bg-slate-50/60 rounded-2xl border border-slate-100">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">✓</span>
                    <span className="text-slate-700 text-sm font-medium">{req}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tools & Sales Kit */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/70 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#D59B2B]/15 text-[#D59B2B] flex items-center justify-center font-bold">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#1F2D3D]">{c.toolsTitle}</h2>
                  <p className="text-xs text-slate-400 font-medium">{c.toolsSubtitle}</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {c.toolsItems.map((tool, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                    <div className="w-2 h-2 rounded-full bg-[#D59B2B] mb-2" />
                    <p className="text-xs text-slate-700 font-semibold leading-relaxed">{tool}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Compensation & Tiers */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/70 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#D59B2B]/15 text-[#D59B2B] flex items-center justify-center font-bold">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#1F2D3D]">{c.compTitle}</h2>
                  <p className="text-xs text-slate-400 font-medium">{c.compSubtitle}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {c.compTiers.map((tier, idx) => (
                  <div key={idx} className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2 text-center">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{tier.tier}</p>
                    <p className="text-3xl font-black text-[#D59B2B]">{tier.rate}</p>
                    <p className="text-xs text-slate-600 font-medium">{tier.desc}</p>
                    <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200 text-xs font-bold mt-2">
                      {tier.gain}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Commercial Onboarding Video (Untouched) */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/70 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#D59B2B]/15 text-[#D59B2B] flex items-center justify-center font-bold">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#1F2D3D]">Vidéo Onboarding Commercial — Votre Outil de Travail</h3>
                  <p className="text-xs text-slate-400 font-medium">Présentation complète de votre espace commercial et méthode de prospection</p>
                </div>
              </div>

              <p className="text-slate-600 text-sm leading-relaxed">
                Visionnez la vidéo ci-dessous pour découvrir votre futur environnement de travail, la méthode de prospection B2B ainsi que la démonstration en direct de la plateforme.
              </p>

              <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-xl">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain"
                >
                  <source src="/videos/gainable-onboarding-commercial.mp4" type="video/mp4" />
                  Votre navigateur ne supporte pas la lecture de la vidéo.
                </video>
              </div>
            </div>

          </div>

          {/* Sticky Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick Apply Card */}
            <div className="bg-[#1F2D3D] text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-6 sticky top-24 border border-slate-700">
              <div className="space-y-2">
                <Badge className="bg-[#D59B2B] text-white border-none py-1 px-3 text-[10px] font-bold uppercase tracking-wider">
                  {c.badgeOffer}
                </Badge>
                <h3 className="text-xl font-black text-white">{c.contactTitle}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {c.contactSubtitle}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3 p-3.5 bg-white/5 rounded-2xl border border-white/10">
                  <PhoneCall className="w-5 h-5 text-[#D59B2B] shrink-0" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{c.phoneLabel}</p>
                    <a href="tel:+33663945742" className="text-sm font-bold text-white hover:text-[#D59B2B] transition-colors">
                      +33 6 63 94 57 42
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 bg-white/5 rounded-2xl border border-white/10">
                  <div className="w-5 h-5 text-[#D59B2B] shrink-0 font-bold text-center">✉</div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{c.emailLabel}</p>
                    <a href="mailto:contact@ductedexpert.com" className="text-sm font-bold text-white hover:text-[#D59B2B] transition-colors">
                      contact@ductedexpert.com
                    </a>
                  </div>
                </div>
              </div>

              <Link href={withLocalePath("/contact?subject=Candidature Consultant Commercial B2B", locale)} className="block">
                <Button className="w-full bg-[#D59B2B] hover:bg-[#D59B2B]/90 text-white font-black py-6 rounded-2xl text-base shadow-lg hover:scale-105 active:scale-95 transition-all">
                  {c.applyBtn} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>

              <p className="text-center text-[11px] text-slate-400">
                {c.closing}
              </p>
            </div>

          </div>

        </div>
      </section>
    </div>
  );
}
