import { CityDossierFaq, CityDossierRegistry, CityLocaleDossier } from "./types";
import { SPAIN_DOSSIERS } from "./spain";
import { ITALY_DOSSIERS } from "./italy";
import { FINLAND_DOSSIERS } from "./finland";
import { GERMANY_1_DOSSIERS } from "./germany-1";
import { GERMANY_2_DOSSIERS } from "./germany-2";
import { SWITZERLAND_DOSSIERS } from "./switzerland";
import { UK_1_DOSSIERS } from "./uk-1";
import { UK_2_DOSSIERS } from "./uk-2";
import { CANADA_DOSSIERS } from "./canada";
import { US_1_DOSSIERS } from "./us-1";
import { US_2_DOSSIERS } from "./us-2";
import { SAUDI_1_DOSSIERS } from "./saudi-1";
import { SAUDI_2_DOSSIERS } from "./saudi-2";
import { SAUDI_3_DOSSIERS } from "./saudi-3";
import { UAE_1_DOSSIERS } from "./uae-1";
import { UAE_2_DOSSIERS } from "./uae-2";
import { QATAR_DOSSIERS } from "./qatar";
import { MOROCCO_INTL_DOSSIERS } from "./morocco-intl";

export type { CityDossierFaq, CityDossierRegistry, CityLocaleDossier };

export const ALL_CITY_DOSSIERS: CityDossierRegistry = {
    ...SPAIN_DOSSIERS,
    ...ITALY_DOSSIERS,
    ...FINLAND_DOSSIERS,
    ...GERMANY_1_DOSSIERS,
    ...GERMANY_2_DOSSIERS,
    ...SWITZERLAND_DOSSIERS,
    ...UK_1_DOSSIERS,
    ...UK_2_DOSSIERS,
    ...CANADA_DOSSIERS,
    ...US_1_DOSSIERS,
    ...US_2_DOSSIERS,
    ...SAUDI_1_DOSSIERS,
    ...SAUDI_2_DOSSIERS,
    ...SAUDI_3_DOSSIERS,
    ...UAE_1_DOSSIERS,
    ...UAE_2_DOSSIERS,
    ...QATAR_DOSSIERS,
    ...MOROCCO_INTL_DOSSIERS,
};

export function getCityDossier(
    countryCode: string,
    citySlug: string,
    locale: string,
    defaultLocale: string = "en"
): CityLocaleDossier | null {
    const key = `${countryCode.toUpperCase()}:${citySlug.toLowerCase()}`;
    const entry = ALL_CITY_DOSSIERS[key];
    if (!entry) return null;
    return entry[locale] || entry[defaultLocale] || entry.en || Object.values(entry)[0] || null;
}
