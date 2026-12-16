/**
 * Campagne officielle Vague 3 Golfe — Émirats Arabes Unis (AE 62), Arabie Saoudite (SA 73), Qatar (QA 55) = 190 sociétés
 * Email rédigé intégralement en ARABE (RTL) + Vidéo de présentation en ARABE + expédition via DuctedExpert (@ductedexperts.com / @hvac-vrv.com).
 *
 * Modes d'utilisation :
 *   1. Générer uniquement les aperçus HTML locaux :
 *      node --env-file=.env.local scripts/send-wave3-gulf-emails.js --preview
 *
 *   2. Envoyer UNIQUEMENT les exemples de TEST (AE, SA, QA en arabe + vidéo arabe + copie FR) à contact@gainable.fr :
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

// Vidéo de présentation en ARABE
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
    const websiteHref = item.websiteUrl ? escapeHtml(item.websiteUrl) : "https://www.ductedexpert.com/ar";
    const profileUrl = `https://www.ductedexpert.com/ar/pro/${item.slug}`;
    const activateUrl = `https://www.ductedexpert.com/ar/auth/reset-password?email=${encodeURIComponent(item.email || "")}`;

    const metaByCountry = {
        AE: {
            count: "62",
            countryAr: "في دولة الإمارات العربية المتحدة",
            countryFr: "aux Émirats Arabes Unis",
            titleFr: "Émirats Arabes Unis (AE — Email 100% Arabe + Vidéo Arabe)",
        },
        SA: {
            count: "73",
            countryAr: "في المملكة العربية السعودية",
            countryFr: "en Arabie Saoudite",
            titleFr: "Arabie Saoudite (SA — Email 100% Arabe + Vidéo Arabe)",
        },
        QA: {
            count: "55",
            countryAr: "في دولة قطر",
            countryFr: "au Qatar",
            titleFr: "Qatar (QA — Email 100% Arabe + Vidéo Arabe)",
        },
    }[cohortKey] || {
        count: "62",
        countryAr: "في منطقة الخليج العربي",
        countryFr: "dans la région du Golfe",
        titleFr: "Golfe (Email 100% Arabe + Vidéo Arabe)",
    };

    return {
        lang: "ar",
        dir: "rtl",
        brandName: "DuctedExpert.com",
        headerLogoUrl: "https://www.ductedexpert.com/ductedexpert-logo.png",
        headerHomeUrl: "https://www.ductedexpert.com/ar",
        headerSubtitle: "شبكة الخبراء المتخصصين — التكييف المخفي (كونسيلد / دكت)، أنظمة VRF وهندسة MEP",
        subject: `DuctedExpert.com — صفحتكم الاحترافية لشركة ${item.companyName} متاحة الآن`,
        greeting: `تحية طيبة لفريق <span dir="ltr">${company}</span>،`,
        p1: `بمناسبة توسع منصة <strong><a href="https://www.ductedexpert.com/ar" target="_blank" style="color:#1F2D3D;text-decoration:underline;" dir="ltr">DuctedExpert.com</a></strong> ${metaByCountry.countryAr} — المنصة المتخصصة في الربط المباشر بين ملاك الفلل والمطورين العقاريين والمكاتب الاستشارية وأفضل شركات التكييف المخفي (كونسيلد / دكت) وأنظمة التكييف المركزي VRF والأعمال الكهروميكانيكية (MEP) — يسعدنا إبلاغكم باختيار شركتكم ضمن <strong>أول ${metaByCountry.count} شركة متخصصة معتمدة</strong> على منصتنا بناءً على سمعتكم المتميزة وتقييمات عملائكم الإيجابية.`,
        p2: `صفحتكم الاحترافية متاحة الآن على منصتنا (باللغتين العربية والإنجليزية):`,
        cardWebLabel: "الموقع الإلكتروني المرتبط:",
        cardPhoneLabel: "رقم التواصل المباشر:",
        cardViewLink: "عرض صفحتنا الاحترافية على DuctedExpert.com ←",
        videoThumbUrl: THUMB_AR,
        videoPageUrl: VIDEO_URL_AR,
        videoAlt: "شاهد الفيديو التعريفي لمنصة DuctedExpert.com باللغة العربية",
        videoCaption: "🎬 اضغط أعلاه لمشاهدة الفيديو التعريفي بالمنصة (دقيقة واحدة • باللغة العربية)",
        freeTitle: "حساب احترافي مجاني بالكامل — بدون أي رسوم اشتراك",
        freeText: `بصفتكم من الشركات المختارة ${metaByCountry.countryAr}، تستفيدون <strong>مجاناً بالكامل (100%)</strong> من جميع مزايا مساحتكم الاحترافية، <strong>بدون رسوم عضوية، وبدون أي التزام أو بطاقة بنكية</strong>.`,
        benefitsTitle: "مزاياكم الحصرية على المنصة:",
        benefits: [
            `نشر ما يصل إلى <strong>120 مقالاً تقنياً محسّناً لمحركات البحث (SEO)</strong> لتعزيز ظهوركم في نتائج Google.`,
            `استقبال طلبات عروض الأسعار والمشاريع والمكالمات المباشرة من العملاء <strong>بدون أي عمولة (0%)</strong>.`,
            `إبراز مشاريعكم المنفذة في الفلل والمباني التجارية، مع شعاركم الرسمي وخبراتكم في أنظمة التكييف و MEP.`,
            `ظهور مستهدف أمام ملاك العقارات والمهندسين ومديري المشاريع في ${city}.`,
            `رابط مباشر (SEO) يوجّه الزوار إلى موقعكم الرسمي (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;" dir="ltr">${websiteDisplay}</a>) وحساباتكم الرقمية.`,
        ],
        certBoxHtml: `<strong>🏅 شارة الاعتماد الرسمي (Verified Expert):</strong> لتفعيل شارة الاعتماد الرسمي مجاناً على صفحتكم العامة، يكفي إرسال رسالة قصيرة إلى البريد الإلكتروني <a href="mailto:contact@gainable.fr?subject=Verified%20Badge%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;" dir="ltr">contact@gainable.fr</a>.`,
        inviteText: `ندعوكم لتخصيص صفحتكم وإضافة صور مشاريعكم وأعمالكم في أي وقت عبر تفعيل مساحتكم الاحترافية باستخدام بريدكم الإلكتروني <strong dir="ltr">${email}</strong>.`,
        ctaButton: "تفعيل مساحتي الاحترافية",
        closingText: `يسعدنا انضمام شركتكم إلى نخبة شركات التكييف والأعمال الكهروميكانيكية المختارة ${metaByCountry.countryAr} على منصة <strong dir="ltr">DuctedExpert.com</strong>.`,
        signOff: "مع خالص التحية والتقدير،",
        teamName: "فريق DuctedExpert.com",
        teamTagline: "منصة خبراء التكييف المخفي وأنظمة VRF و MEP",
        siteDisplay: "www.ductedexpert.com",
        legalFooter: `تم إنشاء هذه الصفحة اعتماداً على بيانات مهنية متاحة للعموم. يمكنكم طلب تعديلها أو حذفها أو إيقاف استقبال طلبات عروض الأسعار مجاناً في أي وقت عبر التواصل معنا على contact@gainable.fr.`,
        profileUrl,
        activateUrl,
        websiteDisplay,
        websiteHref,
        frenchTranslation: {
            countryTitle: metaByCountry.titleFr,
            subjectFr: `DuctedExpert.com — Votre vitrine professionnelle ${item.companyName} est en ligne`,
            greetingFr: `Bonjour l'équipe ${company},`,
            p1Fr: `À l'occasion du déploiement ${metaByCountry.countryFr} de <strong>DuctedExpert.com</strong> — la plateforme spécialisée dans la mise en relation directe entre propriétaires de villas, promoteurs, bureaux d'études et entreprises qualifiées en climatisation gainable (concealed/ducted), VRF et génie climatique (MEP) — nous avons le plaisir de vous informer que votre société a été sélectionnée parmi les <strong>${metaByCountry.count} premiers spécialistes référencés</strong> au vu de votre excellente réputation et de vos retours clients.`,
            p2Fr: `Votre vitrine professionnelle est dès à présent disponible en ligne (en arabe et en anglais, avec votre descriptif réel, votre logo officiel, le lien direct vers <strong>${websiteDisplay}</strong> et votre numéro <strong>${phone}</strong>).`,
            videoNoteFr: `🎬 Vidéo de présentation incluse EN ARABE : ${VIDEO_URL_AR}`,
            freeTitleFr: `Un accès professionnel intégralement offert — sans aucune adhésion`,
            freeBodyFr: `En tant qu'entreprise sélectionnée ${metaByCountry.countryFr}, vous bénéficiez gratuitement (100 %) de l'ensemble des fonctionnalités de votre espace professionnel, sans frais d'adhésion, sans engagement et sans carte bancaire.`,
            benefitsFr: [
                `Publication de jusqu'à 120 articles web optimisés SEO pour renforcer votre visibilité sur Google.`,
                `Réception directe des demandes de devis, projets et appels clients, sans aucune commission (0 %).`,
                `Mise en valeur de vos réalisations (villas & tertiaire), de votre logo officiel et de votre savoir-faire CVC / MEP.`,
                `Visibilité ciblée auprès des propriétaires, architectes et chefs de projets à ${city}.`,
                `Lien SEO direct vers votre site internet officiel et vos réseaux.`,
            ],
            certNoteFr: `🏅 <strong>Label de Certification Officiel (Verified Expert) :</strong> pour activer gratuitement le badge officiel sur votre vitrine, envoyez un simple email à <strong>contact@gainable.fr</strong>.`,
            legalFr: `Votre fiche a été créée à partir d'informations professionnelles accessibles au public. Vous pouvez demander gratuitement sa modification, sa suppression ou la désactivation des demandes de devis à tout moment sur contact@gainable.fr.`,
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
        <td width="86" valign="middle" style="padding-left:16px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:74px;height:74px;border-radius:10px;background-color:#ffffff;border:1px solid #e2e8f0;">
                <tr>
                    <td align="center" valign="middle" style="padding:6px;">
                        <img src="${escapeHtml(item.logoUrl)}" alt="${company}" width="62" style="max-width:62px;max-height:60px;width:auto;height:auto;display:block;margin:0 auto;border:0;" />
                    </td>
                </tr>
            </table>
        </td>`
        : "";

    const benefitsHtml = c.benefits.map((b) => `<li style="margin-bottom:7px;">${b}</li>`).join("");

    const frenchMirrorBlock = options.includeFrenchTranslation
        ? `
        <table role="presentation" width="620" dir="ltr" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#fffbeb;border-radius:14px;overflow:hidden;border:2px dashed #D59B2B;margin-top:24px;text-align:left;">
            <tr>
                <td style="padding:22px 28px;font-size:14px;line-height:1.65;color:#1F2D3D;text-align:left;">
                    <p style="margin:0 0 8px 0;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#B88622;">
                        🇫🇷 Traduction française du mail arabe pour validation (${escapeHtml(c.frenchTranslation.countryTitle)}) — Retirée automatiquement lors de l'envoi réel
                    </p>
                    <p style="margin:0 0 10px 0;font-size:14px;font-weight:700;color:#1F2D3D;">
                        Objet traduit : ${escapeHtml(c.frenchTranslation.subjectFr)}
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
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(c.subject)}</title>
</head>
<body dir="rtl" style="margin:0;padding:0;background-color:#f4f6f9;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#1F2D3D;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6f9;padding:28px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="620" dir="rtl" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(31,45,61,0.06);">
                    
                    <!-- HEADER CLAIR DUCTEDEXPERT.COM -->
                    <tr>
                        <td align="center" style="background-color:#ffffff;padding:24px 28px 20px 28px;border-bottom:3px solid #D59B2B;">
                            <a href="${escapeHtml(c.headerHomeUrl)}" target="_blank" style="text-decoration:none;">
                                <img src="${escapeHtml(c.headerLogoUrl)}" alt="DuctedExpert.com" width="195" style="width:195px;height:auto;display:block;border:0;margin:0 auto;" />
                            </a>
                            <p style="margin:10px 0 0 0;font-size:12px;font-weight:800;color:#B88622;">
                                ${escapeHtml(c.headerSubtitle)}
                            </p>
                        </td>
                    </tr>

                    <!-- CORPS DU MESSAGE EN ARABE (RTL) -->
                    <tr>
                        <td align="right" style="padding:32px 32px 28px 32px;font-size:15.5px;line-height:1.85;color:#334155;text-align:right;">
                            <p style="margin:0 0 16px 0;font-size:18px;font-weight:800;color:#1F2D3D;">
                                ${c.greeting}
                            </p>

                            <p style="margin:0 0 14px 0;">
                                ${c.p1}
                            </p>

                            <p style="margin:0 0 16px 0;font-weight:700;color:#1F2D3D;">
                                ${escapeHtml(c.p2)}
                            </p>

                            <!-- CARTE VITRINE NOMINATIVE AVEC LOGO OFFICIEL -->
                            <table role="presentation" width="100%" dir="rtl" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-right:4px solid #D59B2B;border-radius:10px;margin:0 0 22px 0;">
                                <tr>
                                    <td style="padding:18px 20px;text-align:right;">
                                        <table role="presentation" width="100%" dir="rtl" cellpadding="0" cellspacing="0" border="0">
                                            <tr>
                                                ${logoCellHtml}
                                                <td valign="middle" align="right" style="text-align:right;">
                                                    <div style="font-size:16px;font-weight:800;color:#1F2D3D;margin-bottom:4px;">
                                                        <span dir="ltr">${company}</span> — ${city}
                                                    </div>
                                                    ${c.websiteDisplay ? `<div style="font-size:13.5px;color:#475569;margin-bottom:3px;">🌐 ${escapeHtml(c.cardWebLabel)} <a href="${c.websiteHref}" target="_blank" dir="ltr" style="color:#1F2D3D;font-weight:600;text-decoration:underline;">${c.websiteDisplay}</a></div>` : ""}
                                                    ${phone ? `<div style="font-size:13.5px;color:#475569;margin-bottom:7px;">📞 ${escapeHtml(c.cardPhoneLabel)} <strong dir="ltr">${phone}</strong></div>` : ""}
                                                    <div>
                                                        <a href="${escapeHtml(c.profileUrl)}" target="_blank" style="font-size:13.5px;font-weight:700;color:#B88622;text-decoration:underline;">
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
                                        <p style="margin:8px 0 0 0;font-size:13px;color:#64748b;font-weight:700;">
                                            ${escapeHtml(c.videoCaption)}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- ACCÈS GRATUIT SANS ADHÉSION -->
                            <table role="presentation" width="100%" dir="rtl" cellpadding="0" cellspacing="0" border="0" style="background-color:#fffdf7;border:1px solid #f3d999;border-radius:10px;margin:0 0 22px 0;">
                                <tr>
                                    <td align="right" style="padding:18px 22px;text-align:right;">
                                        <p style="margin:0 0 8px 0;font-size:16px;font-weight:800;color:#1F2D3D;">
                                            ${escapeHtml(c.freeTitle)}
                                        </p>
                                        <p style="margin:0;font-size:14.5px;line-height:1.8;color:#334155;">
                                            ${c.freeText}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 10px 0;font-size:15.5px;font-weight:800;color:#1F2D3D;">
                                ${escapeHtml(c.benefitsTitle)}
                            </p>
                            <ul style="margin:0 20px 20px 0;padding:0;color:#334155;font-size:14.5px;line-height:1.85;text-align:right;">
                                ${benefitsHtml}
                            </ul>

                            <!-- BADGE DE CERTIFICATION -->
                            <table role="presentation" width="100%" dir="rtl" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin:0 0 20px 0;">
                                <tr>
                                    <td align="right" style="padding:14px 18px;font-size:14px;line-height:1.75;color:#334155;text-align:right;">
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
                                        <a href="${escapeHtml(c.activateUrl)}" target="_blank" style="display:inline-block;background-color:#D59B2B;color:#ffffff;font-size:15.5px;font-weight:800;text-decoration:none;padding:14px 30px;border-radius:9px;">
                                            ${escapeHtml(c.ctaButton)}
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 18px 0;">
                                ${c.closingText}
                            </p>

                            <p style="margin:0;font-size:14.5px;line-height:1.75;color:#334155;">
                                ${escapeHtml(c.signOff)}<br /><br />
                                <strong style="color:#1F2D3D;">${escapeHtml(c.teamName)}</strong><br />
                                <span style="color:#B88622;font-weight:700;">${escapeHtml(c.teamTagline)}</span><br />
                                <a href="${escapeHtml(c.headerHomeUrl)}" target="_blank" dir="ltr" style="color:#64748b;text-decoration:none;font-size:13px;">${escapeHtml(c.siteDisplay)}</a> • <a href="mailto:contact@gainable.fr" dir="ltr" style="color:#64748b;text-decoration:none;font-size:13px;">contact@gainable.fr</a>
                            </p>
                        </td>
                    </tr>

                    <!-- MENTION LÉGALE -->
                    <tr>
                        <td align="center" style="background-color:#f8fafc;padding:16px 26px;border-top:1px solid #e2e8f0;font-size:12.5px;line-height:1.7;color:#64748b;">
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
            AE: "Émirats Arabes Unis (62 — Version 100% Arabe)",
            SA: "Arabie Saoudite (73 — Version 100% Arabe)",
            QA: "Qatar (55 — Version 100% Arabe)",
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
