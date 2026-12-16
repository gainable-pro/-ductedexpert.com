import { hash } from "bcryptjs";
import { sign } from "jsonwebtoken";
import { serialize } from "cookie";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { generateExpertMetaTitle, generateExpertMetaDescription } from "@/lib/seo-templates";
import { sendEmail } from "@/lib/email";
import { DEFAULT_LOCALE, isValidLocale, Locale } from "@/lib/i18n";
import {
    resolveCommercialPromoCode,
    ensureStripeCommercialCoupon,
} from "@/lib/commercial-codes";

const JWT_SECRET = process.env.JWT_SECRET || "default_super_secret_for_dev_only";

export interface StoredRegistrationPayload {
    email: string;
    passwordHash: string;
    expertType: "societe" | "bureau_etude";
    representativeName: string;
    nomEntreprise: string;
    description: string;
    website?: string;
    linkedin?: string;
    telephone?: string;
    adresse: string;
    ville: string;
    codePostal: string;
    pays: string;
    siret?: string;
    tvaNumber?: string;
    codeApe?: string;
    technologies: string[];
    interventionsClim: string[];
    interventionsEtude: string[];
    batiments: string[];
    marques: string[];
    certifications: string[];
    promoCode?: string;
    billingInterval: "yearly" | "monthly";
    locale: Locale;
}

export interface RegistrationAttemptRow {
    id: string;
    email: string;
    nomEntreprise: string;
    representativeName: string;
    telephone: string | null;
    siret: string | null;
    ville: string | null;
    pays: string | null;
    expertType: string;
    planId: string;
    billingInterval: string;
    promoCode: string | null;
    payloadJson: StoredRegistrationPayload | string;
    stripeSessionId: string | null;
    stripeCustomerId: string | null;
    status: string; // PENDING_PAYMENT | COMPLETED | PAYMENT_FAILED | CANCELED | EXPIRED
    errorMessage: string | null;
    adminResolved: boolean;
    createdUserId: string | null;
    createdExpertId: string | null;
    createdAt: Date | string;
    updatedAt: Date | string;
}

let attemptTableInitialized = false;

export async function ensureRegistrationAttemptTable(): Promise<void> {
    if (attemptTableInitialized) return;
    try {
        await prisma.$executeRawUnsafe(`
            CREATE TABLE IF NOT EXISTS "RegistrationCheckoutAttempt" (
                "id" TEXT PRIMARY KEY,
                "email" TEXT NOT NULL,
                "nomEntreprise" TEXT NOT NULL,
                "representativeName" TEXT NOT NULL,
                "telephone" TEXT,
                "siret" TEXT,
                "ville" TEXT,
                "pays" TEXT,
                "expertType" TEXT NOT NULL,
                "planId" TEXT NOT NULL,
                "billingInterval" TEXT NOT NULL DEFAULT 'yearly',
                "promoCode" TEXT,
                "payloadJson" JSONB NOT NULL,
                "stripeSessionId" TEXT UNIQUE,
                "stripeCustomerId" TEXT,
                "status" TEXT NOT NULL DEFAULT 'PENDING_PAYMENT',
                "errorMessage" TEXT,
                "adminResolved" BOOLEAN NOT NULL DEFAULT FALSE,
                "createdUserId" TEXT,
                "createdExpertId" TEXT,
                "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
        `);
        await prisma.$executeRawUnsafe(`
            ALTER TABLE "RegistrationCheckoutAttempt" ENABLE ROW LEVEL SECURITY;
        `);
        await prisma.$executeRawUnsafe(`
            CREATE INDEX IF NOT EXISTS "RegistrationCheckoutAttempt_status_createdAt_idx"
            ON "RegistrationCheckoutAttempt" ("status", "createdAt" DESC);
        `);
        await prisma.$executeRawUnsafe(`
            CREATE INDEX IF NOT EXISTS "RegistrationCheckoutAttempt_email_idx"
            ON "RegistrationCheckoutAttempt" ("email", "createdAt" DESC);
        `);
        attemptTableInitialized = true;
    } catch (err) {
        console.error("[DUCTED_REGISTRATION_ATTEMPT_TABLE_INIT]", err);
    }
}

export function buildAuthCookieHeader(
    user: { id: string; email: string; role: string },
    rememberMe = true
): string {
    const tokenDurationStr = rememberMe ? "30d" : "7d";
    const tokenDurationSec = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7;

    const token = sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: tokenDurationStr }
    );

    return serialize("auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: tokenDurationSec,
        path: "/",
    });
}

export function resolveStripePriceId(params: {
    planId: string;
    interval: string;
}): string | null {
    const { planId, interval } = params;
    if (planId === "cvc") {
        return interval === "monthly"
            ? process.env.STRIPE_PRICE_CVC_MONTHLY_120 || "price_1UXruXGfw444kXxvFJGU7dbA"
            : process.env.STRIPE_PRICE_CVC_1200 || "price_1UXru5Gfw444kXxv9AB77PIA";
    }
    return null;
}

const DUPLICATE_EMAIL_MSG: Record<Locale, string> = {
    en: "This email address is already linked to an active account. You can sign in directly from the Pro Portal.",
    de: "Diese E-Mail-Adresse ist bereits mit einem aktiven Konto verknüpft. Sie können sich direkt im Profi-Bereich anmelden.",
    fi: "Tämä sähköpostiosoite on jo liitetty aktiiviseen tiliin. Voit kirjautua sisään suoraan Ammattilaisportaalista.",
    es: "Este correo electrónico ya está asociado a una cuenta activa. Puede iniciar sesión directamente desde el Área Pro.",
    it: "Questa email è già associata a un account attivo. Puoi accedere direttamente dall'Area Pro.",
    ar: "هذا البريد الإلكتروني مرتبط بالفعل بحساب نشط. يمكنك تسجيل الدخول مباشرة من مساحة المحترفين.",
};

const REQUIRED_FIELDS_MSG: Record<Locale, string> = {
    en: "Please fill in all required fields (email, password, representative, company, city).",
    de: "Bitte füllen Sie alle Pflichtfelder aus (E-Mail, Passwort, Ansprechpartner, Unternehmen, Stadt).",
    fi: "Täytä kaikki pakolliset kentät (sähköposti, salasana, yhteyshenkilö, yritys, kaupunki).",
    es: "Por favor, complete todos los campos obligatorios (email, contraseña, representante, empresa, ciudad).",
    it: "Compila tutti i campi obbligatori (email, password, referente, azienda, città).",
    ar: "يرجى استكمال كافة الحقول الإلزامية (البريد الإلكتروني، كلمة المرور، اسم المسؤول، الشركة، المدينة).",
};

export async function validateAndBuildRegistrationPayload(
    body: any
): Promise<
    | { ok: true; payload: StoredRegistrationPayload; isFreeDirect: boolean }
    | { ok: false; status: number; message: string }
> {
    const {
        email,
        password,
        expertType,
        representativeName,
        nomEntreprise,
        description,
        website,
        linkedin,
        telephone,
        adresse,
        ville,
        codePostal,
        pays,
        siret,
        tvaNumber,
        codeApe,
        technologies,
        interventionsClim,
        interventionsEtude,
        batiments,
        marques,
        certifications,
        promoCode,
        billingInterval,
        locale: rawLocale,
    } = body;

    const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

    if (!email || !password || !expertType || !representativeName || !nomEntreprise || !ville) {
        return {
            ok: false,
            status: 400,
            message: REQUIRED_FIELDS_MSG[locale],
        };
    }

    if (!["societe", "bureau_etude"].includes(expertType)) {
        return { ok: false, status: 400, message: "Invalid account type." };
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanSiret = siret ? String(siret).trim() : "";

    const existingUser = await prisma.user.findFirst({
        where: { email: { equals: cleanEmail, mode: "insensitive" } },
    });
    if (existingUser) {
        return {
            ok: false,
            status: 400,
            message: DUPLICATE_EMAIL_MSG[locale],
        };
    }

    const normalizedPromo = String(promoCode || "").trim().toUpperCase();
    const isFreeDirect = expertType === "bureau_etude";
    const passwordHash = await hash(String(password), 10);

    const cleanCompany = String(nomEntreprise).trim();
    const cleanCity = String(ville || "").trim();
    const cleanCountry = String(pays || "United Kingdom").trim();
    const fallbackDesc = `${cleanCompany}${cleanCity ? ` — ${cleanCity}` : ""}${cleanCountry ? `, ${cleanCountry}` : ""}.`;

    const payload: StoredRegistrationPayload = {
        email: cleanEmail,
        passwordHash,
        expertType,
        representativeName: String(representativeName).trim(),
        nomEntreprise: cleanCompany,
        description: String(description || "").trim() || fallbackDesc,
        website: website ? String(website).trim() : undefined,
        linkedin: linkedin ? String(linkedin).trim() : undefined,
        telephone: telephone ? String(telephone).trim() : undefined,
        adresse: String(adresse || "").trim(),
        ville: cleanCity,
        codePostal: String(codePostal || "").trim(),
        pays: cleanCountry,
        siret: cleanSiret || undefined,
        tvaNumber: tvaNumber ? String(tvaNumber).trim() : undefined,
        codeApe: codeApe ? String(codeApe).trim() : undefined,
        technologies: Array.isArray(technologies) ? technologies : [],
        interventionsClim: Array.isArray(interventionsClim) ? interventionsClim : [],
        interventionsEtude: Array.isArray(interventionsEtude) ? interventionsEtude : [],
        batiments: Array.isArray(batiments) ? batiments : [],
        marques: Array.isArray(marques) ? marques : [],
        certifications: Array.isArray(certifications) ? certifications : [],
        promoCode: normalizedPromo || undefined,
        billingInterval: billingInterval === "monthly" ? "monthly" : "yearly",
        locale,
    };

    return { ok: true, payload, isFreeDirect };
}

export async function createUserAndExpertFromPayload(
    payload: StoredRegistrationPayload,
    options: {
        stripePaid?: {
            stripeCustomerId: string | null;
            stripeSubscriptionId?: string | null;
            stripePlanPriceId?: string | null;
            currentPeriodEnd?: Date;
        };
    } = {}
): Promise<{
    user: { id: string; email: string; role: string };
    expert: { id: string; slug: string; nom_entreprise: string; expert_type: string; status: string };
    alreadyExisted: boolean;
}> {
    const existing = await prisma.user.findFirst({
        where: { email: { equals: payload.email, mode: "insensitive" } },
        include: { expert: true },
    });

    if (existing && existing.expert) {
        return {
            user: { id: existing.id, email: existing.email, role: existing.role },
            expert: {
                id: existing.expert.id,
                slug: existing.expert.slug,
                nom_entreprise: existing.expert.nom_entreprise,
                expert_type: existing.expert.expert_type,
                status: existing.expert.status,
            },
            alreadyExisted: true,
        };
    }

    const mappedExpertType: "cvc_climatisation" | "bureau_detude" =
        payload.expertType === "bureau_etude" ? "bureau_detude" : "cvc_climatisation";

    const isImmediatelyActive = Boolean(options.stripePaid);

    const created = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: {
                email: payload.email,
                password_hash: payload.passwordHash,
                role: "PRO",
                lastLoginAt: new Date(),
                lastActiveAt: new Date(),
            },
        });

        const nameParts = payload.representativeName.trim().split(/\s+/);
        const nomRep = nameParts.length > 1 ? nameParts.slice(1).join(" ") : nameParts[0] || payload.nomEntreprise;
        const prenomRep = nameParts.length > 1 ? nameParts[0] : "";

        const activityKey =
            payload.expertType === "bureau_etude"
                ? "hvac-thermal-engineering"
                : "ducted-air-conditioning-heat-pump";

        const sluggify = (s: string) =>
            s
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");

        const baseSlug = `${activityKey}-${sluggify(payload.ville || "global")}-${sluggify(payload.nomEntreprise || "expert")}`;
        const randomSuffix = Math.floor(1000 + Math.random() * 9000);
        const finalSlug = `${baseSlug}-${randomSuffix}`;

        const expert = await tx.expert.create({
            data: {
                user_id: user.id,
                expert_type: mappedExpertType,
                nom_entreprise: payload.nomEntreprise,
                representant_nom: nomRep,
                representant_prenom: prenomRep,
                description: payload.description,
                site_web: payload.website || null,
                linkedin: payload.linkedin || null,
                telephone: payload.telephone || null,
                adresse: payload.adresse || "",
                ville: payload.ville || "",
                code_postal: payload.codePostal || "",
                pays: payload.pays || "United Kingdom",
                siret: payload.siret || null,
                tva_number: payload.tvaNumber || null,
                ape_code: payload.codeApe || null,
                metaTitle: generateExpertMetaTitle({
                    nomEntreprise: payload.nomEntreprise,
                    ville: payload.ville,
                    codePostal: payload.codePostal,
                }),
                metaDesc: generateExpertMetaDescription({
                    nomEntreprise: payload.nomEntreprise,
                    ville: payload.ville,
                    codePostal: payload.codePostal,
                    description: payload.description,
                }),
                slug: finalSlug,
                status: isImmediatelyActive ? "active" : "pending_validation",
                stripeCustomerId: options.stripePaid?.stripeCustomerId || null,
            },
        });

        if (options.stripePaid?.stripeSubscriptionId) {
            await tx.subscription.upsert({
                where: { stripeId: options.stripePaid.stripeSubscriptionId },
                update: {
                    status: "active",
                    planId: options.stripePaid.stripePlanPriceId || "",
                    currentPeriodEnd:
                        options.stripePaid.currentPeriodEnd || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
                },
                create: {
                    expertId: expert.id,
                    stripeId: options.stripePaid.stripeSubscriptionId,
                    status: "active",
                    planId: options.stripePaid.stripePlanPriceId || "",
                    currentPeriodEnd:
                        options.stripePaid.currentPeriodEnd || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
                },
            });
        }

        if (payload.batiments?.length) {
            await tx.expertBatiment.createMany({
                data: payload.batiments.map((b) => ({ expert_id: expert.id, value: b })),
            });
        }

        if (payload.expertType === "societe") {
            if (payload.technologies?.length) {
                await tx.expertTechnology.createMany({
                    data: payload.technologies.map((t) => ({ expert_id: expert.id, value: t })),
                });
            }
            if (payload.interventionsClim?.length) {
                await tx.expertInterventionClim.createMany({
                    data: payload.interventionsClim.map((i) => ({ expert_id: expert.id, value: i })),
                });
            }
            if (payload.marques?.length) {
                await tx.expertMarque.createMany({
                    data: payload.marques.map((m) => ({ expert_id: expert.id, value: m })),
                });
            }
            if (payload.certifications?.length) {
                await tx.expertCertification.createMany({
                    data: payload.certifications.map((c) => ({ expert_id: expert.id, value: c })),
                });
            }
        }

        if (payload.expertType === "bureau_etude" && payload.interventionsEtude?.length) {
            await tx.expertInterventionEtude.createMany({
                data: payload.interventionsEtude.map((i) => ({ expert_id: expert.id, value: i })),
            });
        }

        return { user, expert };
    });

    // Systematically pre-translate & permanently store all 6 locales in `translations-store` at creation time
    const { prestoreAllLocalesForText } = await import("@/lib/translator");
    await prestoreAllLocalesForText(created.expert.description, "expert_description").catch(() => {});

    return {
        user: { id: created.user.id, email: created.user.email, role: created.user.role },
        expert: {
            id: created.expert.id,
            slug: created.expert.slug,
            nom_entreprise: created.expert.nom_entreprise,
            expert_type: created.expert.expert_type,
            status: created.expert.status,
        },
        alreadyExisted: false,
    };
}

interface LocalizedEmailCopy {
    tagline: string;
    subjectPaid: string;
    subjectFree: string;
    profileHvac: string;
    profileOffice: string;
    greeting: (name: string) => string;
    welcomeIntro: string;
    statusPaid: (profile: string, company: string) => string;
    statusFree: (profile: string, company: string) => string;
    greenBoxTitle: string;
    greenBoxText: (email: string) => string;
    ctaButton: string;
    directLoginLabel: string;
    stepsHeading: string;
    stepBullets: [string, string, string, string];
    labelTitle: string;
    labelP1: string;
    labelP2: string;
    advisorNote: string;
    supportLine: string;
    regards: string;
    teamName: string;
    footerTagline: string;
}

const EMAIL_COPY: Record<Locale, LocalizedEmailCopy> = {
    en: {
        tagline: "The International Platform for HVAC & Ducted Air Conditioning Experts",
        subjectPaid: "DuctedExpert.com Registration Confirmed – Complete your company profile",
        subjectFree: "DuctedExpert.com Registration Confirmed – Sign in to complete your profile",
        profileHvac: "HVAC & Air Conditioning Expert",
        profileOffice: "HVAC & Thermal Engineering Office",
        greeting: (name) => `Hello ${name},`,
        welcomeIntro: "Welcome to the <strong>DuctedExpert.com</strong> network!",
        statusPaid: (profile, company) =>
            `Your registration and <strong>${profile}</strong> subscription activation for <strong>${company}</strong> are now confirmed.`,
        statusFree: (profile, company) =>
            `Your <strong>${profile}</strong> registration for <strong>${company}</strong> has been recorded.`,
        greenBoxTitle: "✅ You can now sign in to finalize your company profile",
        greenBoxText: (email) =>
            `Access your <strong>Pro Portal</strong> with your email address (<strong>${email}</strong>) and the password chosen during registration to showcase your company.`,
        ctaButton: "Sign in & Finalize my Profile ➜",
        directLoginLabel: "Direct sign-in link:",
        stepsHeading: "Recommended steps to maximize your visibility:",
        stepBullets: [
            "Upload your <strong>company logo</strong> along with <strong>photos and videos</strong> of your HVAC installations (illustrated profiles receive significantly more direct client inquiries),",
            "Add your <strong>official website URL</strong> to earn a <strong>qualified SEO backlink</strong> from DuctedExpert.com and boost your own Google rankings,",
            "Publish up to <strong>120 SEO-optimized articles per year</strong> (10 articles / month) generated in a few clicks with your <strong>integrated AI Assistant</strong>,",
            "Verify your service radius and direct contact details (<strong>0% commission</strong> on all client inquiries).",
        ],
        labelTitle: "The DuctedExpert.com Verified Label",
        labelP1: "The DuctedExpert.com Verified Label highlights trusted, qualified HVAC & engineering professionals.",
        labelP2: "A dedicated advisor from our team will contact you shortly to assist with writing your full company presentation and activating your Verified Expert badge.",
        advisorNote: "📞 <strong>Dedicated onboarding included:</strong> one of our advisors will call you shortly to write your complete presentation and configure your technical specialties.",
        supportLine: "Our team remains at your disposal at <a href=\"mailto:contact@ductedexpert.com\" style=\"color: #D59B2B; font-weight: bold;\">contact@ductedexpert.com</a> if you need any assistance.",
        regards: "Best regards,",
        teamName: "The DuctedExpert.com Team",
        footerTagline: "DuctedExpert.com – The Verified HVAC Experts Network",
    },
    de: {
        tagline: "Die Expertenplattform für Klimatechnik, Wärmepumpen & TGA",
        subjectPaid: "Registrierung auf DuctedExpert.com bestätigt – Vervollständigen Sie Ihr Unternehmensprofil",
        subjectFree: "Registrierung auf DuctedExpert.com bestätigt – Melden Sie sich an, um Ihr Profil fertigzustellen",
        profileHvac: "Klima- & Wärmepumpen-Fachbetrieb",
        profileOffice: "Ingenieurbüro (TGA & Thermik)",
        greeting: (name) => `Guten Tag ${name},`,
        welcomeIntro: "Herzlich willkommen im Expertennetzwerk von <strong>DuctedExpert.com</strong>!",
        statusPaid: (profile, company) =>
            `Ihre Registrierung und die Aktivierung Ihres Abonnements (<strong>${profile}</strong>) für <strong>${company}</strong> sind hiermit bestätigt.`,
        statusFree: (profile, company) =>
            `Ihre Registrierung als <strong>${profile}</strong> für <strong>${company}</strong> wurde erfolgreich gespeichert.`,
        greenBoxTitle: "✅ Sie können sich ab sofort anmelden, um Ihr Profil zu vervollständigen",
        greenBoxText: (email) =>
            `Melden Sie sich in Ihrem <strong>Profi-Bereich</strong> mit Ihrer E-Mail-Adresse (<strong>${email}</strong>) und Ihrem gewählten Passwort an, um Ihr Unternehmensprofil optimal zu präsentieren.`,
        ctaButton: "Anmelden & Unternehmensprofil fertigstellen ➜",
        directLoginLabel: "Direkter Anmeldelink:",
        stepsHeading: "Empfohlene Schritte für maximale Sichtbarkeit:",
        stepBullets: [
            "Laden Sie Ihr <strong>Firmenlogo</strong> sowie <strong>Fotos und Videos</strong> Ihrer Referenzen hoch (bebilderte Profile erhalten deutlich mehr direkte Kundenanfragen),",
            "Hinterlegen Sie die URL Ihrer <strong>offiziellen Website</strong>, um einen <strong>hochwertigen SEO-Backlink</strong> von DuctedExpert.com für Ihr Google-Ranking zu erhalten,",
            "Nutzen Sie Ihre <strong>120 inkludierten SEO-Artikel pro Jahr</strong> (bis zu 10 Artikel / Monat), die Sie mit wenigen Klicks über den <strong>integrierten KI-Assistenten</strong> erstellen können,",
            "Prüfen Sie Ihr Einsatzgebiet und Ihre Direktkontaktdaten (<strong>0 % Provision</strong> auf alle Kundenanfragen).",
        ],
        labelTitle: "Das DuctedExpert.com Experten-Siegel",
        labelP1: "Das DuctedExpert.com Siegel steht für geprüfte Fachkompetenz, Qualität und Vertrauen gegenüber Ihren Kunden.",
        labelP2: "Ein persönlicher Berater aus unserem Team wird sich in Kürze mit Ihnen in Verbindung setzen, um Ihr Profil zu vervollständigen und Ihr Experten-Abzeichen freizuschalten.",
        advisorNote: "📞 <strong>Persönliche Betreuung inklusive:</strong> Einer unserer Berater ruft Sie zeitnah an, um Ihre vollständige Unternehmenspräsentation zu erstellen und Ihre Fachgebiete einzurichten.",
        supportLine: "Unser Team steht Ihnen jederzeit unter <a href=\"mailto:contact@ductedexpert.com\" style=\"color: #D59B2B; font-weight: bold;\">contact@ductedexpert.com</a> zur Verfügung.",
        regards: "Mit freundlichen Grüßen,",
        teamName: "Ihr DuctedExpert.com Team",
        footerTagline: "DuctedExpert.com – Die Plattform für geprüfte HLK- & Klima-Experten",
    },
    fi: {
        tagline: "Kansainvälinen LVI-, kanavailmastointi- ja lämpöpumppuasiantuntijoiden verkosto",
        subjectPaid: "DuctedExpert.com-rekisteröityminen vahvistettu – Viimeistele yritysprofiilisi",
        subjectFree: "DuctedExpert.com-rekisteröityminen vahvistettu – Kirjaudu sisään viimeistelläksesi profiilisi",
        profileHvac: "LVI- & Ilmastointiyritys",
        profileOffice: "LVI- & Lämpösuunnittelutoimisto",
        greeting: (name) => `Hei ${name},`,
        welcomeIntro: "Tervetuloa <strong>DuctedExpert.com</strong>-asiantuntijaverkostoon!",
        statusPaid: (profile, company) =>
            `Rekisteröitymisesi ja <strong>${profile}</strong>-tilauksesi aktivointi yritykselle <strong>${company}</strong> on vahvistettu.`,
        statusFree: (profile, company) =>
            `Rekisteröitymisesi (<strong>${profile}</strong>) yritykselle <strong>${company}</strong> on tallennettu.`,
        greenBoxTitle: "✅ Voit nyt kirjautua sisään viimeistelemään yritysprofiilisi",
        greenBoxText: (email) =>
            `Kirjaudu <strong>Ammattilaisportaaliisi</strong> sähköpostiosoitteellasi (<strong>${email}</strong>) ja valitsemallasi salasanalla täydentääksesi yrityksesi esittelyn.`,
        ctaButton: "Kirjaudu sisään & viimeistele profiilini ➜",
        directLoginLabel: "Suora kirjautumislinkki:",
        stepsHeading: "Suositellut vaiheet näkyvyytesi maksimoimiseksi:",
        stepBullets: [
            "Lisää <strong>yrityksesi logo</strong> sekä <strong>valokuvia ja videoita</strong> toteutetuista kohteista (kuvitetut profiilit saavat huomattavasti enemmän tarjouspyyntöjä),",
            "Lisää <strong>virallisen verkkosivustosi osoite</strong> saadaksesi <strong>laadukkaan SEO-linkin (backlink)</strong> DuctedExpert.com-sivustolta Google-näkyvyytesi tueksi,",
            "Hyödynnä tilaukseesi sisältyvät <strong>120 SEO-artikkelia vuodessa</strong> (jopa 10 artikkelia / kk), jotka luot muutamalla klikkauksella <strong>integroidulla tekoälyavustajalla</strong>,",
            "Tarkista toiminta-alueesi ja suorat yhteystietosi (<strong>0 % provisio</strong> kaikista asiakaskontakteista).",
        ],
        labelTitle: "DuctedExpert.com Varmennettu Asiantuntija -merkki",
        labelP1: "DuctedExpert.com-laatumerkki osoittaa asiakkaillesi luotettavuutta ja varmennettua LVI-ammattitaitoa.",
        labelP2: "Tiimimme neuvoja ottaa sinuun pian yhteyttä auttaakseen yritysesittelysi viimeistelyssä ja Varmennettu Asiantuntija -merkin aktivoinnissa.",
        advisorNote: "📞 <strong>Henkilökohtainen käyttöönotto sisältyy:</strong> neuvojamme soittaa sinulle pian laatiakseen yritysesittelysi ja määrittääkseen tekniset erikoisalasi.",
        supportLine: "Tiimimme auttaa mielellään osoitteessa <a href=\"mailto:contact@ductedexpert.com\" style=\"color: #D59B2B; font-weight: bold;\">contact@ductedexpert.com</a>.",
        regards: "Ystävällisin terveisin,",
        teamName: "DuctedExpert.com-tiimi",
        footerTagline: "DuctedExpert.com – Varmennettujen LVI-asiantuntijoiden alusta",
    },
    es: {
        tagline: "La plataforma internacional de expertos en climatización y aerotermia",
        subjectPaid: "Confirmación de inscripción en DuctedExpert.com – Finalice su ficha de empresa",
        subjectFree: "Confirmación de inscripción en DuctedExpert.com – Conéctese para finalizar su ficha",
        profileHvac: "Empresa Instaladora / Experto HVAC",
        profileOffice: "Ingeniería Térmica y Climatización",
        greeting: (name) => `Hola ${name},`,
        welcomeIntro: "¡Le damos la bienvenida a la red <strong>DuctedExpert.com</strong>!",
        statusPaid: (profile, company) =>
            `Su inscripción y la activación de su suscripción <strong>${profile}</strong> para <strong>${company}</strong> están confirmadas.`,
        statusFree: (profile, company) =>
            `Su inscripción como <strong>${profile}</strong> para <strong>${company}</strong> ha sido registrada correctamente.`,
        greenBoxTitle: "✅ Ya puede conectarse para finalizar su ficha profesional",
        greenBoxText: (email) =>
            `Acceda a su <strong>Área Pro</strong> con su correo electrónico (<strong>${email}</strong>) y la contraseña elegida durante su inscripción para destacar su empresa.`,
        ctaButton: "Conectarme y finalizar mi ficha ➜",
        directLoginLabel: "Enlace directo de acceso:",
        stepsHeading: "Pasos recomendados para finalizar su ficha:",
        stepBullets: [
            "Añadir su <strong>logotipo</strong> así como <strong>fotos y vídeos</strong> de sus instalaciones (una ficha ilustrada genera muchos más contactos directos),",
            "Indicar la URL de su <strong>sitio web oficial</strong> para obtener un <strong>backlink SEO cualificado</strong> desde DuctedExpert.com que impulse el posicionamiento en Google de su web,",
            "Aprovechar sus <strong>120 artículos SEO incluidos al año</strong> (hasta 10 artículos / mes) redactables en pocos clics con el <strong>Asistente IA integrado</strong>,",
            "Verificar su zona de intervención y sus datos de contacto directo (<strong>0 % de comisión</strong> sobre sus solicitudes).",
        ],
        labelTitle: "El Sello Experto Verificado DuctedExpert.com",
        labelP1: "El Sello DuctedExpert.com forma parte de un compromiso de calidad y excelencia profesional frente a sus clientes.",
        labelP2: "Un miembro de nuestro equipo se pondrá en contacto con usted para redactar su presentación y validar el distintivo de Cuenta Certificada en su ficha.",
        advisorNote: "📞 <strong>Acompañamiento dedicado incluido:</strong> uno de nuestros asesores le llamará muy pronto para encargarse de la redacción completa de su presentación y sus especialidades técnicas.",
        supportLine: "Nuestro equipo está a su entera disposición en <a href=\"mailto:contact@ductedexpert.com\" style=\"color: #D59B2B; font-weight: bold;\">contact@ductedexpert.com</a> para acompañarle.",
        regards: "Atentamente,",
        teamName: "El equipo de DuctedExpert.com",
        footerTagline: "DuctedExpert.com – La plataforma de expertos HVAC verificados",
    },
    it: {
        tagline: "La piattaforma internazionale degli esperti in climatizzazione e impianti HVAC",
        subjectPaid: "Conferma di registrazione DuctedExpert.com – Completa la tua scheda aziendale",
        subjectFree: "Conferma di registrazione DuctedExpert.com – Accedi per completare la tua scheda",
        profileHvac: "Azienda Installatrice / Esperto HVAC",
        profileOffice: "Studio Termotecnico & Progettazione HVAC",
        greeting: (name) => `Buongiorno ${name},`,
        welcomeIntro: "Ti diamo il benvenuto nella rete <strong>DuctedExpert.com</strong>!",
        statusPaid: (profile, company) =>
            `La tua registrazione e l'attivazione dell'abbonamento <strong>${profile}</strong> per <strong>${company}</strong> sono confermate.`,
        statusFree: (profile, company) =>
            `La tua registrazione come <strong>${profile}</strong> per <strong>${company}</strong> è stata registrata correttamente.`,
        greenBoxTitle: "✅ Puoi accedere fin da ora per completare la tua scheda",
        greenBoxText: (email) =>
            `Accedi alla tua <strong>Area Pro</strong> con il tuo indirizzo email (<strong>${email}</strong>) e la password scelta durante la registrazione per valorizzare la tua azienda.`,
        ctaButton: "Accedi e completa la mia scheda ➜",
        directLoginLabel: "Link diretto di accesso:",
        stepsHeading: "Passaggi consigliati per completare la tua scheda:",
        stepBullets: [
            "Aggiungere il tuo <strong>logo</strong> insieme a <strong>foto e video</strong> delle tue realizzazioni (una scheda illustrata genera molte più richieste dirette),",
            "Inserire l'URL del tuo <strong>sito web ufficiale</strong> per creare un <strong>backlink SEO qualificato</strong> da DuctedExpert.com e potenziare il posizionamento Google del tuo sito,",
            "Sfruttare i tuoi <strong>120 articoli SEO inclusi all'anno</strong> (fino a 10 articoli / mese) generabili in pochi clic grazie all'<strong>Assistente IA integrato</strong>,",
            "Verificare la tua zona d'intervento e i recapiti di contatto diretto (<strong>0% di commissione</strong> sulle richieste).",
        ],
        labelTitle: "Il Badge Esperto Verificato DuctedExpert.com",
        labelP1: "Il Badge DuctedExpert.com valorizza l'affidabilità e la competenza tecnica della tua azienda agli occhi dei clienti.",
        labelP2: "Un consulente del nostro team ti contatterà a breve per redigere la tua presentazione aziendale e attivare il badge Account Certificato sulla tua scheda.",
        advisorNote: "📞 <strong>Affiancamento dedicato incluso:</strong> uno dei nostri consulenti ti chiamerà a breve per occuparsi della redazione completa della tua scheda e delle tue specializzazioni tecniche.",
        supportLine: "Il nostro team resta a tua completa disposizione all'indirizzo <a href=\"mailto:contact@ductedexpert.com\" style=\"color: #D59B2B; font-weight: bold;\">contact@ductedexpert.com</a>.",
        regards: "Cordiali saluti,",
        teamName: "Il Team DuctedExpert.com",
        footerTagline: "DuctedExpert.com – La piattaforma degli esperti HVAC verificati",
    },
    ar: {
        tagline: "المنصة الدولية لخبراء التكييف المركزي المخفي وأنظمة VRF",
        subjectPaid: "تأكيد التسجيل في DuctedExpert.com – استكمل ملف شركتك الآن",
        subjectFree: "تأكيد التسجيل في DuctedExpert.com – سجّل الدخول لاستكمال ملف شركتك",
        profileHvac: "مقاول تكييف مركزي ومضخات حرارية معتمد",
        profileOffice: "مكتب استشارات ودراسات هندسية حرارية (MEP)",
        greeting: (name) => `مرحباً ${name}،`,
        welcomeIntro: "نرحب بك في شبكة <strong>DuctedExpert.com</strong> الدولية!",
        statusPaid: (profile, company) =>
            `تم تأكيد تسجيلك وتفعيل اشتراكك كـ <strong>${profile}</strong> لشركة <strong>${company}</strong> بنجاح.`,
        statusFree: (profile, company) =>
            `تم تسجيل حسابك كـ <strong>${profile}</strong> لشركة <strong>${company}</strong> بنجاح.`,
        greenBoxTitle: "✅ يمكنك الآن تسجيل الدخول لاستكمال ملف شركتك",
        greenBoxText: (email) =>
            `قم بتسجيل الدخول إلى <strong>مساحة المحترفين</strong> باستخدام بريدك الإلكتروني (<strong>${email}</strong>) وكلمة المرور التي اخترتها أثناء التسجيل لإبراز أعمال شركتك.`,
        ctaButton: "تسجيل الدخول واستكمال ملف شركتي ➜",
        directLoginLabel: "رابط الدخول المباشر:",
        stepsHeading: "الخطوات الموصى بها لتعزيز ظهور شركتك:",
        stepBullets: [
            "إضافة <strong>شعار شركتك</strong> مع <strong>صور وفيديوهات</strong> لمشاريعك المنفذة (الصفحات المدعمة بالصور تستقطب طلبات عملاء أكثر بكثير)،",
            "إدراج رابط <strong>موقعك الإلكتروني الرسمي</strong> للحصول على <strong>رابط خلفي قوي (SEO Backlink)</strong> من DuctedExpert.com يعزز ترتيب موقعك على جوجل،",
            "الاستفادة من <strong>120 مقالاً مهيأً لمحركات البحث (SEO) سنوياً</strong> (حتى 10 مقالات شهرياً) يمكنك توليدها بضغطة زر عبر <strong>مساعد الذكاء الاصطناعي المدمج</strong>،",
            "مراجعة نطاق تغطيتك الجغرافية وبيانات التواصل المباشر (<strong>0% عمولة</strong> على كافة طلبات العملاء).",
        ],
        labelTitle: "شارة الخبير المعتمد من DuctedExpert.com",
        labelP1: "تعكس شارة DuctedExpert.com التزام شركتك بأعلى معايير الجودة والاحترافية الهندسية أمام العملاء.",
        labelP2: "سيتواصل معك أحد مستشارينا قريباً لإعداد العرض الكامل لشركتك وتفعيل شارة الحساب المعتمد على صفحتك.",
        advisorNote: "📞 <strong>مرافقة مخصصة مشمولة:</strong> سيتصل بك أحد مستشارينا قريباً لصياغة ملف شركتك بالكامل وإعداد جميع تخصصاتك التقنية.",
        supportLine: "فريقنا في خدمتك دائماً عبر البريد الإلكتروني <a href=\"mailto:contact@ductedexpert.com\" style=\"color: #D59B2B; font-weight: bold;\">contact@ductedexpert.com</a> لأي مساعدة.",
        regards: "مع خالص التحية،",
        teamName: "فريق DuctedExpert.com",
        footerTagline: "DuctedExpert.com – الشبكة الدولية لخبراء التكييف المعتمدين",
    },
};

function stripHtmlTags(s: string): string {
    return s.replace(/<[^>]+>/g, "");
}

export async function sendRegistrationConfirmationEmail(params: {
    to: string;
    nomEntreprise: string;
    representativeName: string;
    expertType: "societe" | "bureau_etude";
    locale?: Locale | string | null;
    paidActivated?: boolean;
}): Promise<void> {
    const { to, nomEntreprise, representativeName, expertType, paidActivated } = params;
    const locale: Locale = isValidLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
    const copy = EMAIL_COPY[locale];
    const isRtl = locale === "ar";
    const dirAttr = isRtl ? "rtl" : "ltr";
    const textAlign = isRtl ? "right" : "left";
    const borderSide = isRtl ? "border-right: 4px solid #D59B2B;" : "border-left: 4px solid #D59B2B;";

    const baseDomain = "https://www.ductedexpert.com";
    const homeUrl = `${baseDomain}/${locale}`;
    const dashboardUrl = `${baseDomain}/dashboard`;
    const loginUrl = `${baseDomain}/auth/login?redirect=/dashboard`;
    const logoUrl = `${baseDomain}/ductedexpert-logo.png`;

    const profileLabel = expertType === "societe" ? copy.profileHvac : copy.profileOffice;
    const showLabelSection = expertType === "societe";
    const subject = showLabelSection ? copy.subjectPaid : copy.subjectFree;
    const statusLine = paidActivated
        ? copy.statusPaid(profileLabel, nomEntreprise)
        : copy.statusFree(profileLabel, nomEntreprise);

    const labelSectionHtml = showLabelSection
        ? `
        <div style="background-color: #fff8ed; ${borderSide} padding: 20px; margin: 28px 0; border-radius: 8px;">
            <h3 style="color: #D59B2B; margin-top: 0; margin-bottom: 8px;">${copy.labelTitle}</h3>
            <p style="color: #1F2D3D; margin: 0 0 10px 0;">${copy.labelP1}</p>
            <p style="color: #1F2D3D; margin: 0;">${copy.labelP2}</p>
        </div>
        `
        : "";

    const html = `<!DOCTYPE html>
<html lang="${locale}" dir="${dirAttr}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
</head>
<body dir="${dirAttr}" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f7fa; margin: 0; padding: 24px 12px; direction: ${dirAttr}; text-align: ${textAlign};">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 14px rgba(31,45,61,0.08);">
        <div style="background-color: #ffffff; padding: 24px 28px 20px 28px; text-align: center; border-bottom: 3px solid #D59B2B;">
            <a href="${homeUrl}" target="_blank" style="text-decoration: none;">
                <img src="${logoUrl}" alt="DuctedExpert.com" width="195" style="width: 195px; max-height: 56px; height: auto; display: block; border: 0; margin: 0 auto;" />
            </a>
            <p style="margin: 10px 0 0 0; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #B88622;">
                ${copy.tagline}
            </p>
        </div>

        <div style="padding: 34px 30px; color: #1F2D3D; line-height: 1.65; text-align: ${textAlign};">
            <h1 style="font-size: 22px; font-weight: bold; margin-top: 0; margin-bottom: 18px; color: #1F2D3D;">
                ${copy.greeting(representativeName || nomEntreprise)}
            </h1>

            <p style="font-size: 16px; margin-bottom: 16px;">
                ${copy.welcomeIntro}<br>
                ${statusLine}
            </p>

            <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 14px 18px; margin: 20px 0; font-size: 14px; color: #78350f;">
                ${copy.advisorNote}
            </div>

            <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 20px; margin: 24px 0;">
                <p style="margin: 0 0 8px 0; font-weight: bold; color: #065f46; font-size: 16px;">
                    ${copy.greenBoxTitle}
                </p>
                <p style="margin: 0; font-size: 14px; color: #047857;">
                    ${copy.greenBoxText(to)}
                </p>
            </div>

            <div style="margin: 30px 0; text-align: center;">
                <a href="${dashboardUrl}" style="background-color: #D59B2B; color: #ffffff; padding: 15px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 16px; display: inline-block;">
                    ${copy.ctaButton}
                </a>
                <p style="margin: 12px 0 0 0; font-size: 12px; color: #64748b;">
                    ${copy.directLoginLabel} <a href="${loginUrl}" style="color: #1F2D3D; text-decoration: underline;">${loginUrl}</a>
                </p>
            </div>

            <h2 style="color: #1F2D3D; font-size: 17px; margin-top: 28px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
                ${copy.stepsHeading}
            </h2>

            <ul style="padding-${isRtl ? "right" : "left"}: 20px; color: #334155; font-size: 14px;">
                ${copy.stepBullets.map((b) => `<li style="margin-bottom: 9px;">${b}</li>`).join("")}
            </ul>

            ${labelSectionHtml}

            <p style="margin-top: 30px; font-size: 14px; color: #475569;">
                ${copy.supportLine}
            </p>

            <p style="margin-top: 22px; font-size: 14px; color: #1F2D3D;">
                ${copy.regards}<br>
                <strong>${copy.teamName}</strong>
            </p>
        </div>

        <div style="background-color: #f8fafc; padding: 18px 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0 0 6px 0;">
                Contact &amp; Support: <a href="mailto:contact@ductedexpert.com" style="color: #64748b; text-decoration: underline;">contact@ductedexpert.com</a>
            </p>
            <p style="margin: 0;">${copy.footerTagline}</p>
        </div>
    </div>
</body>
</html>`;

    const text = [
        copy.greeting(representativeName || nomEntreprise),
        "",
        stripHtmlTags(copy.welcomeIntro),
        stripHtmlTags(statusLine),
        "",
        stripHtmlTags(copy.advisorNote),
        "",
        copy.greenBoxTitle,
        stripHtmlTags(copy.greenBoxText(to)),
        `${copy.directLoginLabel} ${loginUrl}`,
        "",
        copy.stepsHeading,
        ...copy.stepBullets.map((b) => `- ${stripHtmlTags(b)}`),
        "",
        stripHtmlTags(copy.supportLine),
        "",
        copy.regards,
        copy.teamName,
    ].join("\n");

    const res = await sendEmail({
        to,
        subject,
        html,
        text,
        replyTo: "contact@ductedexpert.com",
    });

    if (!res.success) {
        console.error(`[DuctedRegisterEmail] Failed to send confirmation email to ${to}:`, res.error);
    } else {
        console.log(`[DuctedRegisterEmail] Confirmation email (${locale}) sent to ${to}`);
    }
}

export async function createDeferredStripeRegistration(params: {
    payload: StoredRegistrationPayload;
    baseUrl: string;
}): Promise<{ checkoutUrl: string; attemptId: string; sessionId: string }> {
    const { payload, baseUrl } = params;
    await ensureRegistrationAttemptTable();

    const planId = "cvc";
    const priceId = resolveStripePriceId({
        planId,
        interval: payload.billingInterval,
    });

    if (!priceId) {
        throw new Error("Stripe price configuration not found.");
    }

    const attemptId = `reg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

    await prisma.$executeRawUnsafe(
        `
        INSERT INTO "RegistrationCheckoutAttempt"
            ("id", "email", "nomEntreprise", "representativeName", "telephone", "siret", "ville", "pays",
             "expertType", "planId", "billingInterval", "promoCode", "payloadJson", "status")
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb, 'PENDING_PAYMENT')
        `,
        attemptId,
        payload.email,
        payload.nomEntreprise,
        payload.representativeName,
        payload.telephone || null,
        payload.siret || null,
        payload.ville || null,
        payload.pays || null,
        payload.expertType,
        planId,
        payload.billingInterval,
        payload.promoCode || null,
        JSON.stringify(payload)
    );

    let commercialId: string | null = null;
    let canonicalPromoCode = payload.promoCode || "";
    let discountPercent: 0 | 5 | 10 = 0;
    let stripePromotionCodeId: string | null = null;

    if (payload.promoCode) {
        const resolved = await resolveCommercialPromoCode(payload.promoCode).catch(() => null);
        if (resolved) {
            commercialId = resolved.commercial.id;
            canonicalPromoCode = resolved.canonicalCode;
            discountPercent = resolved.discountPercent;
        }
        if (!discountPercent) {
            try {
                const promoList = await stripe.promotionCodes.list({
                    code: payload.promoCode,
                    active: true,
                    limit: 1,
                });
                if (promoList.data.length > 0) {
                    stripePromotionCodeId = promoList.data[0].id;
                }
            } catch (promoErr) {
                console.warn("[StripePromoLookup] Could not lookup promo code:", promoErr);
            }
        }
    }

    const stripeLocaleMap: Record<Locale, Stripe.Checkout.SessionCreateParams.Locale> = {
        en: "en",
        de: "de",
        fi: "fi",
        es: "es",
        it: "it",
        ar: "auto",
    };

    const cleanBase = baseUrl.replace(/\/$/, "");
    const loc = payload.locale || DEFAULT_LOCALE;

    try {
        const sessionParams: Stripe.Checkout.SessionCreateParams = {
            mode: "subscription",
            payment_method_types: ["card"],
            customer_email: payload.email,
            locale: stripeLocaleMap[loc] || "auto",
            line_items: [{ price: priceId, quantity: 1 }],
            metadata: {
                registrationAttemptId: attemptId,
                expertType: payload.expertType,
                planId,
                locale: loc,
                platform: "ductedexpert",
                commercialId: commercialId || "",
                promoCode: canonicalPromoCode || "",
                discountPercent: String(discountPercent),
                email: payload.email,
                nomEntreprise: payload.nomEntreprise.slice(0, 120),
            },
            subscription_data: {
                metadata: {
                    registrationAttemptId: attemptId,
                    locale: loc,
                    platform: "ductedexpert",
                    email: payload.email,
                    nomEntreprise: payload.nomEntreprise.slice(0, 120),
                    commercialId: commercialId || "",
                    promoCode: canonicalPromoCode || "",
                    discountPercent: String(discountPercent),
                },
            },
            automatic_tax: { enabled: true },
            success_url: `${cleanBase}/${loc}/inscription/paiement/succes?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${cleanBase}/${loc}/inscription?payment_canceled=1&attempt_id=${encodeURIComponent(attemptId)}`,
        };

        if (discountPercent === 5 || discountPercent === 10) {
            const couponId = await ensureStripeCommercialCoupon(
                stripe,
                discountPercent,
                payload.billingInterval === "monthly" ? "monthly" : "yearly"
            );
            sessionParams.discounts = [{ coupon: couponId }];
        } else if (stripePromotionCodeId) {
            sessionParams.discounts = [{ promotion_code: stripePromotionCodeId }];
        } else {
            sessionParams.allow_promotion_codes = true;
        }

        const session = await stripe.checkout.sessions.create(sessionParams);
        if (!session.url) {
            throw new Error("Stripe did not return a checkout URL.");
        }

        await prisma.$executeRawUnsafe(
            `
            UPDATE "RegistrationCheckoutAttempt"
            SET "stripeSessionId" = $1, "updatedAt" = NOW()
            WHERE "id" = $2
            `,
            session.id,
            attemptId
        );

        return { checkoutUrl: session.url, attemptId, sessionId: session.id };
    } catch (stripeErr: any) {
        const errMsg = stripeErr?.message || "Stripe session creation error";
        await recordRegistrationPaymentFailure({
            attemptId,
            status: "PAYMENT_FAILED",
            errorMessage: `Stripe Checkout Error: ${errMsg}`,
        });
        throw stripeErr;
    }
}

export async function getRegistrationAttemptById(attemptId: string): Promise<RegistrationAttemptRow | null> {
    await ensureRegistrationAttemptTable();
    const rows = await prisma.$queryRawUnsafe<RegistrationAttemptRow[]>(
        `SELECT * FROM "RegistrationCheckoutAttempt" WHERE "id" = $1 LIMIT 1`,
        attemptId
    );
    return rows[0] || null;
}

export async function getRegistrationAttemptBySessionId(sessionId: string): Promise<RegistrationAttemptRow | null> {
    await ensureRegistrationAttemptTable();
    const rows = await prisma.$queryRawUnsafe<RegistrationAttemptRow[]>(
        `SELECT * FROM "RegistrationCheckoutAttempt" WHERE "stripeSessionId" = $1 LIMIT 1`,
        sessionId
    );
    return rows[0] || null;
}

export async function recordRegistrationPaymentFailure(params: {
    attemptId?: string | null;
    stripeSessionId?: string | null;
    email?: string | null;
    status: "PAYMENT_FAILED" | "CANCELED" | "EXPIRED";
    errorMessage: string;
}): Promise<void> {
    await ensureRegistrationAttemptTable();
    const { attemptId, stripeSessionId, email, status, errorMessage } = params;

    let target: RegistrationAttemptRow | null = null;
    if (attemptId) target = await getRegistrationAttemptById(attemptId);
    if (!target && stripeSessionId) target = await getRegistrationAttemptBySessionId(stripeSessionId);
    if (!target && email) {
        const rows = await prisma.$queryRawUnsafe<RegistrationAttemptRow[]>(
            `
            SELECT * FROM "RegistrationCheckoutAttempt"
            WHERE LOWER("email") = LOWER($1)
              AND "status" IN ('PENDING_PAYMENT', 'PAYMENT_FAILED')
            ORDER BY "createdAt" DESC
            LIMIT 1
            `,
            email.trim()
        );
        target = rows[0] || null;
    }

    if (!target || target.status === "COMPLETED") return;

    const nextStatus =
        target.status === "PAYMENT_FAILED" && (status === "CANCELED" || status === "EXPIRED")
            ? "PAYMENT_FAILED"
            : status;

    const nextError =
        target.status === "PAYMENT_FAILED" && target.errorMessage && status !== "PAYMENT_FAILED"
            ? target.errorMessage
            : errorMessage.slice(0, 500);

    await prisma.$executeRawUnsafe(
        `
        UPDATE "RegistrationCheckoutAttempt"
        SET "status" = $1,
            "errorMessage" = $2,
            "adminResolved" = FALSE,
            "updatedAt" = NOW()
        WHERE "id" = $3 AND "status" <> 'COMPLETED'
        `,
        nextStatus,
        nextError,
        target.id
    );
}

export async function completePaidRegistrationFromSession(session: Stripe.Checkout.Session): Promise<{
    user: { id: string; email: string; role: string };
    expert: { id: string; slug: string; nom_entreprise: string; expert_type: string; status: string };
    locale: Locale;
} | null> {
    await ensureRegistrationAttemptTable();

    const attemptId = session.metadata?.registrationAttemptId;
    let attempt: RegistrationAttemptRow | null = null;

    if (attemptId) attempt = await getRegistrationAttemptById(attemptId);
    if (!attempt && session.id) attempt = await getRegistrationAttemptBySessionId(session.id);
    if (!attempt) return null;

    const payload: StoredRegistrationPayload =
        typeof attempt.payloadJson === "string"
            ? JSON.parse(attempt.payloadJson)
            : (attempt.payloadJson as StoredRegistrationPayload);

    const locale: Locale = isValidLocale(payload.locale)
        ? payload.locale
        : isValidLocale(session.metadata?.locale)
          ? (session.metadata!.locale as Locale)
          : DEFAULT_LOCALE;

    const stripeCustomerId =
        typeof session.customer === "string" ? session.customer : session.customer?.id || null;

    const subscriptionId =
        typeof session.subscription === "string" ? session.subscription : session.subscription?.id || null;

    let stripePlanPriceId: string | null = null;
    let currentPeriodEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    if (subscriptionId) {
        try {
            const sub = await stripe.subscriptions.retrieve(subscriptionId);
            stripePlanPriceId = sub.items.data[0]?.price?.id ?? null;
            if ((sub as any).current_period_end) {
                currentPeriodEnd = new Date((sub as any).current_period_end * 1000);
            }
        } catch (err) {
            console.warn("[DuctedCompletePaidRegistration] Could not retrieve Stripe subscription:", err);
        }
    }

    const created = await createUserAndExpertFromPayload(payload, {
        stripePaid: {
            stripeCustomerId,
            stripeSubscriptionId: subscriptionId,
            stripePlanPriceId,
            currentPeriodEnd,
        },
    });

    if (created.alreadyExisted && (stripeCustomerId || subscriptionId)) {
        if (stripeCustomerId) {
            await prisma.expert
                .update({
                    where: { id: created.expert.id },
                    data: { stripeCustomerId, status: "active" },
                })
                .catch(() => {});
        }
        if (subscriptionId) {
            await prisma.subscription
                .upsert({
                    where: { stripeId: subscriptionId },
                    update: {
                        status: "active",
                        planId: stripePlanPriceId || "",
                        currentPeriodEnd,
                    },
                    create: {
                        expertId: created.expert.id,
                        stripeId: subscriptionId,
                        status: "active",
                        planId: stripePlanPriceId || "",
                        currentPeriodEnd,
                    },
                })
                .catch(() => {});
        }
    }

    const invoiceId = typeof session.invoice === "string" ? session.invoice : session.invoice?.id || null;
    if (invoiceId) {
        try {
            const inv = await stripe.invoices.retrieve(invoiceId);
            if (inv && inv.status === "paid") {
                await prisma.invoice.upsert({
                    where: { stripeId: inv.id },
                    update: {
                        amount: inv.total,
                        status: "paid",
                        pdfUrl: inv.hosted_invoice_url || inv.invoice_pdf,
                    },
                    create: {
                        expertId: created.expert.id,
                        stripeId: inv.id,
                        amount: inv.total,
                        status: "paid",
                        pdfUrl: inv.hosted_invoice_url || inv.invoice_pdf,
                    },
                });
            }
        } catch {
            // Non-blocking
        }
    }

    const transitionedCount = await prisma.$executeRawUnsafe(
        `
        UPDATE "RegistrationCheckoutAttempt"
        SET "status" = 'COMPLETED',
            "stripeSessionId" = COALESCE("stripeSessionId", $1),
            "stripeCustomerId" = COALESCE($2, "stripeCustomerId"),
            "createdUserId" = $3,
            "createdExpertId" = $4,
            "adminResolved" = TRUE,
            "updatedAt" = NOW()
        WHERE "id" = $5 AND "status" <> 'COMPLETED'
        `,
        session.id,
        stripeCustomerId,
        created.user.id,
        created.expert.id,
        attempt.id
    );

    await prisma
        .$executeRawUnsafe(
            `
            UPDATE "RegistrationCheckoutAttempt"
            SET "adminResolved" = TRUE, "updatedAt" = NOW()
            WHERE LOWER("email") = LOWER($1) AND "id" <> $2
            `,
            payload.email,
            attempt.id
        )
        .catch(() => {});

    if (Number(transitionedCount) > 0 && !created.alreadyExisted) {
        await sendRegistrationConfirmationEmail({
            to: payload.email,
            nomEntreprise: payload.nomEntreprise,
            representativeName: payload.representativeName,
            expertType: payload.expertType,
            locale,
            paidActivated: true,
        });
    }

    return {
        user: created.user,
        expert: created.expert,
        locale,
    };
}
