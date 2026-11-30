"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, TrendingUp, DollarSign, Clock, Award } from "lucide-react";
import { useLanguage } from "@/components/layout/language-provider";
import { Locale } from "@/lib/i18n";
import { CAREERS_JOB_CONTENT } from "@/lib/careers-content";

type CommissionTier = "debutant" | "confirme" | "expert";

export default function EarningCalculator({ forceLocale }: { forceLocale?: Locale }) {
  const { locale: contextLocale } = useLanguage();
  const locale: Locale = forceLocale || contextLocale || "en";
  const calc = CAREERS_JOB_CONTENT[locale]?.calculator || CAREERS_JOB_CONTENT.en.calculator;

  const [tier, setTier] = useState<CommissionTier>("expert");
  const [salesPerDay, setSalesPerDay] = useState(2);
  const [basketSize, setBasketSize] = useState(1200); // 1200€ default (Formule Premium)
  const daysWorked = 20;

  const tierRates: Record<CommissionTier, { rate: number; label: string; badgeColor: string }> = {
    debutant: { rate: 0.10, label: calc.tierJunior, badgeColor: "bg-emerald-600" },
    confirme: { rate: 0.13, label: calc.tierSenior, badgeColor: "bg-blue-600" },
    expert: { rate: 0.17, label: calc.tierElite, badgeColor: "bg-[#D59B2B]" },
  };

  const currentTierInfo = tierRates[tier];
  const rate = currentTierInfo.rate;
  const ratePercent = Math.round(rate * 100);

  const unitCommission = basketSize * rate;
  const dailyCA = salesPerDay * basketSize;
  const dailyCommission = dailyCA * rate;
  const monthlyCA = dailyCA * daysWorked;
  const monthlyCommission = dailyCommission * daysWorked;

  return (
    <Card className="bg-[#1F2D3D]/95 border border-slate-700/60 rounded-3xl overflow-hidden shadow-2xl text-white backdrop-blur-xl">
      <CardContent className="p-6 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D59B2B]" /> {calc.title}
            </h3>
            <p className="text-xs text-slate-400">{calc.subtitle}</p>
          </div>
          <Badge className={`${currentTierInfo.badgeColor} text-white font-black px-3.5 py-1 text-sm border-none shadow-md transition-colors`}>
            {ratePercent}% ({currentTierInfo.label})
          </Badge>
        </div>

        {/* 1. Palier Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              {calc.tierLabel}
            </label>
            <span className="text-[11px] text-amber-400 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {calc.reviewNotice}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setTier("debutant")}
              className={`p-3 rounded-2xl border text-center transition-all ${
                tier === "debutant"
                  ? "bg-emerald-600 text-white border-emerald-500 font-black shadow-lg scale-[1.02]"
                  : "bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 font-semibold"
              }`}
            >
              <span className="block text-base md:text-lg font-black">10%</span>
              <span className="text-[10px] opacity-90 block font-normal">{calc.tierJunior}</span>
            </button>

            <button
              type="button"
              onClick={() => setTier("confirme")}
              className={`p-3 rounded-2xl border text-center transition-all ${
                tier === "confirme"
                  ? "bg-blue-600 text-white border-blue-500 font-black shadow-lg scale-[1.02]"
                  : "bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 font-semibold"
              }`}
            >
              <span className="block text-base md:text-lg font-black">13%</span>
              <span className="text-[10px] opacity-90 block font-normal">{calc.tierSenior}</span>
            </button>

            <button
              type="button"
              onClick={() => setTier("expert")}
              className={`p-3 rounded-2xl border text-center transition-all ${
                tier === "expert"
                  ? "bg-[#D59B2B] text-white border-[#D59B2B] font-black shadow-lg scale-[1.02]"
                  : "bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 font-semibold"
              }`}
            >
              <span className="block text-base md:text-lg font-black">17%</span>
              <span className="text-[10px] opacity-90 block font-normal">{calc.tierElite}</span>
            </button>
          </div>
        </div>

        {/* 2. Package & Sales per day */}
        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              {calc.step3Label}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBasketSize(750)}
                className={`p-3.5 rounded-2xl border text-center transition-all ${
                  basketSize === 750
                    ? "bg-[#D59B2B] text-white border-[#D59B2B] font-black shadow-lg scale-[1.02]"
                    : "bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 font-semibold"
                }`}
              >
                <span className="block text-lg font-bold">€750</span>
                <span className="text-[10px] opacity-80 block font-normal">{calc.plan750}</span>
              </button>

              <button
                type="button"
                onClick={() => setBasketSize(1200)}
                className={`p-3.5 rounded-2xl border text-center transition-all ${
                  basketSize === 1200
                    ? "bg-[#D59B2B] text-white border-[#D59B2B] font-black shadow-lg scale-[1.02]"
                    : "bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 font-semibold"
                }`}
              >
                <span className="block text-lg font-bold">€1,200</span>
                <span className="text-[10px] opacity-80 block font-normal">{calc.plan1200}</span>
              </button>
            </div>
          </div>

          {/* Sales per day slider */}
          <div className="space-y-2.5 pt-1">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-300">{calc.step2Label}</span>
              <span className="text-[#D59B2B] font-bold text-base">{salesPerDay} / day</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={salesPerDay}
              onChange={(e) => setSalesPerDay(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#D59B2B]"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5+</span>
            </div>
          </div>
        </div>

        {/* Results grid */}
        <div className="space-y-3 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{calc.monthlyVolume}</p>
              <p className="text-xl font-black text-slate-200">€{monthlyCA.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 font-medium">€{dailyCA.toLocaleString()} / day ({salesPerDay * daysWorked} sales/mo)</p>
            </div>

            <div className="bg-[#D59B2B]/10 border border-[#D59B2B]/30 rounded-2xl p-4 space-y-1 relative overflow-hidden group">
              <p className="text-[10px] font-bold text-[#D59B2B] uppercase tracking-wider flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> {calc.dailyCommission} ({ratePercent}% {currentTierInfo.label})
              </p>
              <p className="text-2xl font-black text-emerald-400">€{monthlyCommission.toLocaleString()}</p>
              <p className="text-[10px] text-slate-300 font-medium">
                €{dailyCommission.toLocaleString()} / day (€{unitCommission.toLocaleString()} / sale)
              </p>
            </div>
          </div>
        </div>

        {/* Explanation Card */}
        <div className="bg-slate-800/80 rounded-2xl p-4 text-xs text-slate-300 space-y-2.5 border border-slate-700/80">
          <div className="flex items-start gap-2.5">
            <Award className="w-4 h-4 text-[#D59B2B] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>{calc.tierLabel}:</strong> Initial tier (10%, 13%, 17%) is established during onboarding based on your prior B2B track record.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>{calc.reviewNotice}:</strong> Systematic tier review after 30 days based on active CRM performance to accelerate your earnings.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <DollarSign className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {calc.monthlyNotice} (€{basketSize} package tier).
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
