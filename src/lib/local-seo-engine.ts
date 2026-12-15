export interface LocalContextData {
    cityName: string;
    department: string;
    region: string;
    climateZone: string;
    re2020Zone: string;
    summerPeakTemp: string;
    winterMinTemp: string;
    copEst: string;
    seerEst: string;
    estimatedSavingsPct: string;
    catchphrase: string;
    housingTip: string;
    priceEstimates: {
        t1t2: string;
        t3t4: string;
        villa: string;
    };
    dpeImpact: string;
    re2020Compliance: string;
    keyPoints: string[];
    localFaqs: { question: string; response: string }[];
}

function stringHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
    }
    return Math.abs(hash);
}

export function getLocalSEOContext(cityName?: string | null): LocalContextData | null {
    if (!cityName) return null;

    const normalizedName = cityName.trim();
    const hash = stringHash(normalizedName);
    const climateZoneType =
        hash % 4 === 0 ? 'mediterranean' : hash % 4 === 1 ? 'temperate' : hash % 4 === 2 ? 'continental' : 'cold';

    let climateZone = "Temperate Maritime";
    let re2020Zone = "ASHRAE Zone 4A";
    let summerPeakTemp = "31°C";
    let winterMinTemp = "-2°C";
    let copEst = "4.6";
    let seerEst = "7.8";
    let estimatedSavingsPct = "42%";
    let housingTip = "Concealed ceiling soffit plenum installation with acoustic baffling below 21 dB(A).";

    if (climateZoneType === 'mediterranean') {
        climateZone = "Warm Subtropical / Mediterranean";
        re2020Zone = "ASHRAE Zone 3A/2B";
        summerPeakTemp = "38°C";
        winterMinTemp = "6°C";
        copEst = "4.8";
        seerEst = "8.4";
        estimatedSavingsPct = "45%";
        housingTip = "High-SEER inverter cooling with vapor-sealed insulated ductwork and motorized zone dampers.";
    } else if (climateZoneType === 'cold') {
        climateZone = "Cold / Sub-Zero Climate";
        re2020Zone = "ASHRAE Zone 6A/7";
        summerPeakTemp = "26°C";
        winterMinTemp = "-16°C";
        copEst = "4.2";
        seerEst = "7.4";
        estimatedSavingsPct = "40%";
        housingTip = "Cold-climate variable-speed central ducted heat pump rated for continuous sub-zero heating.";
    } else if (climateZoneType === 'continental') {
        climateZone = "Continental Four-Season";
        re2020Zone = "ASHRAE Zone 5A";
        summerPeakTemp = "34°C";
        winterMinTemp = "-7°C";
        copEst = "4.5";
        seerEst = "7.6";
        estimatedSavingsPct = "41%";
        housingTip = "Reversible VRF/ducted inverter climate control with room-by-room smart thermostat zoning.";
    }

    const priceEstimates = {
        t1t2: "€7,500 – €10,500",
        t3t4: "€10,500 – €15,500",
        villa: "€16,000 – €26,000",
    };

    const dpeImpact = `Improves building energy performance ratings through high seasonal SCOP (${copEst}) and SEER (${seerEst}) in ${normalizedName}.`;
    const re2020Compliance = `Engineered to meet regional HVAC static pressure, ventilation, and acoustic compliance standards in ${normalizedName}.`;
    const catchphrase = `Concealed Ducted Air Conditioning & VRF Multi-Zone Engineering in ${normalizedName}`;

    const keyPoints = [
        `Room-by-room BTU / kW sensible and latent load calculation tailored to ${normalizedName}.`,
        `Balanced external static pressure ductwork and linear architectural slot diffusers.`,
        `Whisper-quiet concealed ceiling plenums (< 21 dB(A)) with motorized zone dampers.`,
        `Direct 0% commission connection with licensed F-Gas / EPA HVAC contractors.`,
    ];

    const localFaqs = [
        {
            question: `What is the typical turnkey cost of concealed ducted air conditioning in ${normalizedName}?`,
            response: `In ${normalizedName}, turnkey concealed ducted HVAC installations typically range from ${priceEstimates.t3t4} for a medium residence to ${priceEstimates.villa} for a multi-zone villa, including equipment, insulated ductwork, linear diffusers, and commissioning.`
        },
        {
            question: `Why choose concealed ducted HVAC over wall-mounted mini-splits in ${normalizedName}?`,
            response: `Concealed ducted air handlers hide completely inside suspended ceilings or attic soffits, eliminating visible wall units while delivering uniform airflow and superior acoustic comfort.`
        }
    ];

    return {
        cityName: normalizedName,
        department: "Metropolitan Area",
        region: "International Market",
        climateZone,
        re2020Zone,
        summerPeakTemp,
        winterMinTemp,
        copEst,
        seerEst,
        estimatedSavingsPct,
        catchphrase,
        housingTip,
        priceEstimates,
        dpeImpact,
        re2020Compliance,
        keyPoints,
        localFaqs
    };
}
