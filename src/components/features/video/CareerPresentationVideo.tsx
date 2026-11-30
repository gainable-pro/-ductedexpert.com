"use client";

import { Play } from "lucide-react";
import { useLanguage } from "@/components/layout/language-provider";
import { Locale } from "@/lib/i18n";

interface VideoConfig {
  title: string;
  subtitle: string;
  videoSrc: string;
  poster: string;
}

const VIDEO_CONFIG_BY_LOCALE: Record<Locale, VideoConfig> = {
  en: {
    title: "DuctedExpert.com Presentation Video",
    subtitle: "Discover the platform value proposition and concept in video",
    videoSrc: "/videos/ductedexpert-presentation-en.mp4",
    poster: "/videos/ductedexpert-presentation-poster.jpg",
  },
  de: {
    title: "DuctedExpert.com Präsentationsvideo",
    subtitle: "Entdecken Sie im Video das Wertversprechen und das Konzept der Plattform",
    videoSrc: "/videos/ductedexpert-presentation-de.mp4",
    poster: "/videos/ductedexpert-presentation-poster.jpg",
  },
  es: {
    title: "Vídeo de Presentación DuctedExpert.com",
    subtitle: "Descubra en vídeo la propuesta de valor y el concepto de la plataforma",
    videoSrc: "/videos/ductedexpert-presentation-es.mp4",
    poster: "/videos/ductedexpert-presentation-poster.jpg",
  },
  it: {
    title: "Video di Presentazione DuctedExpert.com",
    subtitle: "Scoprite in video la proposta di valore e il concetto della piattaforma",
    videoSrc: "/videos/ductedexpert-presentation-it.mp4",
    poster: "/videos/ductedexpert-presentation-poster.jpg",
  },
  fi: {
    title: "DuctedExpert.com Esittelyvideo",
    subtitle: "Katso videolta alustan arvolupaus ja konsepti",
    videoSrc: "/videos/ductedexpert-presentation-fi.mp4",
    poster: "/videos/ductedexpert-presentation-poster.jpg",
  },
  ar: {
    title: "فيديو تقديم منصة DuctedExpert & Gainable.ma",
    subtitle: "اكتشف في الفيديو نموذج المنصة والقيمة المضافة للخبراء المعتمدين",
    videoSrc: "/videos/ductedexpert-presentation-ar.mp4",
    poster: "/videos/ductedexpert-presentation-ar-poster.jpg",
  },
};

export function CareerPresentationVideo({ className = "" }: { className?: string }) {
  const { locale } = useLanguage();
  const activeLocale: Locale = (locale && VIDEO_CONFIG_BY_LOCALE[locale]) ? locale : "en";
  const config = VIDEO_CONFIG_BY_LOCALE[activeLocale];

  return (
    <div className={`bg-[#1F2D3D] rounded-3xl p-6 md:p-8 border border-slate-700 shadow-xl space-y-4 text-white ${className}`}>
      <div className="flex items-center gap-3 border-b border-slate-700 pb-4">
        <div className="w-10 h-10 rounded-2xl bg-[#D59B2B] text-white flex items-center justify-center font-bold shadow-md shrink-0">
          <Play className="w-5 h-5 fill-current ml-0.5" />
        </div>
        <div>
          <h3 className="text-xl font-black text-white">{config.title}</h3>
          <p className="text-xs text-slate-300">{config.subtitle}</p>
        </div>
      </div>

      <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl">
        <video
          key={config.videoSrc}
          controls
          playsInline
          preload="metadata"
          poster={config.poster}
          className="w-full h-full object-cover"
        >
          <source src={config.videoSrc} type="video/mp4" />
          Votre navigateur ne supporte pas la lecture de la vidéo.
        </video>
      </div>
    </div>
  );
}
