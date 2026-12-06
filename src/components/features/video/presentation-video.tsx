"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/components/layout/language-provider";
import { Locale } from "@/lib/i18n";

interface PresentationVideoProps {
  className?: string;
  forceLocale?: Locale;
}

const VIDEO_BY_LOCALE: Record<Locale, string> = {
  en: "/videos/ductedexpert-presentation-en.mp4",
  de: "/videos/ductedexpert-presentation-de.mp4",
  es: "/videos/ductedexpert-presentation-es.mp4",
  it: "/videos/ductedexpert-presentation-it.mp4",
  fi: "/videos/ductedexpert-presentation-fi.mp4",
  ar: "/videos/ductedexpert-presentation-ar.mp4",
};

const SHORT_VIDEO_BY_LOCALE: Record<Locale, string> = {
  en: "/videos/ductedexpert-short-en.mp4",
  de: "/videos/ductedexpert-short-de.mp4",
  es: "/videos/ductedexpert-short-es.mp4",
  it: "/videos/ductedexpert-short-it.mp4",
  fi: "/videos/ductedexpert-short-fi.mp4",
  ar: "/videos/ductedexpert-short-ar.mp4",
};

const FORMAT_SWITCH_LABELS: Record<Locale, { short: string; full: string }> = {
  en: { short: "⚡ 30s Acquisition Short", full: "🎬 1-Min Full Presentation" },
  de: { short: "⚡ 30-Sek. Kurzvideo", full: "🎬 1-Min. Vollpräsentation" },
  es: { short: "⚡ Vídeo corto (30s)", full: "🎬 Presentación completa (1 min)" },
  it: { short: "⚡ Video breve (30s)", full: "🎬 Presentazione completa (1 min)" },
  fi: { short: "⚡ 30 sek pikavideo", full: "🎬 1 min kokonaisesittely" },
  ar: { short: "⚡ فيديو قصير (30 ثانية)", full: "🎬 العرض الكامل (دقيقة)" },
};

interface VideoMetadata {
  name: string;
  description: string;
  duration: string;
}

const VIDEO_METADATA: Record<Locale, VideoMetadata> = {
  en: {
    name: "DuctedExpert.com - The Global Network for Certified Ducted HVAC Experts",
    description: "Discover how DuctedExpert connects homeowners and commercial clients with verified ducted air conditioning and heat pump specialists worldwide.",
    duration: "PT1M17S",
  },
  de: {
    name: "DuctedExpert.com - Das Netzwerk für zertifizierte Kanalklimaanlagen-Experten",
    description: "Erfahren Sie, wie DuctedExpert Bauherren und Unternehmen mit geprüften Experten für Kanalklimaanlagen und Wärmepumpen verbindet.",
    duration: "PT1M33S",
  },
  es: {
    name: "DuctedExpert.com - La red global de instaladores certificados de climatización por conductos",
    description: "Descubre cómo DuctedExpert conecta a particulares y empresas con especialistas certificados en aire acondicionado por conductos.",
    duration: "PT1M26S",
  },
  it: {
    name: "DuctedExpert.com - La rete di esperti certificati in climatizzazione canalizzata",
    description: "Scopri come DuctedExpert mette in contatto clienti e aziende con specialisti certificati in aria condizionata canalizzata e pompe di calore.",
    duration: "PT1M27S",
  },
  fi: {
    name: "DuctedExpert.com - Sertifioidut kanavailmalämpöpumppujen ja ilmastoinnin asiantuntijat",
    description: "Katso, miten DuctedExpert yhdistää asiakkaat ja yritykset tarkastettujen kanavailmastoinnin ja lämpöpumppujen ammattilaisten kanssa.",
    duration: "PT1M33S",
  },
  ar: {
    name: "Gainable.ma & DuctedExpert | المنصة الرسمية لخبراء التكييف المركزي والمخفي في المغرب",
    description: "اكتشف كيف تربط منصة Gainable.ma أصحاب المشاريع والفلل في المغرب (الدار البيضاء، مراكش، الرباط، طنجة...) بأفضل مقاولي ومكاتب دراسات التكييف والتبريد المعتمدين.",
    duration: "PT1M50S",
  },
};

const SOUND_LABELS: Record<Locale, { unmute: string; on: string }> = {
  en: { unmute: "Click for sound 🔊", on: "Sound ON" },
  de: { unmute: "Ton aktivieren 🔊", on: "Ton AN" },
  es: { unmute: "Activar sonido 🔊", on: "Sonido ACTIVADO" },
  it: { unmute: "Attiva audio 🔊", on: "Audio ATTIVO" },
  fi: { unmute: "Kytke ääni 🔊", on: "Ääni PÄÄLLÄ" },
  ar: { unmute: "تشغيل الصوت 🔊", on: "الصوت يعمل" },
};

export function PresentationVideo({ className = "", forceLocale }: PresentationVideoProps) {
  const { locale: contextLocale } = useLanguage();
  const activeLocale = forceLocale || contextLocale || 'en';
  const [videoFormat, setVideoFormat] = useState<"presentation" | "short">("presentation");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("v") === "short") {
        setVideoFormat("short");
      } else if (params.get("v") === "presentation") {
        setVideoFormat("presentation");
      }
    }
  }, []);

  const videoSrc =
    videoFormat === "short"
      ? SHORT_VIDEO_BY_LOCALE[activeLocale] || SHORT_VIDEO_BY_LOCALE.en
      : VIDEO_BY_LOCALE[activeLocale] || VIDEO_BY_LOCALE.en;
  const formatLabels = FORMAT_SWITCH_LABELS[activeLocale] || FORMAT_SWITCH_LABELS.en;
  const labels = SOUND_LABELS[activeLocale] || SOUND_LABELS.en;
  const meta = VIDEO_METADATA[activeLocale] || VIDEO_METADATA.en;

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Schema.org VideoObject for Google Search & Google Videos indexation
  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": meta.name,
    "description": meta.description,
    "thumbnailUrl": activeLocale === "ar"
      ? [
          "https://www.ductedexpert.com/videos/ductedexpert-presentation-ar-poster.jpg",
          "https://www.ductedexpert.com/videos/ductedexpert-presentation-poster.jpg"
        ]
      : [
          "https://www.ductedexpert.com/videos/ductedexpert-presentation-poster.jpg"
        ],
    "uploadDate": "2026-11-29T08:00:00+01:00",
    "duration": meta.duration,
    "contentUrl": `https://www.ductedexpert.com${videoSrc}`,
    "embedUrl": `https://www.ductedexpert.com${videoSrc}`,
    "inLanguage": activeLocale === "ar" ? "ar-MA" : activeLocale,
    ...(activeLocale === "ar" ? {
      "regionsAllowed": ["MA", "FR", "SA", "AE", "QA", "KW"],
      "keywords": "Gainable Maroc, climatisation gainable Maroc, VRV Maroc, Daikin Maroc, climatiseur Casablanca, installation gainable Marrakech, AMPF Maroc",
    } : {}),
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let isSubscribed = true;

    // Reload video when source changes
    video.load();

    const startPlaybackWithSound = () => {
      if (!isSubscribed) return;
      video.muted = false;
      video.volume = 1;

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (isSubscribed) setIsMuted(false);
          })
          .catch(() => {
            // Browser autoplay policy rejected unmuted audio on cold start
            if (isSubscribed) {
              video.muted = true;
              setIsMuted(true);
              video.play().catch(() => {});
            }
          });
      }
    };

    if (video.readyState >= 2) {
      startPlaybackWithSound();
    } else {
      video.addEventListener("canplay", startPlaybackWithSound, { once: true });
      video.addEventListener("loadeddata", startPlaybackWithSound, { once: true });
    }

    // Unmute on ANY subsequent user interaction across window
    const unmuteOnUserGesture = () => {
      if (video) {
        video.muted = false;
        video.volume = 1;
        video.play().catch(() => {});
        setIsMuted(false);
      }
      removeListeners();
    };

    const removeListeners = () => {
      const events = ["click", "pointerdown", "touchstart", "touchend", "keydown", "wheel"];
      events.forEach((ev) => window.removeEventListener(ev, unmuteOnUserGesture, { capture: true }));
    };

    const events = ["click", "pointerdown", "touchstart", "touchend", "keydown", "wheel"];
    events.forEach((ev) => window.addEventListener(ev, unmuteOnUserGesture, { capture: true, once: true }));

    return () => {
      isSubscribed = false;
      removeListeners();
      video.removeEventListener("canplay", startPlaybackWithSound);
      video.removeEventListener("loadeddata", startPlaybackWithSound);
    };
  }, [videoSrc]);

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    if (video.muted) {
      video.muted = false;
      video.volume = 1;
      video.play().catch(() => {});
      setIsMuted(false);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
  };

  const handleContainerClick = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.muted) {
      video.muted = false;
      video.volume = 1;
      video.play().catch(() => {});
      setIsMuted(false);
    }
  };

  return (
    <>
      {/* Google Video SEO Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
      />

      <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => setVideoFormat("short")}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
            videoFormat === "short"
              ? "bg-[#D59B2B] text-white border-[#D59B2B] shadow-md"
              : "bg-white text-[#1F2D3D] border-slate-300 hover:border-[#D59B2B]"
          }`}
        >
          {formatLabels.short}
        </button>
        <button
          type="button"
          onClick={() => setVideoFormat("presentation")}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
            videoFormat === "presentation"
              ? "bg-[#1F2D3D] text-white border-[#1F2D3D] shadow-md"
              : "bg-white text-[#1F2D3D] border-slate-300 hover:border-[#1F2D3D]"
          }`}
        >
          {formatLabels.full}
        </button>
      </div>

      <div 
        onClick={handleContainerClick}
        className={`relative ${videoFormat === "short" ? "max-w-sm mx-auto aspect-[9/16] max-h-[72vh] bg-black" : "aspect-video bg-white"} rounded-2xl overflow-hidden shadow-2xl border border-slate-200 group cursor-pointer ${className}`}
      >
        <video
          key={videoSrc}
          ref={videoRef}
          title={meta.name}
          className="w-full h-full object-contain mx-auto block"
          autoPlay
          loop
          playsInline
          controls
          preload="auto"
          poster={activeLocale === "ar" ? "/videos/ductedexpert-presentation-ar-poster.jpg" : "/videos/ductedexpert-presentation-poster.jpg"}
        >
          <source src={videoSrc} type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Floating Sound Toggle Pill */}
        <button
          onClick={toggleSound}
          type="button"
          aria-label={isMuted ? labels.unmute : labels.on}
          className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-[#1F2D3D]/90 hover:bg-[#1F2D3D] text-white text-xs sm:text-sm font-semibold px-3 py-2 sm:px-4 sm:py-2 rounded-full shadow-xl backdrop-blur-md transition-all duration-300 transform hover:scale-105 border border-white/20 cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-[#D59B2B] animate-pulse" />
              <span>{labels.unmute}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>{labels.on}</span>
            </>
          )}
        </button>

        {/* Center Unmute Banner if Browser Blocked Sound on Cold Start */}
        {isMuted && (
          <div className="absolute inset-x-0 bottom-16 sm:bottom-20 z-20 flex justify-center pointer-events-none px-4">
            <div className="bg-[#1F2D3D]/95 text-white px-5 py-2.5 rounded-full shadow-2xl backdrop-blur-md border border-[#D59B2B]/40 flex items-center gap-3 animate-bounce">
              <Volume2 className="w-5 h-5 text-[#D59B2B]" />
              <span className="text-sm font-semibold">{labels.unmute}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
