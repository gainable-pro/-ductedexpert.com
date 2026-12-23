export interface CityDossierFaq {
    question: string;
    answer: string;
}

export interface CityLocaleDossier {
    heroSubtitle: string;
    architectureTitle: string;
    architectureParagraphs: string[];
    climateTitle: string;
    climateParagraphs: string[];
    regulationTitle: string;
    regulationParagraphs: string[];
    keyDrivers: string[];
    maintenanceTitle: string;
    maintenanceIntro: string;
    maintenanceChecklist: string[];
    whyVerifiedTitle: string;
    whyVerifiedParagraphs: string[];
    faqs: CityDossierFaq[];
}

// Keyed by `${countryCode}:${citySlug}`, e.g. "ES:madrid", "IT:milan", "DE:dusseldorf", "FI:helsinki", "GB:london"
// Value maps locale ("en", "es", "it", "de", "fi", "ar") -> CityLocaleDossier
export type CityDossierRegistry = Record<string, Record<string, CityLocaleDossier>>;
