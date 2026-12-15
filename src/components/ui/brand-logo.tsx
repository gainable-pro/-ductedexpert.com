import Image from "next/image";

const BRAND_LOGOS: Record<string, string> = {
    "Daikin": "daikin.png",
    "Mitsubishi": "mitsubishi.png",
    "Toshiba": "toshiba.png",
    "Gree": "gree.png",
    "Green": "green.png",
    "LG": "lg.png",
    "Panasonic": "panasonic.png",
    "Atlantic": "atlantic.png",
    "Airzone": "airzone.png",
    "Koolnova": "koolnova.png",
    "Midea": "midea.png",
    "Samsung": "samsung.png",
    "Saunier Duval": "saunier_duval.png"
};

export const BrandLogo = ({ brand, size = 40 }: { brand: string; size?: number }) => {
    const boxWidth = Math.round(size * 2.6);

    if (!brand || brand === "Autre") {
        return (
            <span
                className="inline-flex items-center justify-center px-2.5 text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200/80 rounded-md"
                style={{ height: size }}
            >
                Other
            </span>
        );
    }

    if (brand.startsWith('http') || brand.startsWith('/')) {
        return (
            <div className="relative flex items-center justify-center px-1.5 bg-white border border-slate-200/80 rounded-md overflow-hidden" style={{ width: boxWidth, height: size }}>
                <img src={brand} alt={`${brand} HVAC brand`} width={boxWidth} height={size} className="w-full h-full object-contain p-0.5" loading="lazy" />
            </div>
        );
    }

    const logoFile = BRAND_LOGOS[brand];

    if (!logoFile) {
        return (
            <span
                className="inline-flex items-center justify-center px-2.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-md"
                style={{ height: size }}
            >
                {brand}
            </span>
        );
    }

    return (
        <div className="relative flex items-center justify-center px-1.5 bg-white border border-slate-200/80 rounded-md overflow-hidden" style={{ width: boxWidth, height: size }}>
            <Image
                src={`/assets/brands/${logoFile}`}
                alt={`${brand} concealed ducted HVAC systems`}
                width={boxWidth}
                height={size}
                sizes={`${boxWidth}px`}
                loading="lazy"
                className="w-full h-full object-contain p-0.5"
            />
        </div>
    );
};
