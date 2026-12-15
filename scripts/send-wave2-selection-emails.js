/**
 * Campagne officielle Vague 2 — Belgique (32 FR), Finlande (25 FI), Canada Francophone (53 FR), Canada Anglophone (23 EN), USA (100 EN)
 *
 * Modes d'utilisation :
 *   1. Générer uniquement les 5 aperçus HTML locaux :
 *      node --env-file=.env.local scripts/send-wave2-selection-emails.js --preview
 *
 *   2. Envoyer UNIQUEMENT les 5 emails de TEST nominatifs (BE, FI+FR, CA_FR, CA_EN+FR, US+FR) à contact@gainable.fr :
 *      node --env-file=.env.local scripts/send-wave2-selection-emails.js --test=contact@gainable.fr
 *
 *   3. Programmer ou envoyer aux entreprises (UNIQUEMENT après GO explicite) :
 *      node --env-file=.env.local scripts/send-wave2-selection-emails.js --cohort=ALL --schedule="2026-12-16T14:00:00+01:00"
 *      node --env-file=.env.local scripts/send-wave2-selection-emails.js --cohort=BE --send-now
 */

const fs = require("fs");
const path = require("path");

const GAINABLE_NM = "C:/Users/gmaro/.gemini/antigravity/scratch/gainable-fr/node_modules";
const { Resend } = require(fs.existsSync(path.join(__dirname, "..", "node_modules", "resend"))
    ? "resend"
    : path.join(GAINABLE_NM, "resend"));

const outreachApiKey = process.env.RESEND_OUTREACH_API_KEY;
const resend = new Resend(outreachApiKey || process.env.RESEND_API_KEY);

const MANIFEST_PATH = path.resolve(__dirname, "..", "scratch", "wave2-233-onboarding-manifest.json");
const SEND_LOG_PATH = path.resolve(__dirname, "..", "scratch", "wave2-233-send-log.json");
const PREVIEW_DIR = path.resolve(__dirname, "..", "emails_marketing");

const THUMB_FR =
    "https://mppxucdjziuaovdfeknj.supabase.co/storage/v1/object/public/gainable-assets/uploads/email-video-thumb-fr-w2.jpg";
const THUMB_FI =
    "https://mppxucdjziuaovdfeknj.supabase.co/storage/v1/object/public/gainable-assets/uploads/email-video-thumb-fi-w2.jpg";
const THUMB_EN =
    "https://mppxucdjziuaovdfeknj.supabase.co/storage/v1/object/public/gainable-assets/uploads/email-video-thumb-en-w2.jpg";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getCopyByCohort(cohortKey, item) {
    const company = escapeHtml(item.companyName);
    const city = escapeHtml(item.city || "");
    const email = escapeHtml(item.email);
    const phone = escapeHtml(item.phone || "");
    const websiteDisplay = item.websiteUrl
        ? escapeHtml(item.websiteUrl.replace(/^https?:\/\//i, "").replace(/\/$/, ""))
        : "";
    const websiteHref = item.websiteUrl ? escapeHtml(item.websiteUrl) : "https://www.ductedexpert.com";
    const profileUrl = item.profileUrl;

    // 1. BELGIQUE FRANCOPHONE (32) — Gainable.fr (en français)
    if (cohortKey === "BE") {
        const activateUrl = `https://www.gainable.fr/auth/reset-password?email=${encodeURIComponent(item.email || "")}`;
        return {
            lang: "fr",
            isFrenchNative: true,
            brandName: "Gainable",
            headerLogoUrl: "https://www.gainable.fr/gainable-fr-logo-officiel-climatisation.png",
            headerHomeUrl: "https://www.gainable.fr",
            headerSubtitle: "La plateforme des experts — Climatisation, Pompe à Chaleur & HVAC en Belgique",
            subject: `Gainable — Votre vitrine professionnelle ${item.companyName} est en ligne`,
            greeting: `Bonjour l'équipe ${company},`,
            p1: `Dans le cadre du développement en Belgique de <strong><a href="https://www.gainable.fr" target="_blank" style="color:#1F2D3D;text-decoration:underline;">Gainable</a></strong>, plateforme spécialisée dans la mise en relation directe en climatisation, pompe à chaleur et génie climatique (HVAC), nous avons souhaité intégrer votre entreprise parmi les <strong>32 premiers professionnels belges référencés</strong> au vu de la qualité de vos retours clients.`,
            p2: `Votre vitrine professionnelle est dès à présent disponible sur notre plateforme :`,
            cardWebLabel: "Site web lié :",
            cardPhoneLabel: "Contact direct :",
            cardViewLink: "Consulter notre vitrine en ligne →",
            videoThumbUrl: THUMB_FR,
            videoPageUrl: "https://www.gainable.fr/pourquoi-gainable",
            videoAlt: "Découvrir la plateforme Gainable en vidéo",
            freeTitle: "Un accès professionnel intégralement offert",
            freeText: `En tant qu'entreprise sélectionnée, vous bénéficiez <strong>gratuitement</strong> de l'ensemble des fonctionnalités de votre espace professionnel, <strong>sans aucune adhésion, sans engagement et sans carte bancaire</strong>.`,
            benefitsTitle: "Vos avantages exclusifs :",
            benefits: [
                `Publication de <strong>jusqu'à 120 articles web</strong> optimisés pour le référencement naturel sur Google.`,
                `Réception directe des <strong>demandes de devis et des appels clients, sans commission</strong>.`,
                `Mise en valeur de vos réalisations, de votre logo officiel et de votre savoir-faire.`,
                `Visibilité auprès des particuliers et des professionnels de votre région (${city}).`,
                `Lien direct vers votre site internet (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) et vos réseaux sociaux.`,
            ],
            certBoxHtml: `<strong>🏅 Label Expert Vérifié :</strong> Si vous souhaitez afficher gratuitement le Label de Certification Officiel sur votre vitrine, il vous suffit de nous adresser un simple email à <a href="mailto:contact@gainable.fr?subject=Label%20Certification%20Belgique%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
            inviteText: `Nous vous invitons à personnaliser votre vitrine afin de présenter votre expertise et vos réalisations à nos visiteurs (connexion avec votre adresse <strong>${email}</strong>).`,
            ctaButton: "Activer mon espace professionnel",
            closingText: `Nous sommes heureux de vous compter parmi les premières entreprises belges référencées sur <strong>Gainable</strong>.`,
            signOff: "Bien cordialement,",
            teamName: "L'équipe Gainable",
            teamTagline: "La plateforme des experts",
            siteDisplay: "www.gainable.fr",
            legalFooter: `Votre fiche a été créée à partir d'informations professionnelles accessibles au public. Vous pouvez demander gratuitement sa modification, sa suppression ou la désactivation des demandes de devis en nous contactant à contact@gainable.fr.`,
            profileUrl,
            activateUrl,
            websiteDisplay,
            websiteHref,
            frenchTranslation: null,
        };
    }

    // 2. CANADA FRANCOPHONE (53) — Gainable.fr (en français adapté au Québec/Canada)
    if (cohortKey === "CA_FR") {
        const activateUrl = `https://www.gainable.fr/auth/reset-password?email=${encodeURIComponent(item.email || "")}`;
        return {
            lang: "fr",
            isFrenchNative: true,
            brandName: "Gainable",
            headerLogoUrl: "https://www.gainable.fr/gainable-fr-logo-officiel-climatisation.png",
            headerHomeUrl: "https://www.gainable.fr",
            headerSubtitle: "La plateforme des experts — Climatisation, Thermopompe & CVAC au Canada",
            subject: `Gainable — Votre vitrine professionnelle ${item.companyName} est en ligne`,
            greeting: `Bonjour l'équipe ${company},`,
            p1: `Dans le cadre du déploiement au Québec et au Canada francophone de <strong><a href="https://www.gainable.fr" target="_blank" style="color:#1F2D3D;text-decoration:underline;">Gainable</a></strong>, plateforme spécialisée dans la mise en relation directe en climatisation, thermopompe, chauffage et génie climatique (CVAC), nous avons souhaité intégrer votre entreprise parmi les <strong>53 premiers professionnels francophones sélectionnés</strong> au vu de l'excellence de vos avis clients.`,
            p2: `Votre vitrine professionnelle est dès à présent disponible sur notre plateforme :`,
            cardWebLabel: "Site web lié :",
            cardPhoneLabel: "Contact direct :",
            cardViewLink: "Consulter notre vitrine en ligne →",
            videoThumbUrl: THUMB_FR,
            videoPageUrl: "https://www.gainable.fr/pourquoi-gainable",
            videoAlt: "Découvrir la plateforme Gainable en vidéo",
            freeTitle: "Un accès professionnel intégralement offert",
            freeText: `En tant qu'entreprise sélectionnée, vous bénéficiez <strong>gratuitement</strong> de l'ensemble des fonctionnalités de votre espace professionnel, <strong>sans aucune adhésion, sans engagement et sans carte de crédit</strong>.`,
            benefitsTitle: "Vos avantages exclusifs :",
            benefits: [
                `Publication de <strong>jusqu'à 120 articles web</strong> optimisés pour votre référencement naturel sur Google.`,
                `Réception directe des <strong>demandes de soumission et des appels clients, sans commission</strong>.`,
                `Mise en valeur de vos réalisations, de votre logo officiel et de votre expertise.`,
                `Visibilité auprès des propriétaires résidentiels et commerciaux de votre secteur (${city}).`,
                `Lien direct vers votre site internet (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) et vos réseaux sociaux.`,
            ],
            certBoxHtml: `<strong>🏅 Sceau de Certification Officiel :</strong> Pour activer gratuitement le Label de Certification Officiel sur votre vitrine, envoyez-nous simplement un courriel à <a href="mailto:contact@gainable.fr?subject=Certification%20Canada%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
            inviteText: `Nous vous invitons à personnaliser votre vitrine afin de présenter votre savoir-faire et vos réalisations à nos visiteurs (connexion avec votre courriel <strong>${email}</strong>).`,
            ctaButton: "Activer mon espace professionnel",
            closingText: `Nous sommes heureux de vous compter parmi les premières entreprises québécoises et canadiennes référencées sur <strong>Gainable</strong>.`,
            signOff: "Bien cordialement,",
            teamName: "L'équipe Gainable",
            teamTagline: "La plateforme des experts",
            siteDisplay: "www.gainable.fr",
            legalFooter: `Votre fiche a été créée à partir d'informations professionnelles accessibles au public. Vous pouvez demander gratuitement sa modification, sa suppression ou la désactivation des demandes de soumission en nous contactant à contact@gainable.fr.`,
            profileUrl,
            activateUrl,
            websiteDisplay,
            websiteHref,
            frenchTranslation: null,
        };
    }

    // 3. FINLANDE (25) — DuctedExpert.com/fi (en finnois + copie française)
    if (cohortKey === "FI") {
        const activateUrl = `https://www.ductedexpert.com/fi/auth/reset-password?email=${encodeURIComponent(item.email || "")}`;
        const videoPageUrl = "https://www.ductedexpert.com/fi/miksi-ducted-expert?v=presentation";
        return {
            lang: "fi",
            isFrenchNative: false,
            brandName: "DuctedExpert.com",
            headerLogoUrl: "https://www.ductedexpert.com/ductedexpert-logo.png",
            headerHomeUrl: "https://www.ductedexpert.com/fi",
            headerSubtitle: "Asiantuntijoiden verkosto — Ilmalämpöpumput, Kanavailmastointi & LVI",
            subject: `DuctedExpert.com — Yritysprofiilinne ${item.companyName} on nyt julkaistu`,
            greeting: `Hei ${company} -tiimi,`,
            p1: `Laajentaessamme <strong><a href="https://www.ductedexpert.com/fi" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong>-palvelua Suomessa – ilmastointiin, lämpöpumppuihin ja LVI-tekniikkaan erikoistunutta suoraa asiantuntija-alustaa – olemme valinneet yrityksenne <strong>25 ensimmäisen suomalaisen LVI-ammattilaisen joukkoon</strong> erinomaisten asiakasarvostelujenne perusteella.`,
            p2: `Yrityksenne esittelysivu on nyt avoinna alustallamme:`,
            cardWebLabel: "Linkitetty verkkosivusto:",
            cardPhoneLabel: "Suora puhelinnumero:",
            cardViewLink: "Katso julkinen yritysprofiilimme →",
            videoThumbUrl: THUMB_FI,
            videoPageUrl,
            videoAlt: "Katso DuctedExpert.com-esittelyvideo suomeksi",
            freeTitle: "Täysin maksuton ammattilaistili — ilman jäsenmaksua tai sitoutumista",
            freeText: `Valittuna alan huippuyrityksenä saatte käyttöönne ammattilaistilin kaikki ominaisuudet <strong>täysin veloituksetta – ilman liittymismaksua, ilman sitoutumista ja ilman maksukorttia</strong>.`,
            benefitsTitle: "Etunne alustalla:",
            benefits: [
                `Hakukoneoptimoitujen (SEO) artikkelien julkaisu Google-näkyvyyden vahvistamiseksi.`,
                `Suorat tarjouspyynnöt ja puhelut asiakkailta <strong>ilman välityspalkkiota (0 % komissio)</strong>.`,
                `Referenssikohteiden, virallisen logonne ja erityisosaamisenne esittely.`,
                `Kohdennettu näkyvyys alueenne (${city}) kotitalouksille ja yritysasiakkaille.`,
                `Suora linkki verkkosivustollenne (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) ja sosiaalisen median kanaviinne.`,
            ],
            certBoxHtml: `<strong>🏅 Virallinen Sertifiointimerkki:</strong> Jos haluatte aktivoida maksuttoman virallisen DuctedExpert-sertifiointimerkin profiiliinne, lähettäkää lyhyt sähköposti osoitteeseen <a href="mailto:contact@gainable.fr?subject=Certification%20Finland%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
            inviteText: `Voitte halutessanne muokata profiilianne ja lisätä kuvia toteutuksistanne kirjautumalla osoitteella <strong>${email}</strong>.`,
            ctaButton: "Aktivoi ammattilaistilini",
            closingText: `Olemme iloisia saadessamme yrityksenne mukaan ensimmäisten suomalaisten asiantuntijoiden joukkoon <strong>DuctedExpert.com</strong>-alustalle.`,
            signOff: "Ystävällisin terveisin,",
            teamName: "DuctedExpert.com-tiimi",
            teamTagline: "LVI- ja ilmastointiasiantuntijoiden alusta",
            siteDisplay: "www.ductedexpert.com",
            legalFooter: `Yritysprofiilinne on luotu julkisesti saatavilla olevien yritystietojen pohjalta. Voitte milloin tahansa pyytää maksutta tietojen muokkaamista, profiilin poistamista tai tarjouspyyntöjen poiskytkemistä ottamalla yhteyttä: contact@gainable.fr.`,
            profileUrl,
            activateUrl,
            websiteDisplay,
            websiteHref,
            frenchTranslation: {
                countryTitle: "Finlande (FI — Finnois)",
                subjectFr: `DuctedExpert.com — Votre vitrine professionnelle ${item.companyName} est en ligne`,
                greetingFr: `Bonjour l'équipe ${company},`,
                p1Fr: `Dans le cadre du déploiement en Finlande de <strong>DuctedExpert.com</strong>, plateforme spécialisée dans la mise en relation directe en climatisation, pompes à chaleur et génie climatique (LVI), nous avons souhaité intégrer votre entreprise parmi les <strong>25 premiers professionnels finlandais référencés</strong> au vu de vos excellents retours clients.`,
                p2Fr: `Votre vitrine professionnelle est dès à présent disponible (avec votre descriptif réel paraphrasé, votre logo officiel, le lien direct vers <strong>${websiteDisplay}</strong> et votre numéro <strong>${phone}</strong>).`,
                videoNoteFr: `🎬 Vidéo de présentation incluse en finnois : ${videoPageUrl}`,
                freeTitleFr: `Un accès professionnel intégralement offert`,
                freeBodyFr: `En tant qu'entreprise sélectionnée, vous bénéficiez gratuitement de l'ensemble des fonctionnalités de votre espace professionnel, sans aucune adhésion, sans engagement et sans carte bancaire.`,
                benefitsFr: [
                    `Publication d'articles web optimisés pour le référencement Google.`,
                    `Réception directe des demandes de devis et appels clients, sans commission (0 %).`,
                    `Mise en valeur de vos réalisations, de votre logo officiel et de votre savoir-faire.`,
                    `Visibilité auprès des particuliers et professionnels de votre région (${city}).`,
                    `Lien direct vers votre site internet et vos réseaux sociaux.`,
                ],
                certNoteFr: `🏅 <strong>Label de Certification Officiel :</strong> pour activer le Label sur votre fiche, envoyez simplement un email à <strong>contact@gainable.fr</strong>.`,
                legalFr: `Votre fiche a été créée à partir d'informations professionnelles accessibles au public. Vous pouvez demander gratuitement sa modification, sa suppression ou la désactivation des demandes de devis en nous contactant.`,
            },
        };
    }

    // 4 & 5. CANADA ANGLOPHONE (23) & USA (100) — DuctedExpert.com/en (en anglais + copie française)
    const isCanadaEn = cohortKey === "CA_EN";
    const countLabel = isCanadaEn ? "23" : "100";
    const countryEn = isCanadaEn ? "in Canada" : "across the United States";
    const countryFr = isCanadaEn ? "au Canada anglophone" : "aux États-Unis";
    const cohortTitleFr = isCanadaEn ? "Canada Anglophone (CA — Anglais)" : "États-Unis (US — Anglais)";
    const activateUrl = `https://www.ductedexpert.com/en/auth/reset-password?email=${encodeURIComponent(item.email || "")}`;
    const videoPageUrl = "https://www.ductedexpert.com/en/why-ducted-expert?v=presentation";

    return {
        lang: "en",
        isFrenchNative: false,
        brandName: "DuctedExpert.com",
        headerLogoUrl: "https://www.ductedexpert.com/ductedexpert-logo.png",
        headerHomeUrl: "https://www.ductedexpert.com/en",
        headerSubtitle: "The Specialist Platform — Ducted Air Conditioning, Heat Pumps & HVAC",
        subject: `DuctedExpert.com — Your ${item.companyName} professional showcase is now live`,
        greeting: `Hello ${company} team,`,
        p1: `As part of the expansion of <strong><a href="https://www.ductedexpert.com/en" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong> ${countryEn} — the dedicated platform connecting property owners and businesses directly with qualified HVAC, air conditioning, and heat pump contractors — we have selected your company among the <strong>first ${countLabel} featured HVAC specialists</strong> based on your outstanding customer reviews.`,
        p2: `Your professional company showcase is now live on our platform:`,
        cardWebLabel: "Linked website:",
        cardPhoneLabel: "Direct phone:",
        cardViewLink: "View our live showcase →",
        videoThumbUrl: THUMB_EN,
        videoPageUrl,
        videoAlt: "Watch the DuctedExpert.com 1-minute presentation video",
        freeTitle: "Complimentary Full Pro Access — Zero Membership Fees",
        freeText: `As a selected HVAC company, you receive full access to your Pro Space <strong>100% free of charge — with no membership fee, no contract, and no credit card required</strong>.`,
        benefitsTitle: "Your exclusive benefits:",
        benefits: [
            `Publish SEO-optimized web articles to strengthen your local Google rankings.`,
            `Receive direct quote requests and customer phone calls with <strong>zero commission (0%)</strong>.`,
            `Showcase your completed installations, official logo, and technical specialties.`,
            `Targeted visibility with homeowners, architects, and commercial clients in ${city}.`,
            `Direct SEO link pointing to your official website (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) and social channels.`,
        ],
        certBoxHtml: `<strong>🏅 Official Certification Badge:</strong> To activate the complimentary Official Verified Certification Badge on your public profile, simply send a quick email to <a href="mailto:contact@gainable.fr?subject=Official%20Certification%20Badge%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
        inviteText: `We invite you to customize your showcase and upload project photos anytime by activating your Pro Space with <strong>${email}</strong>.`,
        ctaButton: "Activate my professional space",
        closingText: `We are delighted to welcome your company among the top featured HVAC professionals on <strong>DuctedExpert.com</strong>.`,
        signOff: "Best regards,",
        teamName: "The DuctedExpert.com Team",
        teamTagline: "The HVAC Experts Platform",
        siteDisplay: "www.ductedexpert.com",
        legalFooter: `Your listing was created from publicly available business information. You may request free updates, removal, or deactivation of quote inquiries at any time by contacting us at contact@gainable.fr.`,
        profileUrl,
        activateUrl,
        websiteDisplay,
        websiteHref,
        frenchTranslation: {
            countryTitle: cohortTitleFr,
            subjectFr: `DuctedExpert.com — Votre vitrine professionnelle ${item.companyName} est en ligne`,
            greetingFr: `Bonjour l'équipe ${company},`,
            p1Fr: `Dans le cadre du déploiement ${countryFr} de <strong>DuctedExpert.com</strong>, plateforme spécialisée dans la mise en relation directe en climatisation, pompes à chaleur et génie climatique (HVAC), nous avons sélectionné votre entreprise parmi les <strong>${countLabel} premiers spécialistes référencés</strong> au vu de vos excellents retours clients.`,
            p2Fr: `Votre vitrine professionnelle est dès à présent disponible (avec votre descriptif réel paraphrasé, votre logo officiel, le lien direct vers <strong>${websiteDisplay}</strong> et votre numéro <strong>${phone}</strong>).`,
            videoNoteFr: `🎬 Vidéo de présentation incluse en anglais : ${videoPageUrl}`,
            freeTitleFr: `Un accès professionnel intégralement offert`,
            freeBodyFr: `En tant qu'entreprise sélectionnée, vous bénéficiez gratuitement de l'ensemble des fonctionnalités de votre espace professionnel, sans aucune adhésion, sans engagement et sans carte bancaire.`,
            benefitsFr: [
                `Publication d'articles web optimisés pour votre référencement Google.`,
                `Réception directe des demandes de devis et appels clients, sans commission (0 %).`,
                `Mise en valeur de vos réalisations, de votre logo officiel et de votre expertise.`,
                `Visibilité ciblée auprès des clients résidentiels et commerciaux de ${city}.`,
                `Lien direct vers votre site internet et vos réseaux sociaux.`,
            ],
            certNoteFr: `🏅 <strong>Label de Certification Officiel :</strong> pour activer gratuitement le badge de certification sur votre vitrine, envoyez un simple email à <strong>contact@gainable.fr</strong>.`,
            legalFr: `Votre fiche a été créée à partir d'informations professionnelles accessibles au public. Vous pouvez demander gratuitement sa modification, sa suppression ou la désactivation des demandes de devis en nous contactant.`,
        },
    };
}

function buildEmailDocument(cohortKey, item, options = { includeFrenchTranslation: false }) {
    const c = getCopyByCohort(cohortKey, item);
    const company = escapeHtml(item.companyName);
    const city = escapeHtml(item.city || "");
    const phone = escapeHtml(item.phone || "");

    const logoCellHtml = item.logoUrl
        ? `
        <td width="86" valign="middle" style="padding-right:16px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:74px;height:74px;border-radius:10px;background-color:#ffffff;border:1px solid #e2e8f0;">
                <tr>
                    <td align="center" valign="middle" style="padding:6px;">
                        <img src="${escapeHtml(item.logoUrl)}" alt="${company}" width="62" style="max-width:62px;max-height:60px;width:auto;height:auto;display:block;margin:0 auto;border:0;" />
                    </td>
                </tr>
            </table>
        </td>`
        : "";

    const benefitsHtml = c.benefits.map((b) => `<li style="margin-bottom:6px;">${b}</li>`).join("");

    const frenchMirrorBlock =
        options.includeFrenchTranslation && !c.isFrenchNative && c.frenchTranslation
            ? `
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#fffbeb;border-radius:14px;overflow:hidden;border:2px dashed #D59B2B;margin-top:24px;">
            <tr>
                <td style="padding:22px 28px;font-size:14px;line-height:1.65;color:#1F2D3D;">
                    <p style="margin:0 0 8px 0;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#B88622;">
                        🇫🇷 Traduction française pour validation (${escapeHtml(c.frenchTranslation.countryTitle)}) — Retirée automatiquement lors de l'envoi réel
                    </p>
                    <p style="margin:0 0 10px 0;font-size:14px;font-weight:700;color:#1F2D3D;">
                        Objet : ${escapeHtml(c.frenchTranslation.subjectFr)}
                    </p>
                    <hr style="border:0;border-top:1px solid #fde68a;margin:12px 0;" />
                    <p style="margin:0 0 10px 0;font-weight:700;">${c.frenchTranslation.greetingFr}</p>
                    <p style="margin:0 0 10px 0;">${c.frenchTranslation.p1Fr}</p>
                    <p style="margin:0 0 10px 0;">${c.frenchTranslation.p2Fr}</p>
                    <p style="margin:0 0 10px 0;color:#92400e;font-weight:600;">${escapeHtml(c.frenchTranslation.videoNoteFr)}</p>
                    <p style="margin:0 0 6px 0;font-weight:800;">${escapeHtml(c.frenchTranslation.freeTitleFr)}</p>
                    <p style="margin:0 0 10px 0;">${escapeHtml(c.frenchTranslation.freeBodyFr)}</p>
                    <ul style="margin:0 0 12px 18px;padding:0;">
                        ${c.frenchTranslation.benefitsFr.map((b) => `<li style="margin-bottom:4px;">${escapeHtml(b)}</li>`).join("")}
                    </ul>
                    <p style="margin:0 0 10px 0;">${c.frenchTranslation.certNoteFr}</p>
                    <p style="margin:0;font-size:12px;color:#64748b;"><em>Pied de page légal : ${escapeHtml(c.frenchTranslation.legalFr)}</em></p>
                </td>
            </tr>
        </table>`
            : "";

    const html = `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(c.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1F2D3D;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6f9;padding:28px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(31,45,61,0.06);">
                    
                    <!-- HEADER CLAIR -->
                    <tr>
                        <td align="center" style="background-color:#ffffff;padding:24px 28px 20px 28px;border-bottom:3px solid #D59B2B;">
                            <a href="${escapeHtml(c.headerHomeUrl)}" target="_blank" style="text-decoration:none;">
                                <img src="${escapeHtml(c.headerLogoUrl)}" alt="${escapeHtml(c.brandName)}" width="195" style="width:195px;height:auto;display:block;border:0;margin:0 auto;" />
                            </a>
                            <p style="margin:10px 0 0 0;font-size:11px;font-weight:800;letter-spacing:0.11em;text-transform:uppercase;color:#B88622;">
                                ${escapeHtml(c.headerSubtitle)}
                            </p>
                        </td>
                    </tr>

                    <!-- CORPS DU MESSAGE -->
                    <tr>
                        <td style="padding:32px 32px 28px 32px;font-size:15px;line-height:1.68;color:#334155;">
                            <p style="margin:0 0 16px 0;font-size:18px;font-weight:800;color:#1F2D3D;">
                                ${c.greeting}
                            </p>

                            <p style="margin:0 0 14px 0;">
                                ${c.p1}
                            </p>

                            <p style="margin:0 0 16px 0;font-weight:600;color:#1F2D3D;">
                                ${escapeHtml(c.p2)}
                            </p>

                            <!-- CARTE VITRINE NOMINATIVE AVEC LOGO OFFICIEL -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #D59B2B;border-radius:10px;margin:0 0 22px 0;">
                                <tr>
                                    <td style="padding:18px 20px;">
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                            <tr>
                                                ${logoCellHtml}
                                                <td valign="middle">
                                                    <div style="font-size:16px;font-weight:800;color:#1F2D3D;margin-bottom:4px;">
                                                        ${company} — ${city}
                                                    </div>
                                                    ${c.websiteDisplay ? `<div style="font-size:13px;color:#475569;margin-bottom:2px;">🌐 ${escapeHtml(c.cardWebLabel)} <a href="${c.websiteHref}" target="_blank" style="color:#1F2D3D;font-weight:600;text-decoration:underline;">${c.websiteDisplay}</a></div>` : ""}
                                                    ${phone ? `<div style="font-size:13px;color:#475569;margin-bottom:6px;">📞 ${escapeHtml(c.cardPhoneLabel)} <strong>${phone}</strong></div>` : ""}
                                                    <div>
                                                        <a href="${escapeHtml(c.profileUrl)}" target="_blank" style="font-size:13px;font-weight:700;color:#B88622;text-decoration:underline;">
                                                            ${escapeHtml(c.cardViewLink)}
                                                        </a>
                                                    </div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- VIDÉO DE PRÉSENTATION DANS LA LANGUE DU PAYS -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;">
                                <tr>
                                    <td align="center">
                                        <a href="${escapeHtml(c.videoPageUrl)}" target="_blank" style="text-decoration:none;display:block;">
                                            <img src="${escapeHtml(c.videoThumbUrl)}" alt="${escapeHtml(c.videoAlt)}" width="556" style="width:100%;max-width:556px;height:auto;border-radius:12px;border:2px solid #D59B2B;display:block;margin:0 auto;" />
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- ACCÈS OFFERT -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#fffdf7;border:1px solid #f3d999;border-radius:10px;margin:0 0 22px 0;">
                                <tr>
                                    <td style="padding:18px 22px;">
                                        <p style="margin:0 0 8px 0;font-size:16px;font-weight:800;color:#1F2D3D;">
                                            ${escapeHtml(c.freeTitle)}
                                        </p>
                                        <p style="margin:0;font-size:14px;line-height:1.65;color:#334155;">
                                            ${c.freeText}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 10px 0;font-size:15px;font-weight:800;color:#1F2D3D;">
                                ${escapeHtml(c.benefitsTitle)}
                            </p>
                            <ul style="margin:0 0 20px 18px;padding:0;color:#334155;font-size:14.5px;line-height:1.7;">
                                ${benefitsHtml}
                            </ul>

                            <!-- LABEL DE CERTIFICATION -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin:0 0 20px 0;">
                                <tr>
                                    <td style="padding:14px 18px;font-size:13.5px;line-height:1.6;color:#334155;">
                                        ${c.certBoxHtml}
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 22px 0;">
                                ${c.inviteText}
                            </p>

                            <!-- BOUTON D'ACTIVATION -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;">
                                <tr>
                                    <td align="center">
                                        <a href="${escapeHtml(c.activateUrl)}" target="_blank" style="display:inline-block;background-color:#D59B2B;color:#ffffff;font-size:15px;font-weight:800;text-decoration:none;padding:14px 28px;border-radius:9px;">
                                            ${escapeHtml(c.ctaButton)}
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 18px 0;">
                                ${c.closingText}
                            </p>

                            <p style="margin:0;font-size:14.5px;color:#334155;">
                                ${escapeHtml(c.signOff)}<br /><br />
                                <strong style="color:#1F2D3D;">${escapeHtml(c.teamName)}</strong><br />
                                <span style="color:#B88622;font-weight:600;">${escapeHtml(c.teamTagline)}</span><br />
                                <a href="${escapeHtml(c.headerHomeUrl)}" target="_blank" style="color:#64748b;text-decoration:none;font-size:13px;">${escapeHtml(c.siteDisplay)}</a> • <a href="mailto:contact@gainable.fr" style="color:#64748b;text-decoration:none;font-size:13px;">contact@gainable.fr</a>
                            </p>
                        </td>
                    </tr>

                    <!-- MENTION LÉGALE -->
                    <tr>
                        <td align="center" style="background-color:#f8fafc;padding:16px 26px;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.55;color:#64748b;">
                            ${escapeHtml(c.legalFooter)}
                        </td>
                    </tr>
                </table>

                ${frenchMirrorBlock}
            </td>
        </tr>
    </table>
</body>
</html>`;

    const text = `${item.companyName} (${item.city})\n\n${c.profileUrl}\n\n${c.videoPageUrl}\n\n${c.activateUrl}\n\ncontact@gainable.fr\n\n${c.legalFooter}`;
    return { subject: c.subject, html, text };
}

(async () => {
    if (!fs.existsSync(MANIFEST_PATH)) {
        console.error(`❌ Manifest introuvable : ${MANIFEST_PATH}`);
        process.exit(1);
    }

    const args = process.argv.slice(2);
    const testArg = (args.find((a) => a.startsWith("--test=")) || "").split("=")[1];
    const cohortArg = ((args.find((a) => a.startsWith("--cohort=")) || "").split("=")[1] || "ALL").toUpperCase();
    const scheduleArg = (args.find((a) => a.startsWith("--schedule=")) || "").split("=")[1];
    const staggerDateArg = (args.find((a) => a.startsWith("--stagger-date=")) || "").split("=")[1]; // e.g. 2026-12-16
    const sendNow = args.includes("--send-now");

    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    const cohortsOrder = ["BE", "FI", "CA_FR", "CA_EN", "US"];
    const byCohort = {};
    for (const k of cohortsOrder) {
        byCohort[k] = manifest.companies.filter((x) => x.cohortKey === k);
    }

    console.log(
        "📋 Manifest Vague 2 chargé :",
        Object.fromEntries(cohortsOrder.map((k) => [k, byCohort[k].length]))
    );

    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
    for (const k of cohortsOrder) {
        const sample = byCohort[k][0];
        if (!sample) continue;
        const previewMail = buildEmailDocument(k, sample, { includeFrenchTranslation: true });
        const previewPath = path.join(PREVIEW_DIR, `preview_selection_${k.toLowerCase()}_wave2.html`);
        fs.writeFileSync(previewPath, previewMail.html, "utf8");
        console.log(`👁️ Aperçu HTML [${k}] enregistré : ${previewPath}`);
    }

    if (testArg) {
        let gainableFrKey = null;
        try {
            const gEnv = fs.readFileSync("C:/Users/gmaro/.gemini/antigravity/scratch/gainable-fr/.env.local", "utf8");
            const m = gEnv.match(/^RESEND_API_KEY=["']?([^"'\r\n]+)/m);
            if (m) gainableFrKey = m[1].trim();
        } catch {}
        const isSelfGainableTest = testArg.trim().toLowerCase().endsWith("@gainable.fr") && Boolean(gainableFrKey);
        const testResend = isSelfGainableTest ? new Resend(gainableFrKey) : resend;

        const labels = {
            BE: "Belgique (32 — Français)",
            FI: "Finlande (25 — Finnois + Copie FR)",
            CA_FR: "Canada Francophone (53 — Français)",
            CA_EN: "Canada Anglophone (23 — Anglais + Copie FR)",
            US: "USA (100 — Anglais + Copie FR)",
        };

        const targets = cohortsOrder.filter((k) => cohortArg === "ALL" || cohortArg === k);
        for (const k of targets) {
            const sample = byCohort[k][0];
            if (!sample) continue;
            const mail = buildEmailDocument(k, sample, { includeFrenchTranslation: true });
            const isGainableBrand = k === "BE" || k === "CA_FR";
            const fromHeader = isSelfGainableTest
                ? `${isGainableBrand ? "Gainable" : "DuctedExpert.com"} <contact@gainable.fr>`
                : isGainableBrand
                  ? "Gainable <contact@gainable.be>"
                  : "DuctedExpert.com <contact@ductedexperts.com>";

            const res = await testResend.emails.send({
                from: fromHeader,
                replyTo: "contact@gainable.fr",
                to: [testArg.trim()],
                subject: `Aperçu ${labels[k]} — ${mail.subject}`,
                html: mail.html,
                text: mail.text,
            });
            if (res.error) {
                console.error(`❌ Erreur envoi test [${k}] : ${res.error.message}`);
            } else {
                console.log(`✅ Email de TEST [${k}] envoyé à ${testArg} (Resend ID: ${res.data?.id})`);
            }
            await sleep(1100);
        }
        return;
    }

    if (!sendNow && !scheduleArg && !staggerDateArg) {
        console.log("ℹ️ Mode APERÇU uniquement (aucun email envoyé aux 233 entreprises).");
        return;
    }

    const targetList = manifest.companies.filter((x) => cohortArg === "ALL" || x.cohortKey === cohortArg);
    const previousLog = fs.existsSync(SEND_LOG_PATH) ? JSON.parse(fs.readFileSync(SEND_LOG_PATH, "utf8")) : {};

    const gainableDomains = ["gainable.be", "gainable.eu", "gainables.ch"];
    const gainablePrefixes = ["contact", "reseau", "partenaires", "equipe"];
    const ductedDomains = ["ductedexperts.com", "hvac-vrv.com"];
    const ductedPrefixes = ["contact", "partners", "network", "team"];

    let sentCount = 0;
    let errorCount = 0;

    for (let i = 0; i < targetList.length; i++) {
        const item = targetList[i];
        const em = (item.email || "").trim().toLowerCase();
        if (!em || em.endsWith("@gainable.fr") || em.endsWith("@ductedexpert.com")) continue;
        if (previousLog[em]?.status === "sent" || previousLog[em]?.status === "scheduled") continue;

        const isGainableBrand = item.cohortKey === "BE" || item.cohortKey === "CA_FR";
        const doms = isGainableBrand ? gainableDomains : ductedDomains;
        const prefs = isGainableBrand ? gainablePrefixes : ductedPrefixes;
        const chosenDom = doms[i % doms.length];
        const chosenPref = prefs[Math.floor(i / doms.length) % prefs.length];
        const rotatingFrom = `${isGainableBrand ? "Gainable" : "DuctedExpert.com"} <${chosenPref}@${chosenDom}>`;

        const mail = buildEmailDocument(item.cohortKey, item, { includeFrenchTranslation: false });
        const payload = {
            from: rotatingFrom,
            replyTo: "contact@gainable.fr",
            to: [item.email.trim()],
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
        };
        let effectiveScheduledAt = scheduleArg || null;
        if (staggerDateArg) {
            // Compute per-cohort staggered window in CET (+01:00) so emails drip gently all day during local business hours:
            // FI (25): 10:00 -> 11:40 CET (1 email every 4 min)
            // BE (32): 10:02 -> 12:37 CET (1 email every ~4.8 min)
            // CA_FR (53): 14:00 -> 17:32 CET = 08:00 -> 11:32 Montreal (1 email every 4 min)
            // CA_EN (23): 15:02 -> 16:57 CET = 09:02 -> 10:57 Toronto (1 email every 5 min)
            // US (100): 15:30 -> 21:00 CET = 09:30 -> 15:00 EST / morning PST (1 email every 3.3 min)
            const cohortItems = byCohort[item.cohortKey] || [];
            const idxInCohort = Math.max(0, cohortItems.findIndex((x) => x.email === item.email));
            const windows = {
                FI: { startMin: 10 * 60, spanMin: 100 },
                BE: { startMin: 10 * 60 + 2, spanMin: 155 },
                CA_FR: { startMin: 14 * 60, spanMin: 212 },
                CA_EN: { startMin: 15 * 60 + 2, spanMin: 115 },
                US: { startMin: 15 * 60 + 30, spanMin: 330 },
            };
            const w = windows[item.cohortKey] || { startMin: 10 * 60, spanMin: 300 };
            const totalInCohort = Math.max(1, cohortItems.length - 1);
            const offsetMin = Math.round((idxInCohort / totalInCohort) * w.spanMin);
            const totalMin = w.startMin + offsetMin;
            const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
            const mm = String(totalMin % 60).padStart(2, "0");
            const ss = String((idxInCohort * 17) % 60).padStart(2, "0");
            effectiveScheduledAt = `${staggerDateArg}T${hh}:${mm}:${ss}+01:00`;
        }
        if (effectiveScheduledAt) payload.scheduledAt = effectiveScheduledAt;

        const res = await resend.emails.send(payload);
        if (res.error) {
            errorCount++;
            console.error(`[${i + 1}/${targetList.length}] ❌ ${em}: ${res.error.message}`);
            previousLog[em] = { status: "error", error: res.error.message, attemptedAt: new Date().toISOString() };
        } else {
            sentCount++;
            console.log(`[${i + 1}/${targetList.length}] ✅ [${item.cohortKey}] ${effectiveScheduledAt || "NOW"} | ${rotatingFrom} -> ${em} (${item.companyName}) [ID: ${res.data?.id}]`);
            previousLog[em] = {
                status: effectiveScheduledAt ? "scheduled" : "sent",
                scheduledAt: effectiveScheduledAt || null,
                cohortKey: item.cohortKey,
                from: rotatingFrom,
                resendId: res.data?.id,
                companyName: item.companyName,
                profileUrl: item.profileUrl,
                timestamp: new Date().toISOString(),
            };
        }
        fs.writeFileSync(SEND_LOG_PATH, JSON.stringify(previousLog, null, 2), "utf8");
        await sleep(1100);
    }

    console.log(`\n🎉 Terminé ! Envoyés/Programmés: ${sentCount} | Erreurs: ${errorCount}`);
})();
