/**
 * Campagne officielle DuctedExpert.com — Sélection des 40 premiers professionnels CVC par pays (Espagne ES, Italie IT, Allemagne DE)
 * Expédition via le compte Resend Outreach (gmaroann@gmail.com) sur le domaine vérifié @ductedexperts.com (anti-spam : open/click tracking désactivés).
 *
 * Modes d'utilisation :
 *   1. Générer uniquement les aperçus HTML locaux :
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --preview
 *
 *   2. Envoyer UNIQUEMENT les 3 emails de TEST nominatifs (ES, IT, DE + copie française) à contact@gainable.fr :
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --test=contact@gainable.fr
 *
 *   3. Programmer ou envoyer aux entreprises (UNIQUEMENT après GO explicite) :
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --country=ES --schedule="2026-12-16T08:00:00+01:00"
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --country=ALL --send-now
 */

const fs = require("fs");
const path = require("path");

const GAINABLE_NM = "C:/Users/gmaro/.gemini/antigravity/scratch/gainable-fr/node_modules";
const { Resend } = require(fs.existsSync(path.join(__dirname, "..", "node_modules", "resend"))
    ? "resend"
    : path.join(GAINABLE_NM, "resend"));

// Compte Resend dédié Outreach (gmaroann@gmail.com) avec domaine vérifié ductedexperts.com
const outreachApiKey = process.env.RESEND_OUTREACH_API_KEY;
if (!outreachApiKey) {
    console.warn("⚠️ RESEND_OUTREACH_API_KEY manquant ! Utilisation de RESEND_API_KEY en repli.");
}
const resend = new Resend(outreachApiKey || process.env.RESEND_API_KEY);

const MANIFEST_PATH = path.resolve(__dirname, "..", "scratch", "eu-120-onboarding-manifest.json");
const SEND_LOG_PATH = path.resolve(__dirname, "..", "scratch", "eu-120-send-log.json");
const PREVIEW_DIR = path.resolve(__dirname, "..", "emails_marketing");

const VIDEO_ASSETS = {
    ES: {
        thumbUrl:
            "https://mppxucdjziuaovdfeknj.supabase.co/storage/v1/object/public/gainable-assets/uploads/email-video-thumb-es-v3.jpg",
        videoPageUrl: "https://www.ductedexpert.com/es/por-que-ducted-expert?v=presentation",
    },
    IT: {
        thumbUrl:
            "https://mppxucdjziuaovdfeknj.supabase.co/storage/v1/object/public/gainable-assets/uploads/email-video-thumb-it-v3.jpg",
        videoPageUrl: "https://www.ductedexpert.com/it/perche-ducted-expert?v=presentation",
    },
    DE: {
        thumbUrl:
            "https://mppxucdjziuaovdfeknj.supabase.co/storage/v1/object/public/gainable-assets/uploads/email-video-thumb-de-v3.jpg",
        videoPageUrl: "https://www.ductedexpert.com/de/warum-ducted-expert?v=presentation",
    },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getCopyByCountry(cc, item) {
    const company = escapeHtml(item.companyName);
    const city = escapeHtml(item.city || "");
    const email = escapeHtml(item.email);
    const phone = escapeHtml(item.phone || "");
    const websiteDisplay = item.websiteUrl
        ? escapeHtml(item.websiteUrl.replace(/^https?:\/\//i, "").replace(/\/$/, ""))
        : "";
    const websiteHref = item.websiteUrl ? escapeHtml(item.websiteUrl) : "https://www.ductedexpert.com";
    const locale = item.locale || (cc === "ES" ? "es" : cc === "IT" ? "it" : "de");
    const profileUrl = item.profileUrl || `https://www.ductedexpert.com/${locale}/pro/${item.slug}`;
    const activateUrl = `https://www.ductedexpert.com/${locale}/auth/reset-password?email=${encodeURIComponent(item.email || "")}`;
    const video = VIDEO_ASSETS[cc] || VIDEO_ASSETS.ES;

    const countryNameFr = cc === "ES" ? "en Espagne" : cc === "IT" ? "en Italie" : "en Allemagne";
    const langLabelFr =
        cc === "ES"
            ? "Espagne (ES — Espagnol)"
            : cc === "IT"
              ? "Italie (IT — Italien)"
              : "Allemagne (DE — Allemand)";

    // Miroir exact en français calqué sur la trame validée par Gharib
    const frenchTranslation = {
        countryTitle: langLabelFr,
        subjectFr: `DuctedExpert.com — Votre vitrine professionnelle ${item.companyName} est en ligne`,
        greetingFr: `Bonjour l'équipe ${company},`,
        p1Fr: `À l'occasion du déploiement de <strong>DuctedExpert.com</strong> ${countryNameFr}, plateforme spécialisée dans la mise en relation directe en climatisation, systèmes gainables, pompes à chaleur et génie climatique (CVC), nous avons souhaité intégrer votre entreprise parmi les <strong>40 premiers professionnels référencés</strong> au vu de la qualité de vos retours clients.`,
        p2Fr: `Votre vitrine professionnelle est dès à présent disponible sur notre plateforme (avec votre descriptif, votre logo officiel, le lien direct vers votre site <strong>${websiteDisplay}</strong> et votre numéro direct <strong>${phone}</strong>).`,
        videoNoteFr: `🎬 Vidéo de présentation incluse dans l'email : version en ${cc === "ES" ? "espagnol" : cc === "IT" ? "italien" : "allemand"} (${video.videoPageUrl}).`,
        freeTitleFr: `Un accès professionnel intégralement offert`,
        freeBodyFr: `En tant qu'entreprise sélectionnée, vous bénéficiez gratuitement de l'ensemble des fonctionnalités de votre espace professionnel, sans aucune adhésion, sans engagement et sans carte bancaire.`,
        benefitsTitleFr: `Vos avantages exclusifs :`,
        benefitsFr: [
            `Publication d'articles web optimisés pour le référencement naturel.`,
            `Réception directe des demandes de devis et des appels clients, sans commission.`,
            `Mise en valeur de vos réalisations, de votre logo et de votre savoir-faire.`,
            `Visibilité auprès des particuliers et des professionnels de votre région (${city}).`,
            `Lien direct vers votre site internet et vos réseaux sociaux.`,
        ],
        certNoteFr: `🏅 <strong>Label de Certification Officiel :</strong> pour afficher le Label de Certification sur votre vitrine, il vous suffit d'envoyer un simple email à <strong>contact@gainable.fr</strong>.`,
        inviteFr: `Nous vous invitons à personnaliser votre vitrine afin de présenter votre expertise et vos réalisations à nos visiteurs (bouton « Activer mon espace professionnel »).`,
        closingFr: `Nous sommes heureux de vous compter parmi les premières entreprises référencées sur DuctedExpert.com.`,
        legalFr: `Votre fiche a été créée à partir d'informations professionnelles accessibles au public. Vous pouvez demander gratuitement sa modification, sa suppression ou la désactivation des demandes de devis en nous contactant.`,
    };

    if (cc === "ES") {
        return {
            lang: "es",
            subject: `DuctedExpert.com — Su escaparate profesional ${item.companyName} ya está disponible`,
            headerSubtitle: "La plataforma de expertos — Climatización, Conductos y Aerotermia",
            greeting: `Hola equipo de ${company},`,
            p1: `Con motivo del desarrollo en España de <strong><a href="https://www.ductedexpert.com/es" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong>, plataforma especializada en poner en contacto directo a clientes con expertos en climatización, aire acondicionado por conductos y aerotermia, hemos querido integrar a su empresa entre los <strong>40 primeros profesionales seleccionados</strong> gracias a las excelentes valoraciones de sus clientes.`,
            p2: `Su escaparate profesional ya está disponible en nuestra plataforma:`,
            cardWebLabel: "Sitio web enlazado:",
            cardPhoneLabel: "Contacto directo:",
            cardViewLink: "Ver nuestro escaparate en línea →",
            videoAlt: "Ver vídeo de presentación de DuctedExpert.com en español",
            freeTitle: "Un acceso profesional íntegramente gratuito",
            freeText: `Como empresa seleccionada, dispone de forma <strong>totalmente gratuita</strong> de todas las funcionalidades de su espacio profesional, <strong>sin cuota de adhesión, sin compromiso y sin tarjeta bancaria</strong>.`,
            benefitsTitle: "Sus ventajas exclusivas:",
            benefits: [
                `Publicación de artículos web optimizados para el posicionamiento SEO en Google.`,
                `Recepción directa de solicitudes de presupuesto y llamadas de clientes, <strong>sin comisiones</strong>.`,
                `Puesta en valor de sus instalaciones realizadas, su logotipo oficial y su experiencia.`,
                `Visibilidad ante particulares y empresas de su zona (${city}).`,
                `Enlace directo hacia su página web (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) y sus redes sociales.`,
            ],
            certBoxHtml: `<strong>🏅 Sello de Certificación Oficial:</strong> Si desea activar gratuitamente el Sello de Certificación Oficial en su perfil, basta con enviarnos una solicitud por correo a <a href="mailto:contact@gainable.fr?subject=Sello%20de%20Certificacion%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
            inviteText: `Le invitamos a personalizar su escaparate para presentar sus proyectos y especialidades a nuestros visitantes (acceso con su correo <strong>${email}</strong>).`,
            ctaButton: "Activar mi espacio profesional",
            closingText: `Nos complace contar con su empresa entre los primeros especialistas referenciados en <strong>DuctedExpert.com</strong>.`,
            signOff: "Atentamente,",
            teamName: "El equipo de DuctedExpert.com",
            teamTagline: "La plataforma de los expertos",
            legalFooter: `Su ficha ha sido creada a partir de información profesional de acceso público. Puede solicitar gratuitamente su modificación, su eliminación o la desactivación de las solicitudes de presupuesto escribiéndonos a contact@gainable.fr.`,
            profileUrl,
            activateUrl,
            websiteDisplay,
            websiteHref,
            video,
            frenchTranslation,
        };
    }

    if (cc === "IT") {
        return {
            lang: "it",
            subject: `DuctedExpert.com — La vostra vetrina professionale ${item.companyName} è online`,
            headerSubtitle: "La piattaforma degli esperti — Climatizzazione & Pompe di Calore",
            greeting: `Gentile team di ${company},`,
            p1: `In occasione dello sviluppo in Italia di <strong><a href="https://www.ductedexpert.com/it" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong>, piattaforma specializzata nel mettere in contatto diretto clienti privati e aziende con esperti di climatizzazione, impianti canalizzati e pompe di calore, abbiamo voluto inserire la vostra azienda tra i <strong>primi 40 professionisti selezionati</strong> grazie agli ottimi riscontri dei vostri clienti.`,
            p2: `La vostra vetrina professionale è già disponibile sulla nostra piattaforma:`,
            cardWebLabel: "Sito web collegato:",
            cardPhoneLabel: "Contatto diretto:",
            cardViewLink: "Visualizza la nostra vetrina online →",
            videoAlt: "Guarda il video di presentazione di DuctedExpert.com in italiano",
            freeTitle: "Un accesso professionale interamente offerto",
            freeText: `In qualità di azienda selezionata, beneficiate <strong>gratuitamente</strong> di tutte le funzionalità del vostro spazio professionale, <strong>senza alcuna quota di adesione, senza vincoli e senza carta di credito</strong>.`,
            benefitsTitle: "I vostri vantaggi esclusivi:",
            benefits: [
                `Pubblicazione di articoli web ottimizzati per il posizionamento naturale su Google.`,
                `Ricezione diretta delle richieste di preventivo e delle chiamate dei clienti, <strong>senza commissioni</strong>.`,
                `Valorizzazione delle vostre realizzazioni, del vostro logo ufficiale e delle vostre competenze.`,
                `Visibilità presso privati e professionisti della vostra area (${city}).`,
                `Link diretto verso il vostro sito internet (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) e i vostri canali social.`,
            ],
            certBoxHtml: `<strong>🏅 Marchio di Certificazione Ufficiale:</strong> Per ottenere gratuitamente il Marchio di Certificazione Ufficiale sulla vostra scheda, è sufficiente inviare una semplice email a <a href="mailto:contact@gainable.fr?subject=Marchio%20di%20Certificazione%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
            inviteText: `Vi invitiamo a personalizzare la vostra vetrina per presentare la vostra esperienza e i vostri impianti ai nostri visitatori (accesso con l'indirizzo <strong>${email}</strong>).`,
            ctaButton: "Attivare il mio spazio professionale",
            closingText: `Siamo lieti di annoverarvi tra le prime aziende referenziate su <strong>DuctedExpert.com</strong>.`,
            signOff: "Cordiali saluti,",
            teamName: "Il team di DuctedExpert.com",
            teamTagline: "La piattaforma degli esperti",
            legalFooter: `La vostra scheda è stata creata a partire da informazioni professionali accessibili al pubblico. Potete richiederne gratuitamente la modifica, la rimozione o la disattivazione delle richieste di preventivo contattandoci a contact@gainable.fr.`,
            profileUrl,
            activateUrl,
            websiteDisplay,
            websiteHref,
            video,
            frenchTranslation,
        };
    }

    // DE
    return {
        lang: "de",
        subject: `DuctedExpert.com — Ihr Unternehmensprofil ${item.companyName} ist online`,
        headerSubtitle: "Die Expertenplattform — Klimatechnik, Wärmepumpen & Gebäudetechnik",
        greeting: `Guten Tag liebes Team von ${company},`,
        p1: `im Rahmen des Ausbaus von <strong><a href="https://www.ductedexpert.com/de" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong> in Deutschland – der spezialisierten Plattform für die direkte Vermittlung im Bereich Klimatechnik, Kanalklimaanlagen, Wärmepumpen und Haustechnik – haben wir Ihren Fachbetrieb aufgrund Ihrer sehr guten Kundenbewertungen unter die <strong>ersten 40 gelisteten Fachunternehmen</strong> aufgenommen.`,
        p2: `Ihr Unternehmensprofil ist ab sofort auf unserer Plattform verfügbar:`,
        cardWebLabel: "Verlinkte Website:",
        cardPhoneLabel: "Direktkontakt:",
        cardViewLink: "Unser Profil online ansehen →",
        videoAlt: "Präsentationsvideo von DuctedExpert.com auf Deutsch ansehen",
        freeTitle: "Ihr professioneller Zugang — vollständig kostenfrei",
        freeText: `Als ausgewählter Fachbetrieb nutzen Sie sämtliche Funktionen Ihres Pro-Bereichs <strong>vollständig kostenlos – ohne Mitgliedsbeitrag, ohne Vertragsbindung und ohne hinterlegte Zahlungsdaten</strong>.`,
        benefitsTitle: "Ihre exklusiven Vorteile:",
        benefits: [
            `Veröffentlichung SEO-optimierter Fachbeiträge für Ihre Sichtbarkeit bei Google.`,
            `Direkter Empfang von Angebotsanfragen und Kundenanrufen – <strong>ohne Vermittlungsprovision</strong>.`,
            `Präsentation Ihrer Referenzprojekte, Ihres offiziellen Logos und Ihrer Fachkompetenz.`,
            `Gezielte Sichtbarkeit bei Privat- und Gewerbekunden in Ihrer Region (${city}).`,
            `Direkter Link zu Ihrer Website (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) und Ihren Social-Media-Profilen.`,
        ],
        certBoxHtml: `<strong>🏅 Offizielles Zertifizierungssiegel:</strong> Um das offizielle DuctedExpert-Zertifizierungssiegel auf Ihrem Profil freizuschalten, senden Sie uns einfach eine kurze E-Mail an <a href="mailto:contact@gainable.fr?subject=Zertifizierungssiegel%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;font-weight:700;text-decoration:underline;">contact@gainable.fr</a>.`,
        inviteText: `Wir laden Sie herzlich ein, Ihr Profil individuell zu ergänzen und unseren Besuchern Ihre Referenzen vorzustellen (Anmeldung mit Ihrer E-Mail-Adresse <strong>${email}</strong>).`,
        ctaButton: "Meinen Pro-Bereich aktivieren",
        closingText: `Wir freuen uns, Ihr Unternehmen zu den ersten gelisteten Fachbetrieben auf <strong>DuctedExpert.com</strong> zählen zu dürfen.`,
        signOff: "Mit freundlichen Grüßen",
        teamName: "Ihr Team von DuctedExpert.com",
        teamTagline: "Die Plattform der Experten",
        legalFooter: `Ihr Eintrag wurde auf Basis öffentlich zugänglicher Unternehmensinformationen erstellt. Sie können jederzeit kostenfrei die Änderung, Löschung oder Deaktivierung von Angebotsanfragen per E-Mail an contact@gainable.fr veranlassen.`,
        profileUrl,
        activateUrl,
        websiteDisplay,
        websiteHref,
        video,
        frenchTranslation,
    };
}

function buildEmailDocument(cc, item, options = { includeFrenchTranslation: false }) {
    const c = getCopyByCountry(cc, item);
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

    const benefitsHtml = c.benefits
        .map((b) => `<li style="margin-bottom:6px;">${b}</li>`)
        .join("");

    const frenchMirrorBlock = options.includeFrenchTranslation
        ? `
        <!-- BLOC TRADUCTION FRANÇAISE (PRÉSENT UNIQUEMENT DANS L'EMAIL DE TEST ADMIN) -->
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#fffbeb;border-radius:14px;overflow:hidden;border:2px dashed #D59B2B;margin-top:24px;">
            <tr>
                <td style="padding:22px 28px;font-size:14px;line-height:1.65;color:#1F2D3D;">
                    <p style="margin:0 0 8px 0;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#B88622;">
                        🇫🇷 Traduction française pour validation (${c.frenchTranslation.countryTitle}) — Retirée automatiquement lors de l'envoi réel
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
                    <p style="margin:0 0 6px 0;font-weight:800;">${escapeHtml(c.frenchTranslation.benefitsTitleFr)}</p>
                    <ul style="margin:0 0 12px 18px;padding:0;">
                        ${c.frenchTranslation.benefitsFr.map((b) => `<li style="margin-bottom:4px;">${escapeHtml(b)}</li>`).join("")}
                    </ul>
                    <p style="margin:0 0 10px 0;">${c.frenchTranslation.certNoteFr}</p>
                    <p style="margin:0 0 10px 0;">${escapeHtml(c.frenchTranslation.inviteFr)}</p>
                    <p style="margin:0 0 10px 0;">${escapeHtml(c.frenchTranslation.closingFr)}</p>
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
                    
                    <!-- HEADER CLAIR DUCTEDEXPERT.COM -->
                    <tr>
                        <td align="center" style="background-color:#ffffff;padding:24px 28px 20px 28px;border-bottom:3px solid #D59B2B;">
                            <a href="https://www.ductedexpert.com/${c.lang}" target="_blank" style="text-decoration:none;">
                                <img src="https://www.ductedexpert.com/ductedexpert-logo.png" alt="DuctedExpert.com" width="195" style="width:195px;height:auto;display:block;border:0;margin:0 auto;" />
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
                                        <a href="${escapeHtml(c.video.videoPageUrl)}" target="_blank" style="text-decoration:none;display:block;">
                                            <img src="${escapeHtml(c.video.thumbUrl)}" alt="${escapeHtml(c.videoAlt)}" width="556" style="width:100%;max-width:556px;height:auto;border-radius:12px;border:2px solid #D59B2B;display:block;margin:0 auto;" />
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- ENCADRÉ ACCÈS GRATUIT SANS ADHÉSION -->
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
                                <a href="https://www.ductedexpert.com/${c.lang}" target="_blank" style="color:#64748b;text-decoration:none;font-size:13px;">www.ductedexpert.com</a> • <a href="mailto:contact@gainable.fr" style="color:#64748b;text-decoration:none;font-size:13px;">contact@gainable.fr</a>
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

    const text = `${item.companyName} (${item.city})\n\n${c.profileUrl}\n\n${c.video.videoPageUrl}\n\n${c.activateUrl}\n\ncontact@gainable.fr\n\n${c.legalFooter}`;
    return { subject: c.subject, html, text };
}

(async () => {
    if (!fs.existsSync(MANIFEST_PATH)) {
        console.error(`❌ Manifest introuvable : ${MANIFEST_PATH}`);
        process.exit(1);
    }

    const args = process.argv.slice(2);
    const testArg = (args.find((a) => a.startsWith("--test=")) || "").split("=")[1];
    const countryArg = ((args.find((a) => a.startsWith("--country=")) || "").split("=")[1] || "ALL").toUpperCase();
    const scheduleArg = (args.find((a) => a.startsWith("--schedule=")) || "").split("=")[1];
    const sendNow = args.includes("--send-now");

    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    const byCountry = {
        ES: manifest.companies.filter((x) => x.countryCode === "ES"),
        IT: manifest.companies.filter((x) => x.countryCode === "IT"),
        DE: manifest.companies.filter((x) => x.countryCode === "DE"),
    };

    // Domaine vérifié sur le compte Resend gmaroann@gmail.com : ductedexperts.com
    const primarySender = outreachApiKey
        ? "DuctedExpert.com <contact@ductedexperts.com>"
        : "DuctedExpert.com <contact@gainable.fr>";

    console.log(`📋 Manifest chargé : ES=${byCountry.ES.length}, IT=${byCountry.IT.length}, DE=${byCountry.DE.length} | Expéditeur: ${primarySender}`);

    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
    for (const cc of ["ES", "IT", "DE"]) {
        const sample = byCountry[cc][0];
        if (!sample) continue;
        const previewMail = buildEmailDocument(cc, sample, { includeFrenchTranslation: true });
        const previewPath = path.join(PREVIEW_DIR, `preview_selection_${cc.toLowerCase()}_ductedexpert.html`);
        fs.writeFileSync(previewPath, previewMail.html, "utf8");
        console.log(`👁️ Aperçu HTML [${cc}] mis à jour : ${previewPath}`);
    }

    if (testArg) {
        // Pour un test envoyé à contact@gainable.fr (OVH), utiliser la clé gainable.fr garantit l'arrivée directe en boîte principale (sans filtre OVH From externe + Reply-To interne)
        let gainableFrKey = null;
        try {
            const gEnv = fs.readFileSync("C:/Users/gmaro/.gemini/antigravity/scratch/gainable-fr/.env.local", "utf8");
            const m = gEnv.match(/^RESEND_API_KEY=["']?([^"'\r\n]+)/m);
            if (m) gainableFrKey = m[1].trim();
        } catch {}
        const isSelfGainableTest = testArg.trim().toLowerCase().endsWith("@gainable.fr") && Boolean(gainableFrKey);
        const testResend = isSelfGainableTest ? new Resend(gainableFrKey) : resend;
        const testFrom = isSelfGainableTest ? "DuctedExpert.com <contact@gainable.fr>" : primarySender;

        const targetCountries = ["ES", "IT", "DE"].filter((c) => countryArg === "ALL" || countryArg === c);
        for (const cc of targetCountries) {
            const sample = byCountry[cc][0];
            if (!sample) continue;
            const mail = buildEmailDocument(cc, sample, { includeFrenchTranslation: true });
            const label = cc === "ES" ? "Espagne (ES + Copie FR)" : cc === "IT" ? "Italie (IT + Copie FR)" : "Allemagne (DE + Copie FR)";
            const res = await testResend.emails.send({
                from: testFrom,
                replyTo: "contact@gainable.fr",
                to: [testArg.trim()],
                subject: `Aperçu ${label} — ${mail.subject}`,
                html: mail.html,
                text: mail.text,
            });
            if (res.error) {
                console.error(`❌ Erreur envoi test [${cc}] : ${res.error.message}`);
            } else {
                console.log(`✅ Email de TEST [${cc}] envoyé depuis ${testFrom} à ${testArg} (Resend ID: ${res.data?.id})`);
            }
            await sleep(1100);
        }
        return;
    }

    if (!sendNow && !scheduleArg) {
        console.log("ℹ️ Mode APERÇU uniquement (aucun email envoyé aux 120 entreprises).");
        return;
    }

    const targetList = manifest.companies.filter((x) => countryArg === "ALL" || x.countryCode === countryArg);
    const previousLog = fs.existsSync(SEND_LOG_PATH) ? JSON.parse(fs.readFileSync(SEND_LOG_PATH, "utf8")) : {};
    const outreachDomains = ["ductedexperts.com", "hvac-vrv.com"];
    const prefixes = ["contact", "partners", "network", "team"];

    let sentCount = 0;
    let errorCount = 0;

    for (let i = 0; i < targetList.length; i++) {
        const item = targetList[i];
        const em = (item.email || "").trim().toLowerCase();
        if (!em || em.endsWith("@gainable.fr") || em.endsWith("@ductedexpert.com")) continue;
        if (previousLog[em]?.status === "sent" || previousLog[em]?.status === "scheduled") continue;

        const mail = buildEmailDocument(item.countryCode, item, { includeFrenchTranslation: false });
        const chosenDomain = outreachDomains[i % outreachDomains.length];
        const chosenPrefix = prefixes[Math.floor(i / outreachDomains.length) % prefixes.length];
        const rotatingFrom = outreachApiKey
            ? `DuctedExpert.com <${chosenPrefix}@${chosenDomain}>`
            : primarySender;

        const payload = {
            from: rotatingFrom,
            replyTo: "contact@gainable.fr",
            to: [item.email.trim()],
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
        };
        if (scheduleArg) payload.scheduledAt = scheduleArg;

        const res = await resend.emails.send(payload);
        if (res.error) {
            errorCount++;
            console.error(`[${i + 1}/${targetList.length}] ❌ ${em}: ${res.error.message}`);
            previousLog[em] = { status: "error", error: res.error.message, attemptedAt: new Date().toISOString() };
        } else {
            sentCount++;
            console.log(`[${i + 1}/${targetList.length}] ✅ [${item.countryCode}] ${rotatingFrom} -> ${em} (${item.companyName}) [ID: ${res.data?.id}]`);
            previousLog[em] = {
                status: scheduleArg ? "scheduled" : "sent",
                scheduledAt: scheduleArg || null,
                countryCode: item.countryCode,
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
