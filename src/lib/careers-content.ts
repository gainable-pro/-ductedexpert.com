// src/lib/careers-content.ts
import { Locale } from "./i18n";

export interface CareerJobContent {
  backLink: string;
  badgeOffer: string;
  badgeCommission: string;
  badgeCompany: string;
  heroTitle: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  stats: {
    commissionLabel: string;
    commissionValue: string;
    reviewLabel: string;
    reviewValue: string;
    packagesLabel: string;
    packagesValue: string;
    workModeLabel: string;
    workModeValue: string;
  };
  applyBtn: string;
  applyNotice: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutP1: string;
  aboutP2: string;
  missionBadge: string;
  missionText: string;
  videoTitle: string;
  videoSubtitle: string;
  roleTitle: string;
  roleSubtitle: string;
  roleIntro: string;
  roleMissions: string[];
  targetTitle: string;
  targetItems: string[];
  profileTitle: string;
  profileSubtitle: string;
  profileItems: string[];
  toolsTitle: string;
  toolsSubtitle: string;
  toolsItems: string[];
  compTitle: string;
  compSubtitle: string;
  compTiers: {
    tier: string;
    rate: string;
    desc: string;
    gain: string;
  }[];
  contactTitle: string;
  contactSubtitle: string;
  phoneLabel: string;
  emailLabel: string;
  closing: string;
  calculator: {
    title: string;
    subtitle: string;
    tierLabel: string;
    reviewNotice: string;
    tierJunior: string;
    tierSenior: string;
    tierElite: string;
    step2Label: string;
    step3Label: string;
    plan750: string;
    plan1200: string;
    dailyCommission: string;
    dailyVolume: string;
    monthlyCommission: string;
    monthlyVolume: string;
    monthlyNotice: string;
    applyCta: string;
  };
}

export const CAREERS_JOB_CONTENT: Record<Locale, CareerJobContent> = {
  en: {
    backLink: "Back to career opportunities",
    badgeOffer: "🔥 Independent / Freelance Role",
    badgeCommission: "10% to 17% Commission (Based on Profile)",
    badgeCompany: "DuctedExpert.com Global",
    heroTitle: "Independent B2B Sales Consultant",
    heroTitleHighlight: "SaaS & Digital PropTech / HVAC (M/F)",
    heroSubtitle: "Represent the premier international Google visibility and client acquisition platform dedicated to ducted air conditioning, heat pump, refrigeration, and climate engineering contractors worldwide.",
    stats: {
      commissionLabel: "Direct Commission",
      commissionValue: "10% to 17%",
      reviewLabel: "Evaluation",
      reviewValue: "After 1 Month",
      packagesLabel: "Package Tiers",
      packagesValue: "€750 & €1,200",
      workModeLabel: "Work Mode",
      workModeValue: "100% Remote",
    },
    applyBtn: "Apply for this Role",
    applyNotice: "Free application — Zero candidate fees",
    aboutTitle: "About DuctedExpert.com",
    aboutSubtitle: "Global HVAC Network & SaaS Directory",
    aboutP1: "DuctedExpert.com is the leading international platform specialized in the digital visibility and high-intent customer acquisition for climate engineering and ducted HVAC professionals.",
    aboutP2: "Operating across Europe, the Americas, and MENA, we provide a zero-commission, direct-access directory that connects vetted HVAC contractors, heat pump installers, and engineering offices with qualified residential and commercial project owners.",
    missionBadge: "Our Mission:",
    missionText: "Deliver undeniable Google search proof and generate exclusive, high-ticket business inquiries for verified HVAC professionals in their intervention territory.",
    videoTitle: "DuctedExpert.com Presentation Video",
    videoSubtitle: "Discover the platform value proposition and concept in video",
    roleTitle: "The Role & Key Missions",
    roleSubtitle: "Ambassador of DuctedExpert.com to HVAC Business Owners",
    roleIntro: "As an Independent B2B Sales Consultant, you are the trusted partner to company owners and HVAC executives. You manage short-cycle outbound sales targeting pre-qualified businesses:",
    roleMissions: [
      "Outbound phone & video prospecting to HVAC directors, heat pump installers, and engineering offices.",
      "Live screen-share demonstrations showing Google 1st-page positioning, verified badges, and lead acquisition tools.",
      "Closing high-ticket subscriptions (€750 and €1,200 excl. VAT) with immediate card/SEPA payment processing.",
      "Autonomous territory management with dedicated CRM tracking and performance optimization."
    ],
    targetTitle: "Pre-Qualified Target Audience",
    targetItems: [
      "HVAC & Ducted Air Conditioning Contractors (Reversible, VRV, Rooftop)",
      "Air-to-Water & Air-to-Air Heat Pump Specialists",
      "Refrigeration & Commercial Cooling Engineers",
      "Thermal & Environmental Engineering Offices (TGA / MEP)"
    ],
    profileTitle: "Candidate Profile & Skills",
    profileSubtitle: "Results-driven B2B commercial talent",
    profileItems: [
      "Proven outbound B2B sales experience (phone sales, closing, SaaS, or technical trade services).",
      "High autonomy, disciplined organization, and strong self-motivation in 100% remote work.",
      "Excellent communication skills, persuasive closing ability, and professional business demeanor.",
      "Own computer, high-speed internet, and quiet calling setup."
    ],
    toolsTitle: "Turnkey Sales Arsenal Provided",
    toolsSubtitle: "Everything you need to close deals from day one",
    toolsItems: [
      "Extensive B2B database with thousands of verified HVAC and engineering company records.",
      "Integrated modern CRM with click-to-call, pipeline stages, and automatic invoice generation.",
      "Battle-tested phone scripts, objection-handling guides, and email templates.",
      "Live demo environment with real ranking data on Google to convince prospects instantly."
    ],
    compTitle: "Progressive Commission Tiers",
    compSubtitle: "Uncapped earnings paid immediately upon customer checkout",
    compTiers: [
      {
        tier: "Junior Consultant",
        rate: "10%",
        desc: "Onboarding tier for new partners to master the pitch and workflow.",
        gain: "€75 to €120 / sale"
      },
      {
        tier: "Senior Closer",
        rate: "13%",
        desc: "Consistent performers closing regular accounts each week.",
        gain: "€97.50 to €156 / sale"
      },
      {
        tier: "Elite Partner",
        rate: "17%",
        desc: "Top performers with proven sales volume and independent mastery.",
        gain: "€127.50 to €204 / sale"
      }
    ],
    contactTitle: "Ready to Discuss Directly?",
    contactSubtitle: "Motivated and available immediately? Reach out directly to our leadership team:",
    phoneLabel: "Direct Mobile:",
    emailLabel: "Recruitment Email:",
    closing: "We look forward to reviewing your application and scheduling our first discovery call.",
    calculator: {
      title: "Earnings Simulator",
      subtitle: "Junior (10%), Senior (13%) & Elite (17%) Tiers",
      tierLabel: "1. Select your Commission Tier",
      reviewNotice: "Monthly review & fast elevation",
      tierJunior: "Junior",
      tierSenior: "Senior",
      tierElite: "Elite",
      step2Label: "2. Number of Sales per Day",
      step3Label: "3. Formula / Basket Size",
      plan750: "Standard Plan (€750)",
      plan1200: "Premium Plan (€1,200)",
      dailyCommission: "Daily Commission",
      dailyVolume: "Daily Turnover",
      monthlyCommission: "Estimated Monthly Earnings",
      monthlyVolume: "Monthly Sales Volume",
      monthlyNotice: "* Based on 20 active selling days per month",
      applyCta: "Apply with this Projection",
    }
  },
  de: {
    backLink: "Zurück zu den Karrieremöglichkeiten",
    badgeOffer: "🔥 Selbstständige / Freelance Position",
    badgeCommission: "10% bis 17% Provision (Je nach Profil)",
    badgeCompany: "DuctedExpert.com Global",
    heroTitle: "Selbstständiger B2B-Vertriebsberater",
    heroTitleHighlight: "SaaS & Digital PropTech / TGA (m/w/d)",
    heroSubtitle: "Repräsentieren Sie die führende internationale Google-Sichtbarkeits- und Kundengewinnungsplattform für Kanalklimaanlagen, Wärmepumpen und Klimatechnik-Fachbetriebe weltweit.",
    stats: {
      commissionLabel: "Direktprovision",
      commissionValue: "10% bis 17%",
      reviewLabel: "Neubewertung",
      reviewValue: "Nach 1 Monat",
      packagesLabel: "Paketstufen",
      packagesValue: "750€ & 1.200€",
      workModeLabel: "Arbeitsmodell",
      workModeValue: "100% Homeoffice",
    },
    applyBtn: "Jetzt bewerben",
    applyNotice: "Kostenlose Bewerbung — Keine Gebühren",
    aboutTitle: "Über DuctedExpert.com",
    aboutSubtitle: "Globales HLK-Netzwerk & SaaS-Verzeichnis",
    aboutP1: "DuctedExpert.com ist die führende internationale Plattform für digitale Sichtbarkeit und qualifizierte Neukundengewinnung im Bereich Klimatechnik, Wärmepumpen und Kanalklimaanlagen.",
    aboutP2: "Aktiv in ganz Europa, Nordamerika und MENA: Wir bieten ein provisionsfreies Direktverzeichnis, das geprüfte Fachbetriebe und Ingenieurbüros mit gewerblichen und privaten Auftraggebern verbindet.",
    missionBadge: "Unsere Mission:",
    missionText: "Den unwiderlegbaren Nachweis von Google-Spitzenplatzierungen erbringen und qualifizierte Geschäftschancen für geprüfte Fachbetriebe in ihrer Region generieren.",
    videoTitle: "DuctedExpert.com Präsentationsvideo",
    videoSubtitle: "Entdecken Sie im Video das Wertversprechen und das Konzept der Plattform",
    roleTitle: "Aufgaben & Schwerpunkte",
    roleSubtitle: "Botschafter von DuctedExpert.com bei HLK-Geschäftsführern",
    roleIntro: "Als selbstständiger B2B-Vertriebsberater sind Sie der direkte Ansprechpartner für Inhaber von Klimatechnik- und Kältefachbetrieben in einem schnellen Vertriebszyklus:",
    roleMissions: [
      "Telefonische Direktansprache und Videoberatung von Fachbetriebsinhabern und Ingenieurbüros.",
      "Live-Bildschirmpräsentationen mit Demonstration der Google-Platzierungen und Prüfsiegel.",
      "Abschluss hochpreisiger Abonnements (750€ und 1.200€ zzgl. MwSt.) mit sofortiger Zahlungsabwicklung.",
      "Eigenverantwortliches Gebietsmanagement mit CRM-Unterstützung."
    ],
    targetTitle: "Vorqualifizierte Zielgruppe",
    targetItems: [
      "Kälte- und Klimatechnik-Fachbetriebe (VRV, Kanalklimageräte, Rooftops)",
      "Wärmepumpen- und Heizungsbau-Spezialisten",
      "Gewerbliche Kältetechnik-Unternehmen",
      "TGA-Ingenieurbüros und Energieberater"
    ],
    profileTitle: "Ihr Profil",
    profileSubtitle: "Abschlussstarke Vertriebspersönlichkeit",
    profileItems: [
      "Nachweisbare B2B-Vertriebserfahrung (Telesales, Kaltakquise, SaaS oder technisches Handwerk).",
      "Hohe Selbstdisziplin und Zielstrebigkeit im 100% Homeoffice.",
      "Exzellente Kommunikations- und Verhandlungsfähigkeiten auf Deutsch.",
      "Eigener Arbeitsplatz mit PC, Headset und stabiler Internetverbindung."
    ],
    toolsTitle: "Bereitgestellte Arbeitsmittel",
    toolsSubtitle: "Alles für Ihren sofortigen Vertriebserfolg",
    toolsItems: [
      "Umfassende qualifizierte Unternehmensdatenbanken im Bereich HLK und TGA.",
      "Integriertes modernes CRM mit Telefoniefunktion und automatischem Rechnungsversand.",
      "Erprobte Telefonleitfäden, Einwandbehandlungen und E-Mail-Vorlagen.",
      "Live-Demozugang zur Plattform mit echten Ranking-Daten auf Google."
    ],
    compTitle: "Progressives Provisionsmodell",
    compSubtitle: "Unbegrenzte Verdienstchancen, Auszahlung direkt nach Zahlungseingang",
    compTiers: [
      {
        tier: "Junior Consultant",
        rate: "10%",
        desc: "Einstiegsstufe zum Kennenlernen der Plattform und Vertriebsabläufe.",
        gain: "75€ bis 120€ / Abschluss"
      },
      {
        tier: "Senior Closer",
        rate: "13%",
        desc: "Erfahrene Vertriebler mit regelmäßigen wöchentlichen Abschlüssen.",
        gain: "97,50€ bis 156€ / Abschluss"
      },
      {
        tier: "Elite Partner",
        rate: "17%",
        desc: "Top-Performer mit herausragendem Umsatzvolumen und voller Autonomie.",
        gain: "127,50€ bis 204€ / Abschluss"
      }
    ],
    contactTitle: "Möchten Sie sich direkt austauschen?",
    contactSubtitle: "Motiviert und kurzfristig verfügbar? Kontaktieren Sie direkt unsere Vertriebsleitung:",
    phoneLabel: "Direktkontakt:",
    emailLabel: "Bewerbungs-E-Mail:",
    closing: "Wir freuen uns auf Ihre Bewerbung und ein erstes persönliches Kennenlernen.",
    calculator: {
      title: "Verdienstrechner",
      subtitle: "Stufen Junior (10%), Senior (13%) & Elite (17%)",
      tierLabel: "1. Wählen Sie Ihre Provisionsstufe",
      reviewNotice: "Monatliche Überprüfung zur Höherstufung",
      tierJunior: "Junior",
      tierSenior: "Senior",
      tierElite: "Elite",
      step2Label: "2. Abschlüsse pro Tag",
      step3Label: "3. Paket / Warenkorb",
      plan750: "Standard-Paket (750€)",
      plan1200: "Premium-Paket (1.200€)",
      dailyCommission: "Tagesprovision",
      dailyVolume: "Tagesumsatz",
      monthlyCommission: "Geschätztes Monatseinkommen",
      monthlyVolume: "Monatsumsatz",
      monthlyNotice: "* Basierend auf 20 aktiven Vertriebstagen pro Monat",
      applyCta: "Mit dieser Hochrechnung bewerben",
    }
  },
  es: {
    backLink: "Volver a las oportunidades de carrera",
    badgeOffer: "🔥 Oferta Independiente / Freelance",
    badgeCommission: "10% a 17% Comisión (Según Perfil)",
    badgeCompany: "DuctedExpert.com Global",
    heroTitle: "Consultor Comercial B2B Independiente",
    heroTitleHighlight: "SaaS & Digital PropTech / Climatización (H/M)",
    heroSubtitle: "Represente la plataforma internacional líder en visibilidad en Google y captación de clientes para especialistas en aire acondicionado por conductos, aerotermia y bombas de calor.",
    stats: {
      commissionLabel: "Comisión Directa",
      commissionValue: "10% a 17%",
      reviewLabel: "Evaluación",
      reviewValue: "Tras 1 Mes",
      packagesLabel: "Planes",
      packagesValue: "750€ y 1.200€",
      workModeLabel: "Modalidad",
      workModeValue: "100% Teletrabajo",
    },
    applyBtn: "Postular a esta oferta",
    applyNotice: "Candidatura gratuita — Sin gastos",
    aboutTitle: "Sobre DuctedExpert.com",
    aboutSubtitle: "Red Global de Climatización & Directorio SaaS",
    aboutP1: "DuctedExpert.com es la plataforma de referencia para la visibilidad en internet y la generación de clientes en el sector de climatización y aerotermia.",
    aboutP2: "Operando en Europa, América y MENA, ofrecemos un directorio directo sin comisiones que conecta instaladores certificados y estudios de ingeniería con clientes cualificados.",
    missionBadge: "Nuestra Misión:",
    missionText: "Aportar la prueba irrefutable de visibilidad en Google a los profesionales y generarles oportunidades comerciales de alto valor en su zona.",
    videoTitle: "Vídeo de Presentación DuctedExpert.com",
    videoSubtitle: "Descubra en vídeo la propuesta de valor y el concepto de la plataforma",
    roleTitle: "Puesto y Misiones Clave",
    roleSubtitle: "Embajador de DuctedExpert.com ante directores de empresas HVAC",
    roleIntro: "Como Consultor Comercial B2B Independiente, contactará directamente con gerentes de empresas instaladoras en un ciclo de venta rápido:",
    roleMissions: [
      "Prospección telefónica y por videollamada a empresas de climatización y estudios de ingeniería.",
      "Demostraciones en vivo de posicionamiento en Google, sellos de verificación y captación de clientes.",
      "Cierre de suscripciones anuales (750€ y 1.200€ sin IVA) con pago inmediato con tarjeta o domiciliación.",
      "Gestión comercial autónoma con soporte CRM y seguimiento de objetivos."
    ],
    targetTitle: "Público Objetivo Cualificado",
    targetItems: [
      "Instaladores de Climatización por Conductos y VRF/VRV",
      "Especialistas en Aerotermia y Bombas de Calor",
      "Empresas de Frío Industrial y Comercial",
      "Estudios de Ingeniería Térmica y Consultoría Energética"
    ],
    profileTitle: "Perfil Buscado",
    profileSubtitle: "Profesional comercial con mentalidad de cierre",
    profileItems: [
      "Experiencia comercial B2B demostrable (venta telefónica, prospección activa, SaaS o sector técnico).",
      "Alta autonomía, disciplina y automotivación en trabajo 100% en remoto.",
      "Excelente capacidad de comunicación y negociación en español.",
      "Equipo propio con ordenador, auriculares e internet de alta velocidad."
    ],
    toolsTitle: "Herramientas de Venta Incluidas",
    toolsSubtitle: "Todo listo para cerrar clientes desde el primer día",
    toolsItems: [
      "Base de datos cualificada con miles de empresas del sector de climatización.",
      "CRM moderno con marcador integrado, seguimiento de embudo y facturación.",
      "Argumentarios probados, gestión de objeciones y plantillas de correo.",
      "Acceso de demostración en vivo con datos reales de posicionamiento en Google."
    ],
    compTitle: "Comisiones Progresivas",
    compSubtitle: "Ingresos sin límite, comisiones cobradas tras el pago del cliente",
    compTiers: [
      {
        tier: "Consultor Junior",
        rate: "10%",
        desc: "Nivel de inicio para dominar el producto y los argumentos de venta.",
        gain: "75€ a 120€ / venta"
      },
      {
        tier: "Senior Closer",
        rate: "13%",
        desc: "Comerciales con ventas regulares y dominio del ciclo comercial.",
        gain: "97,50€ a 156€ / venta"
      },
      {
        tier: "Socio Élite",
        rate: "17%",
        desc: "Máximo rendimiento, alta autonomía y gran volumen de negocio.",
        gain: "127,50€ a 204€ / venta"
      }
    ],
    contactTitle: "¿Desea hablar directamente con nosotros?",
    contactSubtitle: "¿Está motivado y disponible de inmediato? Llame directamente a nuestra dirección de selección:",
    phoneLabel: "Teléfono Directo:",
    emailLabel: "Email de Selección:",
    closing: "Estaremos encantados de analizar su candidatura y fijar una primera entrevista.",
    calculator: {
      title: "Simulador de Ganancias",
      subtitle: "Niveles Junior (10%), Senior (13%) y Élite (17%)",
      tierLabel: "1. Elija su nivel de comisión",
      reviewNotice: "Revisión mensual para subir de nivel",
      tierJunior: "Junior",
      tierSenior: "Senior",
      tierElite: "Élite",
      step2Label: "2. Ventas cerradas al día",
      step3Label: "3. Plan / Valor del paquete",
      plan750: "Plan Estándar (750€)",
      plan1200: "Plan Prémium (1.200€)",
      dailyCommission: "Comisión Diaria",
      dailyVolume: "Facturación Diaria",
      monthlyCommission: "Ganancia Mensual Estimada",
      monthlyVolume: "Volumen Mensual",
      monthlyNotice: "* Basado en 20 días laborables al mes",
      applyCta: "Postular con esta estimación",
    }
  },
  it: {
    backLink: "Torna alle opportunità di carriera",
    badgeOffer: "🔥 Opportunità Indipendente / Freelance",
    badgeCommission: "10% al 17% Provvigione (In base al Profilo)",
    badgeCompany: "DuctedExpert.com Global",
    heroTitle: "Consulente Commerciale B2B Indipendente",
    heroTitleHighlight: "SaaS & Digitale Climatizzazione / PAC (M/F)",
    heroSubtitle: "Proponi la piattaforma internazionale leader nella visibilità su Google e acquisizione clienti per specialisti in climatizzazione canalizzata, pompe di calore e impianti termotecnici.",
    stats: {
      commissionLabel: "Provvigione Diretta",
      commissionValue: "10% al 17%",
      reviewLabel: "Rivalutazione",
      reviewValue: "Dopo 1 Mese",
      packagesLabel: "Formule",
      packagesValue: "750€ & 1.200€",
      workModeLabel: "Modalità",
      workModeValue: "100% Smart working",
    },
    applyBtn: "Candidati per questa posizione",
    applyNotice: "Candidatura gratuita — Nessun costo",
    aboutTitle: "Informazioni su DuctedExpert.com",
    aboutSubtitle: "Rete Internazionale HVAC & Piattaforma SaaS",
    aboutP1: "DuctedExpert.com è la piattaforma di riferimento per la visibilità web e l'acquisizione di contratti qualificati nel settore del condizionamento canalizzato e pompe di calore.",
    aboutP2: "Attivi in Europa e nel mondo, colleghiamo direttamente installatori certificati e studi tecnici con committenti privati e aziendali senza intermediari né commissioni sui preventivi.",
    missionBadge: "La Nostra Missione:",
    missionText: "Fornire ai professionisti la prova tangibile di presenza in prima pagina su Google e generare opportunità commerciali sul loro territorio d'intervento.",
    videoTitle: "Video di Presentazione DuctedExpert.com",
    videoSubtitle: "Scoprite in video la proposta di valore e il concetto della piattaforma",
    roleTitle: "Il Ruolo & Le Missioni Principali",
    roleSubtitle: "Ambasciatore di DuctedExpert.com presso i titolari di aziende HVAC",
    roleIntro: "Come Consulente Commerciale B2B Indipendente, sei l'interlocutore di riferimento per titolari di aziende di termoidraulica e condizionamento:",
    roleMissions: [
      "Prospezione telefonica e videocall verso titolari di aziende termoidrauliche e installatori qualificati.",
      "Dimostrazioni online a schermo condiviso sulla visibilità Google e sui vantaggi dell'adesione.",
      "Conclusione di abbonamenti (750€ e 1.200€ IVA esclusa) con incasso rapido online.",
      "Gestione autonoma del portafoglio clienti con strumenti CRM forniti."
    ],
    targetTitle: "Target di Professionisti Qualificati",
    targetItems: [
      "Installatori di Climatizzazione Canalizzata e Sistemi VRF/VRV",
      "Specialisti in Pompe di Calore e Riscaldamento Ibrido",
      "Aziende di Refrigerazione Commerciale e Industriale",
      "Studi di Ingegneria Termotecnica e Certificatori Energetici"
    ],
    profileTitle: "Profilo Ricercato",
    profileSubtitle: "Talento commerciale orientato ai risultati",
    profileItems: [
      "Esperienza commerciale B2B documentata (vendita telefonica, closing, SaaS o servizi tecnici).",
      "Grande autonomia, disciplina e motivazione nel lavoro 100% da remoto.",
      "Eccellenti doti comunicative e determinazione nella chiusura commerciale in italiano.",
      "Dotazione propria: computer, cuffie e connessione internet veloce."
    ],
    toolsTitle: "Strumenti di Lavoro Forniti",
    toolsSubtitle: "Tutto l'occorrente per iniziare a chiudere contratti",
    toolsItems: [
      "Database qualificato con contatti di aziende del settore climatizzazione e riscaldamento.",
      "CRM dedicato con chiamate integrate, pipeline vendite e gestione fatturazione.",
      "Script di vendita testati, risposte alle obiezioni e modelli email pronti.",
      "Piattaforma demo con dati reali di posizionamento Google da mostrare al cliente."
    ],
    compTitle: "Livelli di Provvigione Progressivi",
    compSubtitle: "Guadagni senza limiti, provvigioni accreditate al saldo del cliente",
    compTiers: [
      {
        tier: "Consulente Junior",
        rate: "10%",
        desc: "Livello di ingresso per acquisire familiarità con la proposta commerciale.",
        gain: "da 75€ a 120€ / vendita"
      },
      {
        tier: "Senior Closer",
        rate: "13%",
        desc: "Commercianti con risultati regolari e gestione autonoma del ciclo di vendita.",
        gain: "da 97,50€ a 156€ / vendita"
      },
      {
        tier: "Partner Elite",
        rate: "17%",
        desc: "Top performer con volumi di vendita elevati e completa indipendenza.",
        gain: "da 127,50€ a 204€ / vendita"
      }
    ],
    contactTitle: "Desideri parlare direttamente con noi?",
    contactSubtitle: "Sei motivato e disponibile da subito? Contatta direttamente la nostra direzione selezioni:",
    phoneLabel: "Telefono Diretto:",
    emailLabel: "Email Selezioni:",
    closing: "Saremo lieti di esaminare la tua candidatura e fissare un primo colloquio conoscitivo.",
    calculator: {
      title: "Simulatore di Guadagno",
      subtitle: "Livelli Junior (10%), Senior (13%) & Elite (17%)",
      tierLabel: "1. Scegli il tuo livello di provvigione",
      reviewNotice: "Verifica mensile per incremento provvigionale",
      tierJunior: "Junior",
      tierSenior: "Senior",
      tierElite: "Elite",
      step2Label: "2. Vendite concluse al giorno",
      step3Label: "3. Formula / Valore abbonamento",
      plan750: "Piano Standard (750€)",
      plan1200: "Piano Premium (1.200€)",
      dailyCommission: "Provvigione Giornaliera",
      dailyVolume: "Fatturato Giornaliero",
      monthlyCommission: "Guadagno Mensile Stimato",
      monthlyVolume: "Fatturato Mensile",
      monthlyNotice: "* Calcolato su 20 giorni lavorativi al mese",
      applyCta: "Candidati con questa proiezione",
    }
  },
  fi: {
    backLink: "Takaisin uramahdollisuuksiin",
    badgeOffer: "🔥 Freelance / Yrittäjäpohjainen rooli",
    badgeCommission: "10% - 17% provisio (kokemuksen mukaan)",
    badgeCompany: "DuctedExpert.com Global",
    heroTitle: "Itsenäinen B2B-myyntikonsultti",
    heroTitleHighlight: "SaaS & LVI-digiratkaisut (M/N)",
    heroSubtitle: "Edusta kansainvälistä Google-näkyvyysalustaa, joka yhdistää ilmalämpöpumppu-, kanavailmastointi- ja LVI-ammattilaiset laadukkaisiin asiakasprojekteihin.",
    stats: {
      commissionLabel: "Suora provisio",
      commissionValue: "10% - 17%",
      reviewLabel: "Tarkistus",
      reviewValue: "1 kk jälkeen",
      packagesLabel: "Pakettitasot",
      packagesValue: "750€ & 1 200€",
      workModeLabel: "Työmuoto",
      workModeValue: "100% Etätyö",
    },
    applyBtn: "Hae paikkaa nyt",
    applyNotice: "Maksuton hakemus — Ei kuluja hakijalle",
    aboutTitle: "Tietoa DuctedExpert.comista",
    aboutSubtitle: "Kansainvälinen LVI-verkosto & SaaS-hakemisto",
    aboutP1: "DuctedExpert.com on johtava kansainvälinen palvelu, joka tuo mitattavaa Google-näkyvyyttä ja uusia asiakastoimeksiantoja LVI-alan ammattilaisille.",
    aboutP2: "Toimimme Euroopassa ja maailmanlaajuisesti tarjoten suoran, provisiovapaan yhteyden urakoitsijoiden ja asiakkaiden välille.",
    missionBadge: "Missiomme:",
    missionText: "Tarjota kiistaton Google-näkyvyys ja laadukkaita suoria tarjouspyyntöjä alueensa parhaille LVI- ja ilmalämpöpumppuasiantuntijoille.",
    videoTitle: "DuctedExpert.com Esittelyvideo",
    videoSubtitle: "Katso videolta alustan arvolupaus ja konsepti",
    roleTitle: "Tehtävänkuva ja vastuut",
    roleSubtitle: "DuctedExpert.comin edustaja LVI-alan yritysjohdolle",
    roleIntro: "Itsenäisenä B2B-myyntikonsulttina olet suorassa yhteydessä LVI- ja kylmäalan yritysten päättäjiin:",
    roleMissions: [
      "Aktiivinen puhelin- ja videoneuvotteluhankinta LVI-urakoitsijoille ja insinööritoimistoille.",
      "Verkkodemojen esittäminen Google-näkyvyydestä ja laatusertifioinneista.",
      "Vuositilausten (750€ ja 1 200€ alv 0%) klousaus verkkomaksulla.",
      "Itsenäinen asiakkuuksien hallinta modernin CRM-järjestelmän avulla."
    ],
    targetTitle: "Kohderyhmä",
    targetItems: [
      "Kanavailmastoinnin ja VRF-järjestelmien asennusliikkeet",
      "Ilma-vesi- ja maalämpöpumppujen erikoisliikkeet",
      "Kaupallisen ja teollisen kylmätekniikan urakoitsijat",
      "LVI-suunnittelutoimistot ja energiakonsultit"
    ],
    profileTitle: "Odotuksemme hakijalta",
    profileSubtitle: "Tulosorientoitunut myyntiosaaja",
    profileItems: [
      "Näyttöä tuloksellisesta B2B-myynnistä tai puhelinmyynnistä.",
      "Korkea itsekuri ja itsenäinen työote 100% etätyössä.",
      "Vakuuttavat neuvottelu- ja viestintätaidot suomeksi.",
      "Oma tietokone, kuulokkeet ja luotettava internetyhteys."
    ],
    toolsTitle: "Käyttöösi annettavat työkalut",
    toolsSubtitle: "Kaikki tarvittava kaupantekoon heti ensimmäisestä päivästä alkaen",
    toolsItems: [
      "Kattava ja laadukas yritystietokanta toimialan yrityksistä.",
      "Nykyaikainen CRM puhelinintegraatiolla ja automaattilaskutuksella.",
      "Testatut myyntispiikit, vastaväiteoppaat ja sähköpostipohjat.",
      "Reaaliaikaiset demonäkymät Googlen kärkisijoituksista."
    ],
    compTitle: "Palkkiomalli ja kehitys",
    compSubtitle: "Rajoittamaton ansaintamahdollisuus, provisiot heti tilityksen yhteydessä",
    compTiers: [
      {
        tier: "Junior-konsultti",
        rate: "10%",
        desc: "Aloitustaso tuotteeseen ja myyntiprosessiin perehtymiseen.",
        gain: "75€ - 120€ / kauppa"
      },
      {
        tier: "Senior Closer",
        rate: "13%",
        desc: "Kokeneet myyjät, jotka tekevät säännöllisiä viikkokauppoja.",
        gain: "97,50€ - 156€ / kauppa"
      },
      {
        tier: "Elite Partner",
        rate: "17%",
        desc: "Huippumyyjät, joilla on korkea volyymi ja täysi autonomia.",
        gain: "127,50€ - 204€ / kauppa"
      }
    ],
    contactTitle: "Haluatko keskustella suoraan?",
    contactSubtitle: "Oletko motivoitunut ja valmis aloittamaan heti? Ota yhteyttä suoraan rekrytointitiimiimme:",
    phoneLabel: "Suora numero:",
    emailLabel: "Sähköposti:",
    closing: "Odotamme innolla hakemustasi ja ensimmäistä keskusteluamme.",
    calculator: {
      title: "Palkkiolaskuri",
      subtitle: "Tasot Junior (10%), Senior (13%) & Elite (17%)",
      tierLabel: "1. Valitse provisiotasosi",
      reviewNotice: "Kuukausittainen tasonkorotusmahdollisuus",
      tierJunior: "Junior",
      tierSenior: "Senior",
      tierElite: "Elite",
      step2Label: "2. Kauppoja päivässä",
      step3Label: "3. Tilauspaketti",
      plan750: "Peruspaketti (750€)",
      plan1200: "Premium-paketti (1 200€)",
      dailyCommission: "Päiväprovisio",
      dailyVolume: "Päivävaihto",
      monthlyCommission: "Arvioitu kuukausiansio",
      monthlyVolume: "Kuukausivaihto",
      monthlyNotice: "* Laskettu 20 työpäivän mukaan kuukaudessa",
      applyCta: "Hae tällä ansioarviolla",
    }
  },
  ar: {
    backLink: "العودة إلى فرص العمل والوظائف",
    badgeOffer: "🔥 وظيفة تجارية حرة / مستقل",
    badgeCommission: "عمولة من 10% إلى 17% (حسب الملف والخبرة)",
    badgeCompany: "DuctedExpert.com & Gainable.ma",
    heroTitle: "مستشار تجاري مستقل B2B",
    heroTitleHighlight: "SaaS والحلول الرقمية لقطاع التكييف (للجنسين)",
    heroSubtitle: "مثل المنصة الدولية الرائدة في تصدر نتائج بحث Google وجلب العملاء لخبراء التكييف المركزي والمخفي والمضخات الحرارية حول العالم.",
    stats: {
      commissionLabel: "العمولة المباشرة",
      commissionValue: "10% إلى 17%",
      reviewLabel: "الترقية والتقييم",
      reviewValue: "بعد شهر واحد",
      packagesLabel: "باقات الاشتراك",
      packagesValue: "750€ و 1,200€",
      workModeLabel: "طبيعة العمل",
      workModeValue: "عن بُعد 100%",
    },
    applyBtn: "التقديم لهذه الفرصة",
    applyNotice: "تقديم مجاني تماماً — بدون أي رسوم",
    aboutTitle: "عن منصة DuctedExpert.com",
    aboutSubtitle: "شبكة التكييف الدولية ودليل SaaS المتخصص",
    aboutP1: "منصة DuctedExpert.com هي المنصة الدولية الأولى المتخصصة في الظهور الرقمي وجلب الصفقات لمهنيي التكييف المركزي والمخفي والمضخات الحرارية.",
    aboutP2: "نعمل عبر أوروبا والمغرب ومنطقة الشرق الأوسط وشمال إفريقيا، ونوفر دليلاً مباشراً بدون عمولة وسيطة يربط المقاولين المعتمدين بأصحاب الفلل والمشاريع التجارية.",
    missionBadge: "مهمتنا:",
    missionText: "تقديم الإثبات القاطع لتصدر نتائج Google وجلب فرص أعمال حصرية لخبراء التكييف في مناطق اختصاصهم.",
    videoTitle: "فيديو تقديم منصة DuctedExpert & Gainable.ma",
    videoSubtitle: "اكتشف في الفيديو نموذج المنصة والقيمة المضافة للخبراء المعتمدين",
    roleTitle: "المهام والمسؤوليات الرئيسية",
    roleSubtitle: "سفير المنصة لدى مديري شركات ومقاولي التكييف والتبريد",
    roleIntro: "بصفتك مستشاراً تجارياً مستقلاً، تكون المحاور المباشر لأصحاب شركات التكييف ومكاتب الدراسات:",
    roleMissions: [
      "التنقيب الهاتفي وعبر الفيديو مع مديري مقاولات التكييف والمضخات الحرارية.",
      "تقديم عروض حية لمشاركة الشاشة تثبت تصدر نتائج Google وميزات الشارة المعتمدة.",
      "إتمام الاشتراكات (باقات 750 يورو و 1,200 يورو) مع التحصيل الفوري عبر الإنترنت.",
      "إدارة ذاتية لقاعدة العملاء بمساعدة نظام CRM المتاح."
    ],
    targetTitle: "الجمهور المستهدف من المهنيين",
    targetItems: [
      "مقاولات التكييف المركزي والمخفي وأنظمة VRV/VRF",
      "متخصصو المضخات الحرارية والتهوية الميكانيكية",
      "شركات التبريد التجاري والصناعي",
      "مكاتب الدراسات الحرارية واستشارات الطاقة"
    ],
    profileTitle: "الملف الشخصي المطلوب",
    profileSubtitle: "كفاءة تجارية موجهة نحو تحقيق النتائج",
    profileItems: [
      "خبرة تجارية مثبتة في المبيعات B2B أو التنقيب عبر الهاتف وإغلاق الصفقات.",
      "انضباط واستقلالية عالية وقدرة على إدارة الوقت أثناء العمل عن بُعد 100%.",
      "مهارات ممتازة في الإقناع واللغات (العربية، الفرنسية أو الإنجليزية).",
      "جهاز حاسوب شخصي، سماعات احترافية، واتصال إنترنت سريع ومستقر."
    ],
    toolsTitle: "أدوات العمل المتكاملة المتوفرة لك",
    toolsSubtitle: "كل ما تحتاجه لإغلاق الصفقات من اليوم الأول",
    toolsItems: [
      "قاعدة بيانات مؤهلة تحتوي على آلاف الشركات المتخصصة في التكييف.",
      "نظام CRM حديث مع إمكانية الاتصال المباشر وتوليد الفواتير آلياً.",
      "سيناريوهات اتصال مجربة ونماذج ردود جاهزة على الاعتراضات.",
      "بيئة عرض حية ومباشرة بنتائج حقيقية على Google لإقناع العميل فوراً."
    ],
    compTitle: "مستويات العمولة التصاعدية",
    compSubtitle: "أرباح غير محدودة تُدفع فور تحصيل اشتراك العميل",
    compTiers: [
      {
        tier: "مستشار مبتدئ",
        rate: "10%",
        desc: "مستوى البداية لاستيعاب نموذج العمل واحتراف العرض التجاري.",
        gain: "من 75€ إلى 120€ / صفقة"
      },
      {
        tier: "مستشار مؤكد",
        rate: "13%",
        desc: "للمحترفين ذوي النتائج الثابتة والصفقات الأسبوعية المنتظمة.",
        gain: "من 97.50€ إلى 156€ / صفقة"
      },
      {
        tier: "شريك نخبة",
        rate: "17%",
        desc: "لأصحاب أعلى المبيعات المستقلين ذوي الأداء الاستثنائي.",
        gain: "من 127.50€ إلى 204€ / صفقة"
      }
    ],
    contactTitle: "هل ترغب في التواصل المباشر؟",
    contactSubtitle: "هل لديك الحافز ومستعد للبدء فوراً؟ تواصل مباشرة مع فريق التوظيف والإدارة التجارية:",
    phoneLabel: "الهاتف المباشر:",
    emailLabel: "بريد التوظيف:",
    closing: "يسعدنا جداً استلام ترشيحك وتحديد أول موعد تعارف عبر الهاتف.",
    calculator: {
      title: "حاسبة الأرباح التقديرية",
      subtitle: "المستويات: مبتدئ (10%)، مؤكد (13%) ونخبة (17%)",
      tierLabel: "1. اختر مستوى العمولة الخاص بك",
      reviewNotice: "مراجعة شهرية للترقية ورفع النسبة",
      tierJunior: "مبتدئ",
      tierSenior: "مؤكد",
      tierElite: "نخبة",
      step2Label: "2. عدد الصفقات في اليوم",
      step3Label: "3. باقة الاشتراك",
      plan750: "باقة قياسية (750€)",
      plan1200: "باقة ممتازة (1,200€)",
      dailyCommission: "العمولة اليومية",
      dailyVolume: "حجم المبيعات اليومي",
      monthlyCommission: "الدخل الشهري التقديري",
      monthlyVolume: "حجم المبيعات الشهري",
      monthlyNotice: "* محسوبة على أساس 20 يوم عمل نشط في الشهر",
      applyCta: "التقديم بهذا التقدير للأرباح",
    }
  }
};


export interface CareerListingContent {
  badge: string;
  heroTitle: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  becomeConsultantBtn: string;
  provenModel: string;
  expansionText: string;
  missionBadge: string;
  missionTitle: string;
  gapTitle: string;
  gapDesc: string;
  standardTitle: string;
  standardDesc: string;
  tiersTitle: string;
  tiersSubtitle: string;
  tableHeaders: {
    deals: string;
    volume: string;
    commission: string;
    monthly: string;
  };
  tableNote: string;
  rolesTitle: string;
  rolesSubtitle: string;
  consultantRole: {
    title: string;
    location: string;
    type: string;
    desc: string;
    perks: string[];
  };
  seoRole: {
    title: string;
    location: string;
    type: string;
    desc: string;
    perks: string[];
  };
  engineerRole: {
    title: string;
    location: string;
    type: string;
    desc: string;
    perks: string[];
  };
  roleDetailsBtn: string;
  applyNowBtn: string;
  contractorPointsTitle: string;
  contractorPoints: { title: string; desc: string }[];
  ctaTitle: string;
  salesCrmBtn: string;
  guaranteedResponse: string;
}

export const CAREERS_LISTING_CONTENT: Record<Locale, CareerListingContent> = {
  en: {
    badge: "Global Commercial Opportunity",
    heroTitle: "Sales & Tech Careers at",
    heroTitleHighlight: "DuctedExpert.com",
    heroSubtitle: "Join a rapidly expanding international platform connecting certified HVAC contractors with commercial and residential projects across Europe, MENA, and North America.",
    becomeConsultantBtn: "BECOME A CONSULTANT",
    provenModel: "Proven Business Model",
    expansionText: "International expansion across 15+ countries",
    missionBadge: "OUR MISSION",
    missionTitle: "Built on the field by climate engineering professionals.",
    gapTitle: "The Market Gap",
    gapDesc: "Property owners struggle with opaque estimates, unqualified installers, and directories that resell leads to five competitors simultaneously.",
    standardTitle: "The DuctedExpert Standard",
    standardDesc: "A zero-commission, direct-access platform that spotlights rigorously verified HVAC installers, engineering offices, and refrigeration contractors.",
    tiersTitle: "Progressive Commission Tiers",
    tiersSubtitle: "Your commission rate (10%, 13%, or 17%) is matched to your experience, with reviews and increases based on your sales track record.",
    tableHeaders: {
      deals: "Deals / Day",
      volume: "Daily Volume",
      commission: "Daily Commission",
      monthly: "Estimated Monthly Earnings"
    },
    tableNote: "* Based on 20 active selling days / month with standard €1,200 Pro plan.",
    rolesTitle: "Open Roles & Positions",
    rolesSubtitle: "We are looking for ambitious professionals to expand the global DuctedExpert footprint.",
    consultantRole: {
      title: "Independent B2B Sales Consultant — HVAC & PropTech SaaS (M/F)",
      location: "Remote (Global / International)",
      type: "Independent / Freelance",
      desc: "Targeted outbound prospecting and value demonstrations for HVAC contractors, engineering offices, and building inspection companies.",
      perks: ["10% to 17% commission rate", "High ticket packages (€750 & €1,200)", "Monthly evaluation & uncapped earnings"]
    },
    seoRole: {
      title: "International SEO / Data Strategist",
      location: "Remote / Hybrid",
      type: "Full-Time",
      desc: "Lead global search engine optimization across multiple languages, oversee thousands of indexed technical pages, and drive high-intent organic traffic.",
      perks: ["Multi-country dataset", "Cutting-edge AI workflows", "High autonomy"]
    },
    engineerRole: {
      title: "Senior Full-Stack UI/UX Engineer",
      location: "Remote / Hybrid",
      type: "Full-Time",
      desc: "Build clean, modern, spatial and responsive interfaces for our multi-tenant SaaS directory and internal commercial CRM tools.",
      perks: ["Modern Next.js stack", "Spatial UX innovation", "Fast-paced team"]
    },
    roleDetailsBtn: "Role Details",
    applyNowBtn: "Apply Now",
    contractorPointsTitle: "Why Contractors Join DuctedExpert",
    contractorPoints: [
      { title: "0% Commission", desc: "100% of customer job proceeds stay in the contractor's pocket." },
      { title: "AI SEO Engine", desc: "Automated ranking content generated for every served city." },
      { title: "Territory Exclusivity", desc: "Guaranteed high visibility in their local operational markets." },
      { title: "Direct Contact Leads", desc: "Zero lead reselling or bidding wars with non-verified pros." }
    ],
    ctaTitle: "Ready to join the DuctedExpert team?",
    salesCrmBtn: "SALES CRM ACCESS",
    guaranteedResponse: "Response guaranteed within 48h by our team."
  },
  de: {
    badge: "Globale Vertriebschance",
    heroTitle: "Vertriebs- & Tech-Karrieren bei",
    heroTitleHighlight: "DuctedExpert.com",
    heroSubtitle: "Werden Sie Teil einer wachstumsstarken internationalen Plattform, die zertifizierte Klimatechnik- und Wärmepumpenbetriebe mit gewerblichen und privaten Auftraggebern verbindet.",
    becomeConsultantBtn: "BERATER WERDEN",
    provenModel: "Bewährtes Geschäftsmodell",
    expansionText: "Internationale Expansion in über 15 Ländern",
    missionBadge: "UNSERE MISSION",
    missionTitle: "Von Klimatechnikern aus der Praxis entwickelt.",
    gapTitle: "Die Marktlücke",
    gapDesc: "Bauherren kämpfen mit intransparenten Kostenvoranschlägen und Portalen, die dieselbe Anfrage an fünf Firmen gleichzeitig weiterverkaufen.",
    standardTitle: "Der DuctedExpert-Standard",
    standardDesc: "Ein provisionsfreies Direktverzeichnis, das geprüfte Fachbetriebe für Kanalklimaanlagen, Wärmepumpen und TGA-Planer in den Fokus stellt.",
    tiersTitle: "Progressives Provisionsmodell",
    tiersSubtitle: "Ihre Provisionsstufe (10%, 13% oder 17%) richtet sich nach Ihrer Vorerfahrung und wird monatlich an Ihre Vertriebserfolge angepasst.",
    tableHeaders: {
      deals: "Abschlüsse / Tag",
      volume: "Tagesumsatz",
      commission: "Tagesprovision",
      monthly: "Geschätztes Monatseinkommen"
    },
    tableNote: "* Basierend auf 20 aktiven Vertriebstagen pro Monat mit 1.200 € Pro-Tarif.",
    rolesTitle: "Offene Positionen & Stellen",
    rolesSubtitle: "Wir suchen ambitionierte Fachkräfte zum Ausbau unserer internationalen Marktpräsenz.",
    consultantRole: {
      title: "Selbstständiger B2B-Vertriebsberater — HLK & PropTech SaaS (m/w/d)",
      location: "100% Homeoffice (International)",
      type: "Freiberuflich / Selbstständig",
      desc: "Gezielte telefonische Direktansprache und Online-Präsentationen für Klimatechnik-Betriebe und TGA-Ingenieurbüros.",
      perks: ["10% bis 17% Provision", "Hochpreisige Abonnements (750€ & 1.200€)", "Monatliche Stufenanpassung & ungedeckelt"]
    },
    seoRole: {
      title: "Internationaler SEO- & Daten-Stratege",
      location: "Remote / Hybrid",
      type: "Vollzeit",
      desc: "Verantwortung für mehrsprachige Suchmaschinenoptimierung und tausende indexierte Seiten.",
      perks: ["Länderübergreifende Datensätze", "Moderne KI-Workflows", "Hohe Eigenverantwortung"]
    },
    engineerRole: {
      title: "Senior Full-Stack UI/UX Entwickler",
      location: "Remote / Hybrid",
      type: "Vollzeit",
      desc: "Entwicklung moderner, reaktionsschneller Oberflächen für unser SaaS-Verzeichnis und interne CRM-Werkzeuge.",
      perks: ["Moderner Next.js-Stack", "Innovative UX-Konzepte", "Dynamisches Team"]
    },
    roleDetailsBtn: "Details zur Stelle",
    applyNowBtn: "Jetzt bewerben",
    contractorPointsTitle: "Warum Fachbetriebe DuctedExpert wählen",
    contractorPoints: [
      { title: "0% Vermittlungsprovision", desc: "100% des Auftragswertes verbleiben beim ausführenden Fachbetrieb." },
      { title: "KI-gestützte SEO", desc: "Automatisierte Google-Spitzenplatzierungen für jedes Einsatzgebiet." },
      { title: "Gebietsexklusivität", desc: "Garantierte hohe Sichtbarkeit im lokalen Einzugsgebiet." },
      { title: "Direkte Kundenkontakte", desc: "Kein Weiterverkauf von Leads an Billiganbieter." }
    ],
    ctaTitle: "Bereit für den Einstieg bei DuctedExpert?",
    salesCrmBtn: "CRM-ZUGANG FÜR VERTRIEB",
    guaranteedResponse: "Antwort innerhalb von 48 Stunden garantiert."
  },
  es: {
    badge: "Oportunidad Comercial Global",
    heroTitle: "Carreras Comerciales & Tech en",
    heroTitleHighlight: "DuctedExpert.com",
    heroSubtitle: "Únase a una plataforma internacional en plena expansión que conecta instaladores certificados de climatización y aerotermia con proyectos residenciales y terciarios.",
    becomeConsultantBtn: "CONVERTIRSE EN CONSULTOR",
    provenModel: "Modelo de Negocio Probado",
    expansionText: "Expansión internacional en más de 15 países",
    missionBadge: "NUESTRA MISIÓN",
    missionTitle: "Creado desde la experiencia directa en ingeniería térmica.",
    gapTitle: "El Problema del Mercado",
    gapDesc: "Los clientes particulares y empresas sufren con presupuestos opacos y plataformas que revenden la misma solicitud a varios competidores.",
    standardTitle: "El Estándar DuctedExpert",
    standardDesc: "Una plataforma directa y sin comisiones que destaca instaladores rigurosamente verificados y estudios de ingeniería.",
    tiersTitle: "Comisiones Progresivas",
    tiersSubtitle: "Su porcentaje de comisión (10%, 13% o 17%) se adapta a su experiencia comercial con revisiones mensuales por resultados.",
    tableHeaders: {
      deals: "Ventas / Día",
      volume: "Facturación Diaria",
      commission: "Comisión Diaria",
      monthly: "Ganancia Mensual Estimada"
    },
    tableNote: "* Basado en 20 días hábiles al mes con el plan prémium de 1.200 €.",
    rolesTitle: "Puestos Abiertos",
    rolesSubtitle: "Buscamos talentos comerciales para acelerar nuestra implantación internacional.",
    consultantRole: {
      title: "Consultor Comercial B2B Independiente — SaaS Climatización (H/M)",
      location: "100% Teletrabajo (Internacional)",
      type: "Independiente / Freelance",
      desc: "Prospección directa y demostraciones online para directores de empresas de climatización y aerotermia.",
      perks: ["10% a 17% de comisión", "Planes de alto valor (750€ y 1.200€)", "Revisión mensual de nivel"]
    },
    seoRole: {
      title: "Estratega SEO & Datos Internacional",
      location: "Remoto / Híbrido",
      type: "Jornada Completa",
      desc: "Liderar el posicionamiento en múltiples idiomas con miles de páginas técnicas indexadas.",
      perks: ["Datos multiaís", "Workflows avanzados de IA", "Alta autonomía"]
    },
    engineerRole: {
      title: "Ingeniero Full-Stack UI/UX Senior",
      location: "Remoto / Híbrido",
      type: "Jornada Completa",
      desc: "Desarrollar interfaces modernas y fluidas para el directorio SaaS y CRM comercial.",
      perks: ["Stack moderno Next.js", "Diseño espacial innovador", "Equipo ágil"]
    },
    roleDetailsBtn: "Detalles del Puesto",
    applyNowBtn: "Postular Ahora",
    contractorPointsTitle: "Por qué los Profesionales eligen DuctedExpert",
    contractorPoints: [
      { title: "0% Comisión", desc: "El 100% del importe del trabajo se queda en manos del instalador." },
      { title: "Motor SEO con IA", desc: "Posicionamiento orgánico de primer nivel en cada ciudad atendida." },
      { title: "Exclusividad Zonal", desc: "Máxima visibilidad asegurada en su territorio de intervención." },
      { title: "Contactos Directos", desc: "Sin subastas ni reventa de clientes a competidores no cualificados." }
    ],
    ctaTitle: "¿Listo para formar parte del equipo DuctedExpert?",
    salesCrmBtn: "ACCESO CRM COMERCIAL",
    guaranteedResponse: "Respuesta garantizada en menos de 48h."
  },
  it: {
    badge: "Opportunità Commerciale Globale",
    heroTitle: "Opportunità di Carriera presso",
    heroTitleHighlight: "DuctedExpert.com",
    heroSubtitle: "Unisciti a una piattaforma internazionale in forte crescita che mette in contatto installatori qualificati di climatizzazione canalizzata e pompe di calore con clienti diretti.",
    becomeConsultantBtn: "DIVENTA CONSULENTE",
    provenModel: "Modello di Business Collaudato",
    expansionText: "Espansione internazionale in oltre 15 paesi",
    missionBadge: "LA NOSTRA MISSIONE",
    missionTitle: "Nata sul campo dall'esperienza di professionisti termotecnici.",
    gapTitle: "Il Divario del Mercato",
    gapDesc: "I committenti affrontano preventivi poco chiari e portali che rivendono la stessa richiesta a 5 aziende contemporaneamente.",
    standardTitle: "Lo Standard DuctedExpert",
    standardDesc: "Una piattaforma diretta a zero commissioni sui lavori che valorizza installatori e studi tecnici verificati.",
    tiersTitle: "Livelli di Provvigione Progressivi",
    tiersSubtitle: "La tua provvigione (10%, 13% o 17%) è commisurata all'esperienza e aumenta con i tuoi risultati mensili.",
    tableHeaders: {
      deals: "Vendite / Giorno",
      volume: "Fatturato Giornaliero",
      commission: "Provvigione Giornaliera",
      monthly: "Guadagno Mensile Stimato"
    },
    tableNote: "* Calcolato su 20 giorni lavorativi mensili con abbonamento Pro da 1.200 €.",
    rolesTitle: "Posizioni Aperte",
    rolesSubtitle: "Cerchiamo professionisti ambiziosi per espandere la presenza di DuctedExpert in Italia e nel mondo.",
    consultantRole: {
      title: "Consulente Commerciale B2B Indipendente — SaaS Climatizzazione (M/F)",
      location: "100% Smart Working (Italia / Estero)",
      type: "Indipendente / Freelance",
      desc: "Prospezione telefonica e dimostrazioni online verso titolari di aziende di condizionamento e termotecnica.",
      perks: ["10% al 17% di provvigione", "Abbonamenti ad alto valore (750€ e 1.200€)", "Rivalutazione mensile del livello"]
    },
    seoRole: {
      title: "Strategist SEO & Dati Internazionale",
      location: "Remoto / Ibrido",
      type: "Full-Time",
      desc: "Gestione dell'indicizzazione globale multilingue su migliaia di pagine tecniche.",
      perks: ["Database multinazionale", "Automazioni avanzate con IA", "Massima autonomia"]
    },
    engineerRole: {
      title: "Senior Full-Stack UI/UX Engineer",
      location: "Remoto / Ibrido",
      type: "Full-Time",
      desc: "Sviluppo di interfacce veloci e moderne per la directory SaaS e il CRM vendite.",
      perks: ["Stack moderno Next.js", "Design innovativo", "Team dinamico"]
    },
    roleDetailsBtn: "Dettagli Ruolo",
    applyNowBtn: "Candidati Ora",
    contractorPointsTitle: "Perché gli Installatori scelgono DuctedExpert",
    contractorPoints: [
      { title: "0% Commissioni", desc: "Il 100% del valore del preventivo rimane all'installatore." },
      { title: "Motore SEO Avanzato", desc: "Posizionamento automatico in prima pagina Google per ogni città." },
      { title: "Esclusività Territoriale", desc: "Visibilità garantita nella propria zona operativa." },
      { title: "Contatti Diretti", desc: "Nessuna asta al ribasso né rivendita multipla dei contatti." }
    ],
    ctaTitle: "Pronto a unirti al team DuctedExpert?",
    salesCrmBtn: "ACCESSO CRM VENDITE",
    guaranteedResponse: "Risposta assicurata entro 48 ore dal nostro team."
  },
  fi: {
    badge: "Kansainvälinen myyntimahdollisuus",
    heroTitle: "Myynnin & teknologian uramahdollisuudet",
    heroTitleHighlight: "DuctedExpert.com",
    heroSubtitle: "Liity kansainvälisesti laajenevaan verkostoon, joka yhdistää sertifioidut ilmalämpöpumppu- ja kanavailmastointiliikkeet asiakasprojekteihin.",
    becomeConsultantBtn: "RYHDY KONSULTIKSI",
    provenModel: "Todistettu liiketoimintamalli",
    expansionText: "Kansainvälinen toiminta yli 15 maassa",
    missionBadge: "MISSIOMME",
    missionTitle: "Alan ammattilaisten kehittämä palvelu suoraan kentältä.",
    gapTitle: "Markkinan haaste",
    gapDesc: "Asiakkaat kohtaavat epäselviä tarjouksia ja palveluita, jotka myyvät saman tarjouspyynnön monelle kilpailijalle.",
    standardTitle: "DuctedExpert-laatuvaatimus",
    standardDesc: "Provisiovapaa suorayhteysalusta, joka nostaa esiin tarkastetut LVI- ja ilmalämpöpumppuammattilaiset.",
    tiersTitle: "Progressiiviset provisiotasot",
    tiersSubtitle: "Provisioprosenttisi (10%, 13% tai 17%) perustuu kokemukseesi ja kehittyy kuukausittaisten myyntitulosten myötä.",
    tableHeaders: {
      deals: "Kauppoja / päivä",
      volume: "Päivävaihto",
      commission: "Päiväprovisio",
      monthly: "Arvioitu kuukausiansio"
    },
    tableNote: "* Laskettu 20 työpäivän mukaan kuukaudessa 1 200 € Pro-paketilla.",
    rolesTitle: "Avoimet työpaikat",
    rolesSubtitle: "Haemme motivoituneita asiantuntijoita vahvistamaan DuctedExpertin kansainvälistä kasvua.",
    consultantRole: {
      title: "Itsenäinen B2B-myyntikonsultti — LVI & PropTech SaaS (M/N)",
      location: "100% Etätyö (Kansainvälinen)",
      type: "Yrittäjä / Freelance",
      desc: "Uusasiakashankinta ja verkkodemot LVI-alan yrityksille ja suunnittelutoimistoille.",
      perks: ["10% - 17% provisio", "Korkean arvon paketit (750€ & 1 200€)", "Kuukausittainen tasonkorotus"]
    },
    seoRole: {
      title: "Kansainvälinen SEO- ja datastrategi",
      location: "Etä / Hybridi",
      type: "Kokoaikainen",
      desc: "Monikielisen hakukonenäkyvyyden johtaminen tuhansilla indeksoiduilla sivuilla.",
      perks: ["Kansainväliset data-aineistot", "Modernit AI-työnkulut", "Korkea autonomia"]
    },
    engineerRole: {
      title: "Senior Full-Stack UI/UX kehittäjä",
      location: "Etä / Hybridi",
      type: "Kokoaikainen",
      desc: "Nykyaikaisten käyttöliittymien kehittäminen SaaS-hakemistoon ja myynti-CRM:ään.",
      perks: ["Moderni Next.js", "Innovatiivinen UX", "Ketterä tiimi"]
    },
    roleDetailsBtn: "Tehtävän tiedot",
    applyNowBtn: "Hae nyt",
    contractorPointsTitle: "Miksi urakoitsijat valitsevat DuctedExpertin",
    contractorPoints: [
      { title: "0% Välityspalkkio", desc: "100% työn tuotoista jää suoraan urakoitsijalle." },
      { title: "Tekoälyohjattu SEO", desc: "Automaattinen huippunäkyvyys Googlessa jokaisessa toimipaikassa." },
      { title: "Alueellinen etu", desc: "Taattu näkyvyys omalla toiminta-alueella." },
      { title: "Suorat kontaktit", desc: "Ei tarjouspyyntöjen moninkertaista jälleenmyyntiä." }
    ],
    ctaTitle: "Oletko valmis liittymään DuctedExpert-tiimiin?",
    salesCrmBtn: "MYYNNIN CRM-KIRJAUTUMINEN",
    guaranteedResponse: "Vastaamme hakemukseen 48 tunnin sisällä."
  },
  ar: {
    badge: "فرصة تجارية دولية",
    heroTitle: "وظائف المبيعات والتكنولوجيا في",
    heroTitleHighlight: "DuctedExpert.com",
    heroSubtitle: "انضم إلى منصة دولية سريعة التوسع تربط مقاولي التكييف والمضخات الحرارية المعتمدين بمشاريع سكنية وتجارية كبرى.",
    becomeConsultantBtn: "كن مستشاراً تجارياً",
    provenModel: "نموذج عمل ناجح ومثبت",
    expansionText: "توسع دولي في أكثر من 15 دولة",
    missionBadge: "مهمتنا",
    missionTitle: "تم بناؤها على أرض الواقع بخبرة مهندسي التكييف والتبريد.",
    gapTitle: "الفجوة في السوق",
    gapDesc: "يعاني أصحاب المشاريع من عروض أسعار غير واضحة ودلائل وساطة تعيد بيع الطلب الواحد لعدة متنافسين.",
    standardTitle: "معيار DuctedExpert",
    standardDesc: "منصة مباشرة بدون أي عمولة تسلط الضوء على أفضل مقاولي التكييف ومكاتب الدراسات المعتمدين بدقة.",
    tiersTitle: "مستويات العمولة التصاعدية",
    tiersSubtitle: "تتناسب عمولتك (10% أو 13% أو 17%) مع خبرتك وتزداد دورياً بناءً على مبيعاتك المحققة.",
    tableHeaders: {
      deals: "الصفقات / اليوم",
      volume: "حجم المبيعات اليومي",
      commission: "العمولة اليومية",
      monthly: "الدخل الشهري التقديري"
    },
    tableNote: "* محسوبة على أساس 20 يوم عمل نشط في الشهر مع باقة برو القياسية بقيمة 1,200 يورو.",
    rolesTitle: "الوظائف والفرص الشاغرة",
    rolesSubtitle: "نبحث عن محترفين طموحين لتوسيع انتشار منصة DuctedExpert حول العالم.",
    consultantRole: {
      title: "مستشار مبيعات B2B مستقل — قطاع التكييف والحلول الرقمية (للجنسين)",
      location: "عن بُعد 100% (دولي)",
      type: "مستقل / عمل حر",
      desc: "التنقيب الهاتفي الموجه وتقديم عروض القيمة لشركات التكييف ومكاتب الدراسات الهندسية.",
      perks: ["عمولة من 10% إلى 17%", "باقات اشتراك عالية القيمة (750€ و 1,200€)", "مراجعة شهرية وترقية مستمرة"]
    },
    seoRole: {
      title: "خبير استراتيجي دولي في تحسين محركات البحث والبيانات",
      location: "عن بُعد / هجين",
      type: "دوام كامل",
      desc: "قيادة استراتيجيات SEO العالمية متعددة اللغات على آلاف الصفحات التقنية.",
      perks: ["قواعد بيانات متعددة الدول", "أحدث تقنيات الذكاء الاصطناعي", "استقلالية عالية"]
    },
    engineerRole: {
      title: "مهندس واجهات برمجية أول Full-Stack UI/UX",
      location: "عن بُعد / هجين",
      type: "دوام كامل",
      desc: "بناء واجهات برمجية سريعة وحديثة لدليل المنصة ونظام إدارة علاقات العملاء CRM.",
      perks: ["أحدث تقنيات Next.js", "تصميم رقمي متطور", "فريق عمل محترف"]
    },
    roleDetailsBtn: "تفاصيل الفرصة",
    applyNowBtn: "قدم الآن",
    contractorPointsTitle: "لماذا ينضم المهنيون إلى DuctedExpert",
    contractorPoints: [
      { title: "0% عمولة على الصفقات", desc: "100% من أرباح المشاريع تذهب مباشرة إلى حساب المقاول." },
      { title: "محرك SEO بالذكاء الاصطناعي", desc: "تصدر تلقائي لنتائج بحث Google في جميع المدن المغطاة." },
      { title: "حصرية النطاق الجغرافي", desc: "ظهور مضمون وريادي في منطقة نشاط المهني." },
      { title: "طلبات تواصل مباشرة", desc: "لا إعادة بيع للطلبات ولا مزايدات رخيصة مع غير المؤهلين." }
    ],
    ctaTitle: "هل أنت مستعد للانضمام إلى فريق DuctedExpert؟",
    salesCrmBtn: "دخول نظام CRM للمبيعات",
    guaranteedResponse: "رد مضمون خلال 48 ساعة من فريقنا."
  }
};
