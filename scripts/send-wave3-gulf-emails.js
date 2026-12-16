/**
 * Campagne officielle Vague 3 Golfe — Émirats Arabes Unis (AE 62), Arabie Saoudite (SA 73), Qatar (QA 55) = 190 sociétés
 * Email rédigé en ANGLAIS (English) + Vidéo de présentation en ARABE (Arabic) + expédition via DuctedExpert (@ductedexperts.com / @hvac-vrv.com).
 *
 * Modes d'utilisation :
 *   1. Générer uniquement les aperçus HTML locaux :
 *      node --env-file=.env.local scripts/send-wave3-gulf-emails.js --preview
 *
 *   2. Envoyer UNIQUEMENT les exemples de TEST (AE, SA, QA en anglais + vidéo arabe + copie FR) à contact@gainable.fr :
 *      node --env-file=.env.local scripts/send-wave3-gulf-emails.js --test=contact@gainable.fr
 *
 *   3. Programmer en étalé sur la journée (drip anti-spam) ou envoyer (UNIQUEMENT après GO explicite) :
 *      node --env-file=.env.local scripts/send-wave3-gulf-emails.js --cohort=ALL --stagger-date=2026-12-17
 */

const fs = require("fs");
const path = require("path");

const GAINABLE_NM = "C:/Users/gmaro/.gemini/antigravity/scratch/gainable-fr/node_modules";
const { Resend } = require(fs.existsSync(path.join(__dirname, "..", "node_modules", "resend"))
    ? "resend"
    : path.join(GAINABLE_NM, "resend"));

const outreachApiKey = process.env.RESEND_OUTREACH_API_KEY;
const resend = new Resend(outreachApiKey || process.env.RESEND_API_KEY);

const MANIFEST_PATH = path.resolve(__dirname, "..", "scratch", "wave3-gulf-190-onboarding-manifest.json");
const SEND_LOG_PATH = path.resolve(__dirname, "..", "scratch", "wave3-gulf-190-send-log.json");
const PREVIEW_DIR = path.resolve(__dirname, "..", "emails_marketing");

// Vidéo de présentation en ARABE (demandée explicitement avec l'email en anglais)
const THUMB_AR =
    "https://mppxucdjziuaovdfeknj.supabase.co/storage/v1/object/public/gainable-assets/uploads/email-video-thumb-ar-w3.jpg";
const VIDEO_URL_AR = "https://www.ductedexpert.com/ar/why-ducted-expert?v=presentation";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getGulfCopy(cohortKey, item) {
    const company = escapeHtml(item.companyName);
    const city = escapeHtml(item.city || "");
    const email = escapeHtml(item.email);
    const phone = escapeHtml(item.phone || "");
    const websiteDisplay = item.websiteUrl
        ? escapeHtml(item.websiteUrl.replace(/^https?:\/\//i, "").replace(/\/$/, ""))
        : "";
    const websiteHref = item.websiteUrl ? escapeHtml(item.websiteUrl) : "https://www.ductedexpert.com/en";
    const profileUrl = item.profileUrl || `https://www.ductedexpert.com/en/pro/${item.slug}`;
    const activateUrl = `https://www.ductedexpert.com/en/auth/reset-password?email=${encodeURIComponent(item.email || "")}`;

    const metaByCountry = {
        AE: {
            count: "62",
            countryEn: "in the United Arab Emirates",
            countryFr: "aux Émirats Arabes Unis",
            titleFr: "Émirats Arabes Unis (AE — Email Anglais + Vidéo Arabe)",
        },
        SA: {
            count: "73",
            countryEn: "in Saudi Arabia",
            countryFr: "en Arabie Saoudite",
            titleFr: "Arabie Saoudite (SA — Email Anglais + Vidéo Arabe)",
        },
        QA: {
            count: "55",
            countryEn: "in Qatar",
            countryFr: "au Qatar",
            titleFr: "Qatar (QA — Email Anglais + Vidéo Arabe)",
        },
    }[cohortKey] || {
        count: "62",
        countryEn: "in the Gulf region",
        countryFr: "dans la région du Golfe",
        titleFr: "Golfe (Email Anglais + Vidéo Arabe)",
    };

    return {
        lang: "en",
        brandName: "DuctedExpert.com",
        headerLogoUrl: "https://www.ductedexpert.com/ductedexpert-logo.png",
        headerHomeUrl: "https://www.ductedexpert.com/en",
        headerSubtitle: "The Specialist Network — Concealed Ducted A/C, VRF & MEP Engineering",
        subject: `DuctedExpert.com — Your ${item.companyName} professional showcase is now live`,
        greeting: `Hello ${company} team,`,
        p1: `As part of the expansion of <strong><a href="https://www.ductedexpert.com/en" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong> ${metaByCountry.countryEn} — the specialized platform connecting villa owners, developers, and consultants directly with qualified HVAC, concealed ducted air conditioning, VRF, and MEP contractors — we have selected your company among the <strong>first ${metaByCountry.count} featured HVAC specialists</strong> based on your strong customer reputation.`,
        p2: `Your professional company showcase is now live on our platform (available in both English and Arabic):`,
        cardWebLabel: "Linked website:",
        cardPhoneLabel: "Direct phone:",
        cardViewLink: "View our live showcase on DuctedExpert.com →",
        videoThumbUrl: THUMB_AR,
        videoPageUrl: VIDEO_URL_AR,
        videoAlt: "Watch the DuctedExpert.com presentation video in Arabic",
        videoCaption: "🎬 Click above to watch our 1-minute platform presentation video (in Arabic • بالعربية)",
        freeTitle: "Complimentary Full Pro Access — Zero Membership Fees",
        freeText: `As a selected HVAC &amp; MEP company ${metaByCountry.countryEn}, you receive full access to your Pro Space <strong>100% free of charge — with no membership fee, no commitment, and no credit card required</strong>.`,
        benefitsTitle: "Your exclusive benefits:",
        benefits: [
            `Publish up to <strong>120 SEO-optimized web articles</strong> to boost your visibility on Google.`,
            `Receive direct project inquiries, RFQs, and phone calls with <strong>zero commission (0%)</strong>.`,
            `Showcase your completed villa &amp; commercial projects, official logo, and MEP capabilities.`,
            `Targeted visibility with property owners, architects, and project managers in ${city}.`,
            `Direct SEO link pointing to your official website (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) and social channels.`,
        ],
        certBoxHtml: `<strong>🏅 Official Verified Certification Badge:</strong> To activate the complimentary Official Verified Certification Badge on your public profile, simply send a quick email to <a href="mailto:contact@gainable.fr?subject=Official%20Certification%20Badge%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
        inviteText: `We invite you to customize your showcase and add project references anytime by activating your Pro Space with <strong>${email}</strong>.`,
        ctaButton: "Activate my professional space",
        closingText: `We are delighted to welcome your company among the first featured HVAC &amp; MEP specialists ${metaByCountry.countryEn} on <strong>DuctedExpert.com</strong>.`,
        signOff: "Best regards,",
        teamName: "The DuctedExpert.com Team",
        teamTagline: "The Platform for HVAC & MEP Experts",
        siteDisplay: "www.ductedexpert.com",
        legalFooter: `Your listing was created from publicly available business information. You may request free updates, removal, or deactivation of project inquiries at any time by contacting us at contact@gainable.fr.`,
        profileUrl,
        activateUrl,
        websiteDisplay,
        websiteHref,
        frenchTranslation: {
            countryTitle: metaByCountry.titleFr,
            subjectFr: `DuctedExpert.com — Votre vitrine professionnelle ${item.companyName} est en ligne`,
            greetingFr: `Bonjour l'équipe ${company},`,
            p1Fr: `Dans le cadre du déploiement ${metaByCountry.countryFr} de <strong>DuctedExpert.com</strong>, plateforme spécialisée dans la mise en relation directe entre propriétaires de villas, promoteurs, bureaux d'études et entreprises qualifiées en climatisation gainable, VRF et génie climatique (MEP), nous avons sélectionné votre société parmi les <strong>${metaByCountry.count} premiers spécialistes référencés</strong> au vu de vos excellents retours clients.`,
            p2Fr: `Votre vitrine professionnelle est dès à présent disponible (en anglais et en arabe, avec le descriptif réel de votre activité, votre logo officiel, le lien direct vers <strong>${websiteDisplay}</strong> et votre numéro <strong>${phone}</strong>).`,
            videoNoteFr: `🎬 Vidéo de présentation incluse EN ARABE comme demandé : ${VIDEO_URL_AR}`,
            freeTitleFr: `Un accès professionnel intégralement offert`,
            freeBodyFr: `En tant qu'entreprise sélectionnée, vous bénéficiez gratuitement de l'ensemble des fonctionnalités de votre espace professionnel, sans aucune adhésion, sans engagement et sans carte bancaire.`,
            benefitsFr: [
                `Publication de jusqu'à 120 articles web optimisés pour le référencement Google.`,
                `Réception directe des demandes de devis et appels clients, sans commission (0 %).`,
                `Mise en valeur de vos projets résidentiels et tertiaires, de votre logo officiel et de votre expertise MEP.`,
                `Visibilité ciblée auprès des propriétaires et donneurs d'ordre à ${city}.`,
                `Lien direct vers votre site internet et vos réseaux sociaux.`,
            ],
            certNoteFr: `🏅 <strong>Label de Certification Officiel :</strong> pour activer gratuitement le badge de certification sur votre vitrine, envoyez un simple email à <strong>contact@gainable.fr</strong>.`,
            legalFr: `Votre fiche a été créée à partir d'informations professionnelles accessibles au public. Vous pouvez demander gratuitement sa modification, sa suppression ou la désactivation des demandes de devis en nous contactant.`,
        },
    };
}

function buildEmailDocument(cohortKey, item, options = { includeFrenchTranslation: false }) {
    const c = getGulfCopy(cohortKey, item);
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

    const frenchMirrorBlock = options.includeFrenchTranslation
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
                    <p style="margin:0 0 10px 0;color:#92400e;font-weight:700;">${escapeHtml(c.frenchTranslation.videoNoteFr)}</p>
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
<html lang="en">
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
                    
                    <!-- HEADER CLAIR DUCTEDEXPERT.COM -->
                    <tr>
                        <td align="center" style="background-color:#ffffff;padding:24px 28px 20px 28px;border-bottom:3px solid #D59B2B;">
                            <a href="${escapeHtml(c.headerHomeUrl)}" target="_blank" style="text-decoration:none;">
                                <img src="${escapeHtml(c.headerLogoUrl)}" alt="DuctedExpert.com" width="195" style="width:195px;height:auto;display:block;border:0;margin:0 auto;" />
                            </a>
                            <p style="margin:10px 0 0 0;font-size:11px;font-weight:800;letter-spacing:0.11em;text-transform:uppercase;color:#B88622;">
                                ${escapeHtml(c.headerSubtitle)}
                            </p>
                        </td>
                    </tr>

                    <!-- CORPS DU MESSAGE EN ANGLAIS -->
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

                            <!-- VIDÉO DE PRÉSENTATION EN ARABE -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;">
                                <tr>
                                    <td align="center">
                                        <a href="${escapeHtml(c.videoPageUrl)}" target="_blank" style="text-decoration:none;display:block;">
                                            <img src="${escapeHtml(c.videoThumbUrl)}" alt="${escapeHtml(c.videoAlt)}" width="556" style="width:100%;max-width:556px;height:auto;border-radius:12px;border:2px solid #D59B2B;display:block;margin:0 auto;" />
                                        </a>
                                        <p style="margin:8px 0 0 0;font-size:12.5px;color:#64748b;font-weight:600;">
                                            ${escapeHtml(c.videoCaption)}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- ACCÈS GRATUIT SANS ADHÉSION -->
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

                            <!-- BADGE DE CERTIFICATION -->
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
    const staggerDateArg = (args.find((a) => a.startsWith("--stagger-date=")) || "").split("=")[1];
    const sendNow = args.includes("--send-now");

    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    const cohortsOrder = ["AE", "SA", "QA"];
    const byCohort = {};
    for (const k of cohortsOrder) {
        byCohort[k] = manifest.companies.filter((x) => x.cohortKey === k);
    }

    console.log(
        "📋 Manifest Vague 3 Golfe chargé :",
        Object.fromEntries(cohortsOrder.map((k) => [k, byCohort[k].length]))
    );

    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
    for (const k of cohortsOrder) {
        const sample = byCohort[k][0];
        if (!sample) continue;
        const previewMail = buildEmailDocument(k, sample, { includeFrenchTranslation: true });
        const previewPath = path.join(PREVIEW_DIR, `preview_selection_${k.toLowerCase()}_wave3_gulf.html`);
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
        const testFrom = isSelfGainableTest
            ? "DuctedExpert.com <contact@gainable.fr>"
            : "DuctedExpert.com <contact@ductedexperts.com>";

        const labels = {
            AE: "Émirats Arabes Unis (62 — Anglais + Vidéo Arabe)",
            SA: "Arabie Saoudite (73 — Anglais + Vidéo Arabe)",
            QA: "Qatar (55 — Anglais + Vidéo Arabe)",
        };

        const targets = cohortsOrder.filter((k) => cohortArg === "ALL" || cohortArg === k);
        for (const k of targets) {
            const sample = byCohort[k][0];
            if (!sample) continue;
            const mail = buildEmailDocument(k, sample, { includeFrenchTranslation: true });
            const res = await testResend.emails.send({
                from: testFrom,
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
        console.log("ℹ️ Mode APERÇU uniquement (aucun email envoyé aux 190 entreprises).");
        return;
    }

    const targetList = manifest.companies.filter((x) => cohortArg === "ALL" || x.cohortKey === cohortArg);
    const previousLog = fs.existsSync(SEND_LOG_PATH) ? JSON.parse(fs.readFileSync(SEND_LOG_PATH, "utf8")) : {};

    const ductedDomains = ["ductedexperts.com", "hvac-vrv.com"];
    const ductedPrefixes = ["contact", "partners", "network", "team"];

    let sentCount = 0;
    let errorCount = 0;

    for (let i = 0; i < targetList.length; i++) {
        const item = targetList[i];
        const em = (item.email || "").trim().toLowerCase();
        if (!em || em.endsWith("@gainable.fr") || em.endsWith("@ductedexpert.com")) continue;
        if (previousLog[em]?.status === "sent" || previousLog[em]?.status === "scheduled") continue;

        const chosenDom = ductedDomains[i % ductedDomains.length];
        const chosenPref = ductedPrefixes[Math.floor(i / ductedDomains.length) % ductedPrefixes.length];
        const rotatingFrom = `DuctedExpert.com <${chosenPref}@${chosenDom}>`;

        let effectiveScheduledAt = scheduleArg || null;
        if (staggerDateArg) {
            // Gulf timezones: UAE is UTC+4 (+3h vs CET), KSA & Qatar are UTC+3 (+2h vs CET).
            // Window 06:30 -> 14:30 CET = 09:30 -> 17:30 Dubai / 08:30 -> 16:30 Riyadh & Doha!
            const cohortItems = byCohort[item.cohortKey] || [];
            const idxInCohort = Math.max(0, cohortItems.findIndex((x) => x.email === item.email));
            const windows = {
                AE: { startMin: 6 * 60 + 30, spanMin: 360 }, // 06:30 -> 12:30 CET (09:30 -> 15:30 Dubai)
                SA: { startMin: 7 * 60 + 15, spanMin: 400 }, // 07:15 -> 13:55 CET (09:15 -> 15:55 Riyadh)
                QA: { startMin: 7 * 60 + 30, spanMin: 360 }, // 07:30 -> 13:30 CET (09:30 -> 15:30 Doha)
            };
            const w = windows[item.cohortKey] || { startMin: 7 * 60, spanMin: 360 };
            const totalInCohort = Math.max(1, cohortItems.length - 1);
            const offsetMin = Math.round((idxInCohort / totalInCohort) * w.spanMin);
            const totalMin = w.startMin + offsetMin;
            const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
            const mm = String(totalMin % 60).padStart(2, "0");
            const ss = String((idxInCohort * 19) % 60).padStart(2, "0");
            effectiveScheduledAt = `${staggerDateArg}T${hh}:${mm}:${ss}+01:00`;
        }

        const mail = buildEmailDocument(item.cohortKey, item, { includeFrenchTranslation: false });
        const payload = {
            from: rotatingFrom,
            replyTo: "contact@gainable.fr",
            to: [item.email.trim()],
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
        };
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
