"use client";

import { ProCard } from "@/components/features/pro-card";
import { Button } from "@/components/ui/button";
import { Filter, RefreshCcw, ChevronDown, MapPin, ShieldCheck, Check, Map as MapIcon, List } from "lucide-react";
import { useState, useEffect, Suspense, useRef, useId } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import {
    EXPERT_TECHNOLOGIES,
    EXPERT_BATIMENTS,
} from "@/lib/constants";
import { ContactWizard } from "@/components/features/contact/contact-wizard";
import { NoResultsForm } from "./no-results-form";
import { useLanguage } from "@/components/layout/language-provider";
import { INTERNATIONAL_COUNTRIES, Locale, translateTerm, withLocalePath } from "@/lib/i18n";
import { CountryFlag } from "@/components/ui/country-flag";
import { getCountryMapView, sortDuctedExpertsByIpGeo } from "@/lib/geo-sort";

const MOBILE_MAP_I18N: Record<
    Locale,
    {
        mapShort: string;
        listShort: string;
        openMapPill: string;
        openListPill: string;
        aroundMe: string;
        locating: string;
        geoDenied: string;
    }
> = {
    en: {
        mapShort: "Map",
        listShort: "List",
        openMapPill: "Search on Map",
        openListPill: "View List",
        aroundMe: "Near me",
        locating: "Locating...",
        geoDenied: "Please enable location access in your browser to center the map around you.",
    },
    de: {
        mapShort: "Karte",
        listShort: "Liste",
        openMapPill: "Auf Karte suchen",
        openListPill: "Liste anzeigen",
        aroundMe: "In meiner Nähe",
        locating: "Standort...",
        geoDenied: "Bitte aktivieren Sie den Standortzugriff in Ihrem Browser, um Fachbetriebe in Ihrer Nähe zu sehen.",
    },
    fi: {
        mapShort: "Kartta",
        listShort: "Lista",
        openMapPill: "Hae kartalta",
        openListPill: "Näytä lista",
        aroundMe: "Lähelläni",
        locating: "Paikannetaan...",
        geoDenied: "Salli sijainnin käyttö selaimessasi keskittääksesi kartan sijaintiisi.",
    },
    es: {
        mapShort: "Mapa",
        listShort: "Lista",
        openMapPill: "Buscar en el mapa",
        openListPill: "Ver la lista",
        aroundMe: "Cerca de mí",
        locating: "Ubicando...",
        geoDenied: "Active la geolocalización en su navegador para centrar el mapa alrededor de su ubicación.",
    },
    it: {
        mapShort: "Mappa",
        listShort: "Lista",
        openMapPill: "Cerca sulla mappa",
        openListPill: "Vedi la lista",
        aroundMe: "Vicino a me",
        locating: "Localizzazione...",
        geoDenied: "Attiva la geolocalizzazione nel browser per centrare la mappa intorno a te.",
    },
    ar: {
        mapShort: "الخريطة",
        listShort: "القائمة",
        openMapPill: "البحث في الخريطة",
        openListPill: "عرض القائمة",
        aroundMe: "بالقرب مني",
        locating: "جاري تحديد الموقع...",
        geoDenied: "يرجى تفعيل تحديد الموقع الجغرافي في متصفحك لعرض الخبراء القريبين منك.",
    },
};

const SearchMap = dynamic(() => import("@/components/features/search-map"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-slate-200 animate-pulse flex items-center justify-center text-slate-400">
            Loading map...
        </div>
    )
});

function FilterDropdown({ label, children, active = false }: { label: string, children: React.ReactNode, active?: boolean }) {
    const [isOpen, setIsOpen] = useState(false);
    const id = useId();
    const dropdownId = `dropdown-${id}`;

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={dropdownId}
                className={`flex items-center gap-2 px-4 h-10 rounded-md border text-sm font-medium transition-colors ${isOpen || active ? 'border-[#D59B2B] bg-[#FFF8ED] text-[#D59B2B]' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'}`}
            >
                {label}
                <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} aria-hidden="true" />
                    <div
                        id={dropdownId}
                        role="listbox"
                        className="absolute top-full left-0 rtl:left-auto rtl:right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-slate-100 z-20 p-4 max-h-[80vh] overflow-y-auto focus:outline-none"
                    >
                        {children}
                    </div>
                </>
            )}
        </div>
    );
}

function SearchPageContent({ initialExperts, initialView }: { initialExperts: any[], initialView: { center: number[], zoom: number } }) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();
    const { locale, t } = useLanguage();

    const getParam = (key: string) => searchParams?.get(key);
    const getListParam = (key: string) => searchParams?.get(key)?.split(',').filter(Boolean) || [];

    const filterParam = searchParams?.get('filter');
    const typeParams = searchParams?.getAll('type') || [];

    const isDefault = typeParams.length === 0 && !filterParam;
    const initialSociete = isDefault || typeParams.includes('societe');
    const initialBureau = isDefault || typeParams.includes('bureau') || filterParam === 'bureau_etude';

    // Only Societe (Climatisation/HVAC) and Bureau d'étude (NO Diagnostic Immobilier)
    const [expertFilters, setExpertFilters] = useState({
        societe: initialSociete,
        bureau: initialBureau,
    });

    const [locationFilter, setLocationFilter] = useState(getParam('city') || "");
    const [countryFilter, setCountryFilter] = useState(getParam('country') || "");
    const [verifiedOnly, setVerifiedOnly] = useState(
        getParam('verified') === 'true' || getParam('verified') === '1'
    );
    const [selectedTechs, setSelectedTechs] = useState<string[]>(getListParam('technologies'));
    const [selectedBatiments, setSelectedBatiments] = useState<string[]>(getListParam('batiments'));

    const INITIAL_BATCH = 12;
    const SCROLL_BATCH = 16;
    const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);
    const [experts, setExperts] = useState<any[]>(initialExperts);
    const [geoCountry, setGeoCountry] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const activeView = geoCountry
        ? getCountryMapView(geoCountry, initialView)
        : initialView;

    useEffect(() => {
        if (verifiedOnly || countryFilter || locationFilter || selectedTechs.length > 0 || selectedBatiments.length > 0 || getParam('q')) {
            return;
        }
        let cancelled = false;

        const baseFiltered = initialExperts.filter((e) => {
            const types: string[] = e.expertTypes || [];
            return (
                (expertFilters.societe && types.includes('cvc_climatisation')) ||
                (expertFilters.bureau && types.includes('bureau_detude'))
            );
        });

        const geoParams = new URLSearchParams();
        const testCountry = searchParams?.get("testCountry");
        const testLat = searchParams?.get("testLat");
        const testLng = searchParams?.get("testLng");
        if (testCountry) geoParams.set("testCountry", testCountry);
        if (testLat) geoParams.set("testLat", testLat);
        if (testLng) geoParams.set("testLng", testLng);

        const qs = geoParams.toString();
        fetch(`/api/geo${qs ? `?${qs}` : ""}`, { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((geo) => {
                if (cancelled || !geo) return;
                const resolvedCountry = (geo.country || "").trim();
                if (resolvedCountry) {
                    setGeoCountry(resolvedCountry);
                    setExperts(
                        sortDuctedExpertsByIpGeo(baseFiltered, {
                            ipCountry: resolvedCountry,
                            ipLat: typeof geo.lat === "number" ? geo.lat : undefined,
                            ipLng: typeof geo.lng === "number" ? geo.lng : undefined,
                            nearbyRadiusKm: 150,
                        })
                    );
                }
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const [selectedExperts, setSelectedExperts] = useState<any[]>([]);
    const [searchCoords, setSearchCoords] = useState<[number, number] | undefined>(undefined);

    const toggleExpertSelection = (expert: any) => {
        if (selectedExperts.find(e => e.id === expert.id)) {
            setSelectedExperts(prev => prev.filter(e => e.id !== expert.id));
        } else {
            if (selectedExperts.length >= 5) {
                alert(t.home.maxSelectionAlert);
                return;
            }
            setSelectedExperts(prev => [...prev, expert]);
        }
    };

    const fetchExperts = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();

            const testCountry = searchParams?.get('testCountry');
            const testLat = searchParams?.get('testLat');
            const testLng = searchParams?.get('testLng');
            if (testCountry) params.append('testCountry', testCountry);
            if (testLat) params.append('testLat', testLat);
            if (testLng) params.append('testLng', testLng);

            if (expertFilters.societe) params.append('type', 'societe');
            if (expertFilters.bureau) params.append('type', 'bureau');

            if (locationFilter) {
                params.append('city', locationFilter);
                try {
                    const query = locationFilter + (countryFilter ? `, ${countryFilter}` : "");
                    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
                    if (geoRes.ok) {
                        const geoData = await geoRes.json();
                        if (geoData && geoData.length > 0) {
                            const lat = parseFloat(geoData[0].lat);
                            const lng = parseFloat(geoData[0].lon);
                            params.append('lat', lat.toString());
                            params.append('lng', lng.toString());
                            setSearchCoords([lat, lng]);
                        } else {
                            setSearchCoords(undefined);
                        }
                    }
                } catch (e) {
                    console.error("Geocoding failed for search:", e);
                }
            }
            if (countryFilter) params.append('country', countryFilter);
            if (verifiedOnly) params.append('verified', 'true');
            if (selectedTechs.length) params.append('technologies', selectedTechs.join(','));
            if (selectedBatiments.length) params.append('batiments', selectedBatiments.join(','));

            router.replace(`${pathname}?${params.toString()}`, { scroll: false });

            const res = await fetch(`/api/experts/search?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setExperts(data);
                setVisibleCount(INITIAL_BATCH);
            }
        } catch (error) {
            console.error("Error fetching experts:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const sentinel = loadMoreRef.current;
        if (!sentinel || visibleCount >= experts.length) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    setVisibleCount((prev) => Math.min(prev + SCROLL_BATCH, experts.length));
                }
            },
            { rootMargin: "800px 0px" }
        );
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [visibleCount, experts.length]);

    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            fetchExperts();
        }, 300);
        return () => clearTimeout(timer);
    }, [expertFilters, verifiedOnly, locationFilter, countryFilter, selectedTechs, selectedBatiments, pathname, router]);

    const handleExpertChange = (key: keyof typeof expertFilters) => {
        setExpertFilters(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const triggerSearch = () => {
        fetchExperts();
    };

    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [mobileView, setMobileView] = useState<"list" | "map">("list");
    const [shouldMountMap, setShouldMountMap] = useState(false);
    const mapUi = MOBILE_MAP_I18N[locale] || MOBILE_MAP_I18N.en;

    useEffect(() => {
        if (typeof window !== "undefined" && window.innerWidth >= 1024) {
            setShouldMountMap(true);
        }
        const onResize = () => {
            if (window.innerWidth >= 1024) setShouldMountMap(true);
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    const toggleMobileMap = () => {
        setShouldMountMap(true);
        setShowMobileFilters(false);
        setMobileView((prev) => {
            const next = prev === "list" ? "map" : "list";
            if (next === "map" && typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
            }
            return next;
        });
    };

    // Lock page vertical scrolling while mobile map mode is active so the map stays perfectly framed in the center
    useEffect(() => {
        if (typeof window === "undefined") return;
        const syncScrollLock = () => {
            if (mobileView === "map" && window.innerWidth < 1024) {
                document.documentElement.style.overflow = "hidden";
                document.body.style.overflow = "hidden";
            } else {
                document.documentElement.style.overflow = "";
                document.body.style.overflow = "";
            }
        };
        syncScrollLock();
        window.addEventListener("resize", syncScrollLock);
        return () => {
            window.removeEventListener("resize", syncScrollLock);
            document.documentElement.style.overflow = "";
            document.body.style.overflow = "";
        };
    }, [mobileView]);

    const handleLocateUserOnMap = async (coords: [number, number]) => {
        setSearchCoords(coords);
        try {
            const params = new URLSearchParams();
            if (expertFilters.societe) params.append("type", "societe");
            if (expertFilters.bureau) params.append("type", "bureau");
            if (verifiedOnly) params.append("verified", "true");
            if (countryFilter) params.append("country", countryFilter);
            if (selectedTechs.length) params.append("technologies", selectedTechs.join(","));
            if (selectedBatiments.length) params.append("batiments", selectedBatiments.join(","));
            params.append("lat", coords[0].toString());
            params.append("lng", coords[1].toString());

            const res = await fetch(`/api/experts/search?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    setExperts(data);
                    setVisibleCount(INITIAL_BATCH);
                }
            }
        } catch (err) {
            console.error("GPS search error:", err);
        }
    };

    return (
        <div
            className={
                mobileView === "map"
                    ? "fixed inset-x-0 top-16 md:top-20 bottom-0 z-40 bg-slate-50 font-sans flex flex-col overflow-hidden overscroll-none lg:static lg:inset-auto lg:z-auto lg:min-h-screen lg:overflow-visible"
                    : "min-h-screen bg-slate-50 font-sans flex flex-col"
            }
        >
            {/* --- TOP FILTER BAR --- */}
            <div
                className={`bg-white border-b border-slate-100 shadow-sm z-30 transition-all shrink-0 ${
                    mobileView === "map"
                        ? "relative lg:sticky lg:top-20 max-h-[46dvh] overflow-y-auto lg:max-h-none lg:overflow-visible"
                        : "sticky top-16 md:top-20"
                }`}
            >
                <div className="container mx-auto px-4 py-3">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">

                        {/* Mobile Toggle & Label */}
                        <div className="flex items-center justify-between w-full lg:w-auto lg:hidden gap-2">
                            <span className="text-sm font-bold text-[#1F2D3D]">{t.home.filterLabel}</span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={toggleMobileMap}
                                    className={`flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-md border transition-colors ${
                                        mobileView === "map"
                                            ? "bg-[#1F2D3D] text-white border-[#1F2D3D]"
                                            : "bg-white text-[#1F2D3D] border-slate-300"
                                    }`}
                                >
                                    {mobileView === "map" ? (
                                        <>
                                            <List className="w-4 h-4 text-[#D59B2B]" />
                                            <span>{mapUi.listShort}</span>
                                        </>
                                    ) : (
                                        <>
                                            <MapIcon className="w-4 h-4 text-[#D59B2B]" />
                                            <span>{mapUi.mapShort}</span>
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={() => setShowMobileFilters(!showMobileFilters)}
                                    aria-expanded={showMobileFilters}
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#D59B2B] border border-[#D59B2B] px-3 py-1.5 rounded-md"
                                >
                                    <Filter className="w-4 h-4" />
                                    {showMobileFilters ? t.home.hideFilters : t.home.showFilters}
                                </button>
                            </div>
                        </div>

                        {/* Filters List */}
                        <div className={`${showMobileFilters ? 'flex' : 'hidden'} lg:flex flex-wrap items-center gap-3 w-full lg:w-auto border-b lg:border-b-0 pb-4 lg:pb-0 border-slate-100 mb-2 lg:mb-0`}>
                            <span className="hidden lg:inline text-sm font-bold text-[#1F2D3D] mr-1">{t.home.filterLabel}</span>

                            {/* Filter 0: 1-Click Verified Expert Toggle (all 6 locales) */}
                            <button
                                type="button"
                                aria-pressed={verifiedOnly}
                                onClick={() => setVerifiedOnly((prev) => !prev)}
                                className={`flex items-center gap-1.5 px-3.5 h-10 rounded-md border text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                                    verifiedOnly
                                        ? 'border-[#D59B2B] bg-[#FFF8ED] text-[#D59B2B] ring-1 ring-[#D59B2B]/30 shadow-xs'
                                        : 'border-slate-300 bg-white text-slate-700 hover:border-[#D59B2B] hover:text-[#1F2D3D]'
                                }`}
                            >
                                <ShieldCheck className="w-4 h-4 text-[#D59B2B] shrink-0" aria-hidden="true" />
                                <span>{t.nav.verifiedExpert}</span>
                                {verifiedOnly && <Check className="w-3.5 h-3.5 text-[#D59B2B] shrink-0" aria-hidden="true" />}
                            </button>

                            {/* Filter 1: Expert Type (Only Climatisation & Bureau d'étude) */}
                            <FilterDropdown label={t.home.expertTypeFilter} active={expertFilters.societe || expertFilters.bureau}>
                                <div className="space-y-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="rounded accent-[#D59B2B] w-4 h-4"
                                            checked={expertFilters.societe}
                                            onChange={() => handleExpertChange('societe')}
                                        />
                                        <span className={`text-sm ${expertFilters.societe ? 'text-[#D59B2B] font-bold' : 'text-slate-600 font-medium'}`}>
                                            {t.home.hvacCompany}
                                        </span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="rounded accent-[#D59B2B] w-4 h-4"
                                            checked={expertFilters.bureau}
                                            onChange={() => handleExpertChange('bureau')}
                                        />
                                        <span className={`text-sm ${expertFilters.bureau ? 'text-[#D59B2B] font-bold' : 'text-slate-600'}`}>
                                            {t.home.engineeringOffice}
                                        </span>
                                    </label>
                                </div>
                            </FilterDropdown>

                            {/* Filter 2: Technologies (translated labels, canonical DB values) */}
                            {expertFilters.societe && (
                                <FilterDropdown label={t.home.technologiesFilter} active={selectedTechs.length > 0}>
                                    <div className="space-y-2">
                                        {EXPERT_TECHNOLOGIES.map((canonicalItem) => (
                                            <label key={canonicalItem} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="rounded accent-[#D59B2B] w-4 h-4"
                                                    checked={selectedTechs.includes(canonicalItem)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) setSelectedTechs([...selectedTechs, canonicalItem]);
                                                        else setSelectedTechs(selectedTechs.filter(x => x !== canonicalItem));
                                                    }}
                                                />
                                                <span className="text-sm text-slate-600">
                                                    {translateTerm(canonicalItem, locale)}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </FilterDropdown>
                            )}

                            {/* Filter 3: Building Types (translated labels, canonical DB values) */}
                            <FilterDropdown label={t.home.buildingTypeFilter} active={selectedBatiments.length > 0}>
                                <div className="space-y-2">
                                    {EXPERT_BATIMENTS.map((canonicalItem) => (
                                        <label key={canonicalItem} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="rounded accent-[#D59B2B] w-4 h-4"
                                                checked={selectedBatiments.includes(canonicalItem)}
                                                onChange={(e) => {
                                                    if (e.target.checked) setSelectedBatiments([...selectedBatiments, canonicalItem]);
                                                    else setSelectedBatiments(selectedBatiments.filter(b => b !== canonicalItem));
                                                }}
                                            />
                                            <span className="text-sm text-slate-600">
                                                {translateTerm(canonicalItem, locale)}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </FilterDropdown>

                            {/* Filter 4: Country */}
                            <FilterDropdown label={t.home.countryFilter} active={!!countryFilter}>
                                <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                                    {INTERNATIONAL_COUNTRIES.map((c) => (
                                        <label
                                            key={c.value}
                                            className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                                        >
                                            <input
                                                type="checkbox"
                                                className="rounded accent-[#D59B2B] w-4 h-4 shrink-0"
                                                checked={countryFilter === c.value}
                                                onChange={() => setCountryFilter(countryFilter === c.value ? "" : c.value)}
                                            />
                                            <CountryFlag code={c.code} alt={c.value} className="w-5 h-3.5" />
                                            <span className="text-sm font-medium text-slate-700">
                                                {translateTerm(c.value, locale)}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </FilterDropdown>

                            <button
                                aria-label="Reset filters"
                                onClick={() => {
                                    setExpertFilters({ societe: true, bureau: true });
                                    setVerifiedOnly(false);
                                    setSelectedTechs([]);
                                    setSelectedBatiments([]);
                                    setLocationFilter("");
                                    setCountryFilter("");
                                    setSearchCoords(undefined);
                                }}
                                className="p-2 text-slate-400 hover:text-[#D59B2B] hover:bg-slate-50 rounded-md transition-colors"
                            >
                                <RefreshCcw className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Search Input Group */}
                        <div className="flex items-center gap-2 w-full lg:w-auto">
                            <div className="relative flex-1 min-w-0 lg:w-72">
                                <MapPin className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
                                <input
                                    type="text"
                                    placeholder={t.home.cityPlaceholder}
                                    value={locationFilter}
                                    onChange={(e) => setLocationFilter(e.target.value)}
                                    aria-label={t.home.cityPlaceholder}
                                    className="w-full pl-10 pr-4 rtl:pl-4 rtl:pr-10 h-10 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D59B2B] focus:border-transparent text-sm"
                                />
                            </div>
                            <Button
                                aria-label={t.home.searchBtn}
                                onClick={triggerSearch}
                                className="bg-[#D59B2B] hover:bg-[#b88622] text-white h-10 px-4 flex items-center gap-2 shadow-sm whitespace-nowrap"
                            >
                                <span className="hidden sm:inline">{t.home.searchBtn}</span>
                                <Filter className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MAIN CONTENT (Split View on Desktop, Perfectly Framed Locked Map on Mobile) --- */}
            <div
                className={
                    mobileView === "map"
                        ? "flex-1 min-h-0 flex flex-col px-2.5 py-2.5 lg:block lg:container lg:mx-auto lg:px-4 lg:py-8"
                        : "flex-1 container mx-auto px-4 py-4 lg:py-8"
                }
            >
                <div
                    className={
                        mobileView === "map"
                            ? "flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:h-full"
                            : "grid grid-cols-1 lg:grid-cols-12 gap-8 h-full"
                    }
                >

                    {/* --- LEFT: LISTING --- */}
                    <main className={`${mobileView === "map" ? "hidden lg:block" : "block"} lg:col-span-7 space-y-6 pb-16 lg:pb-0`}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-[#1F2D3D]">{t.home.nearbyExperts}</h2>
                        </div>

                        <div className="space-y-4">
                            {isLoading ? (
                                <p>{t.home.loadingExperts}</p>
                            ) : experts.length > 0 ? (
                                experts.slice(0, visibleCount).map(pro => (
                                    <ProCard
                                        key={pro.id}
                                        id={pro.id}
                                        slug={pro.slug}
                                        {...pro}
                                        selectable={true}
                                        priority={false}
                                        isSelected={!!selectedExperts.find(e => e.id === pro.id)}
                                        onToggleSelect={() => toggleExpertSelection({
                                            id: pro.id,
                                            nom_entreprise: pro.nom_entreprise || pro.name,
                                            expert_type: pro.expertTypes?.[0] || 'cvc_climatisation',
                                            ville: pro.city
                                        })}
                                        actionButton={
                                            <ContactWizard
                                                preSelectedExperts={[{
                                                    id: pro.id,
                                                    nom_entreprise: pro.nom_entreprise || pro.name,
                                                    expert_type: pro.expertTypes?.[0] || 'cvc_climatisation',
                                                    ville: pro.city
                                                }]}
                                                triggerButton={
                                                    <Button className="w-full bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold">
                                                        {t.home.freeQuote}
                                                    </Button>
                                                }
                                            />
                                        }
                                    />
                                ))
                            ) : (
                                <NoResultsForm location={locationFilter} country={countryFilter} />
                            )}
                        </div>
                        {visibleCount < experts.length && (
                            <div ref={loadMoreRef} className="h-8 w-full" aria-hidden="true" />
                        )}
                    </main>

                    {/* --- RIGHT: MAP (Sticky on Desktop, Full Framed Viewport on Mobile when toggled) --- */}
                    <aside
                        className={`${
                            mobileView === "map"
                                ? "flex-1 min-h-0 h-full w-full block"
                                : "hidden"
                        } lg:block lg:col-span-5 lg:h-[calc(100vh-200px)] lg:sticky lg:top-[160px]`}
                    >
                        <div className="w-full h-full bg-slate-200 rounded-2xl lg:rounded-xl overflow-hidden relative border border-slate-300 shadow-md group isolate z-0">
                            {shouldMountMap && (
                                <SearchMap
                                    experts={experts}
                                    hasLocationFilter={!!locationFilter}
                                    initialView={activeView}
                                    searchCoords={searchCoords}
                                    countryFilter={countryFilter}
                                    visibleKey={`${mobileView}-${showMobileFilters}`}
                                    tileLang={locale}
                                    onLocateUser={handleLocateUserOnMap}
                                    buildProfileHref={(slug) => withLocalePath(`/pro/${slug}`, locale)}
                                    labels={{
                                        aroundMe: mapUi.aroundMe,
                                        locating: mapUi.locating,
                                        geoDenied: mapUi.geoDenied,
                                        verifiedBadge: t.nav.verifiedExpert,
                                        viewProfile: t.home.viewProfile,
                                        freeQuote: t.home.freeQuote,
                                    }}
                                    renderQuoteAction={(pro) => (
                                        <ContactWizard
                                            preSelectedExperts={[{
                                                id: pro.id,
                                                nom_entreprise: pro.nom_entreprise || pro.name,
                                                expert_type: pro.expertTypes?.[0] || 'cvc_climatisation',
                                                ville: pro.city,
                                            }]}
                                            triggerButton={
                                                <button
                                                    type="button"
                                                    className="h-9 w-full rounded-xl bg-[#D59B2B] hover:bg-[#b88622] text-white text-xs font-bold flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                                                >
                                                    {t.home.freeQuote}
                                                </button>
                                            }
                                        />
                                    )}
                                />
                            )}
                        </div>
                    </aside>
                </div>

                {/* FLOATING MOBILE PILL: MAP / LIST (Airbnb-style thumb button) */}
                <div
                    className={`fixed ${
                        selectedExperts.length > 0 ? "bottom-24" : "bottom-5"
                    } left-1/2 -translate-x-1/2 z-40 lg:hidden`}
                >
                    <button
                        type="button"
                        onClick={toggleMobileMap}
                        className="bg-[#1F2D3D] hover:bg-slate-800 text-white border-2 border-[#D59B2B]/80 shadow-2xl rounded-full px-5 py-3 font-bold text-sm flex items-center gap-2.5 active:scale-95 transition-all whitespace-nowrap"
                    >
                        {mobileView === "map" ? (
                            <>
                                <List className="w-4 h-4 text-[#D59B2B]" />
                                <span>{mapUi.openListPill}</span>
                            </>
                        ) : (
                            <>
                                <MapIcon className="w-4 h-4 text-[#D59B2B]" />
                                <span>{mapUi.openMapPill}</span>
                            </>
                        )}
                    </button>
                </div>

                {/* FLOATING ACTION BAR FOR SELECTION */}
                {selectedExperts.length > 0 && (
                    <div className="fixed bottom-5 left-1/2 transform -translate-x-1/2 z-40 w-[95%] max-w-lg">
                        <div className="bg-[#1F2D3D] text-white rounded-xl shadow-2xl p-4 flex items-center justify-between border border-slate-700">
                            <div className="flex items-center gap-3">
                                <div className="bg-[#D59B2B] text-white font-bold w-10 h-10 rounded-full flex items-center justify-center">
                                    {selectedExperts.length}
                                </div>
                                <div className="text-sm">
                                    <span className="font-bold block">{t.home.selectedPros}</span>
                                    <span className="text-slate-300 text-xs">{t.home.freeNoCommitment}</span>
                                </div>
                            </div>

                            <ContactWizard
                                preSelectedExperts={selectedExperts}
                                triggerButton={
                                    <Button className="bg-white text-[#1F2D3D] hover:bg-slate-100 font-bold px-6">
                                        {t.home.requestQuote}
                                    </Button>
                                }
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function SearchPageClient({ initialExperts = [], initialView }: { initialExperts?: any[], initialView?: { center: number[], zoom: number } }) {
    const safeView = initialView || { center: [51.5074, -0.1278], zoom: 4 };
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <SearchPageContent initialExperts={initialExperts} initialView={safeView} />
        </Suspense>
    );
}
