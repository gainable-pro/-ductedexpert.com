interface ExpertSEOData {
    nomEntreprise: string;
    ville: string;
    codePostal: string;
    description?: string | null;
}

export function generateExpertMetaTitle(data: ExpertSEOData): string {
    const company = data.nomEntreprise.replace(/(\([^)]+\))(\s*\1)+/gi, "$1").trim();
    const city = data.ville.trim();
    const zip = data.codePostal ? ` (${data.codePostal})` : "";

    let title = `${company} — Concealed Ducted HVAC & VRF Contractor in ${city}${zip} | DuctedExpert`;

    if (title.length > 72) {
        title = `${company} — Concealed Ducted HVAC in ${city} | DuctedExpert`;
    }

    return title;
}

export function generateExpertMetaDescription(data: ExpertSEOData): string {
    const company = data.nomEntreprise.replace(/(\([^)]+\))(\s*\1)+/gi, "$1").trim();
    const city = data.ville.trim();
    const zip = data.codePostal ? ` (${data.codePostal})` : "";

    const desc = `${company} in ${city}${zip}: licensed concealed ducted air conditioning, VRF/VRV multi-zone climate control, and central heat pump specialist. Direct 0% commission quote.`;

    return desc.substring(0, 160);
}
