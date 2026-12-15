/**
 * Campagne officielle DuctedExpert.com — Sélection Top 40 Entreprises CVC par pays (Espagne ES, Italie IT, Allemagne DE)
 *
 * Modes d'utilisation :
 *   1. Générer uniquement les aperçus HTML locaux (aucun envoi) :
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --preview
 *
 *   2. Envoyer UNIQUEMENT les 3 emails de TEST (ES, IT, DE + traduction française) à contact@gainable.fr :
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --test=contact@gainable.fr
 *
 *   3. Programmer ou envoyer aux entreprises (UNIQUEMENT après GO explicite) :
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --country=ES --send-now
 *      node --env-file=.env.local scripts/send-eu-selection-emails.js --country=ALL --schedule="2026-12-16T09:00:00+01:00"
 */

const fs = require("fs");
const path = require("path");

const GAINABLE_NM = "C:/Users/gmaro/.gemini/antigravity/scratch/gainable-fr/node_modules";
const { Resend } = require(fs.existsSync(path.join(__dirname, "..", "node_modules", "resend"))
    ? "resend"
    : path.join(GAINABLE_NM, "resend"));

const resend = new Resend(process.env.RESEND_API_KEY);

const MANIFEST_PATH = path.resolve(__dirname, "..", "scratch", "eu-120-onboarding-manifest.json");
const SEND_LOG_PATH = path.resolve(__dirname, "..", "scratch", "eu-120-send-log.json");
const PREVIEW_DIR = path.resolve(__dirname, "..", "emails_marketing");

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
    const profileUrl = item.profileUrl || `https://www.ductedexpert.com/${item.locale || "en"}/pro/${item.slug}`;
    const resetUrl = `https://www.ductedexpert.com/${item.locale || "en"}/auth/reset-password`;

    const ratingNumber = item.googleRating ? `${item.googleRating}/5` : null;

    const frenchTranslation = {
        countryTitle:
            cc === "ES"
                ? "Espagne (ES — Espagnol)"
                : cc === "IT"
                  ? "Italie (IT — Italien)"
                  : "Allemagne (DE — Allemand)",
        subjectFr: `DuctedExpert.com : ${item.companyName} sélectionnée parmi les meilleures entreprises CVC (Compte 100 % gratuit)`,
        greetingFr: `Bonjour l'équipe ${company},`,
        p1Fr: `Nous avons le plaisir de vous informer que votre entreprise <strong>${company}</strong> (${city}) dispose désormais de son profil référencé sur <strong>DuctedExpert.com</strong>, la plateforme européenne spécialisée d'experts en CVC (climatisation, systèmes gainables et pompes à chaleur) dédiée à la mise en relation directe entre particuliers, professionnels et installateurs qualifiés.`,
        p2Fr: `Votre société a été <strong>sélectionnée suite à vos très bons retours clients</strong>${ratingNumber ? ` (${ratingNumber} sur Google)` : ""}. Nous avons mis en ligne votre fiche complète comprenant :`,
        bulletsFr: [
            `<strong>Votre descriptif métier</strong> présentant votre savoir-faire en climatisation et génie climatique à ${city},`,
            `<strong>Votre logo officiel</strong>,`,
            `<strong>Un lien direct orientant vers votre site web</strong> (${websiteDisplay || "votre site officiel"}) pour renforcer votre visibilité et votre référencement SEO,`,
            `<strong>Votre numéro de téléphone direct</strong> (${phone}) afin que les clients vous contactent sans aucun intermédiaire ni commission.`,
        ],
        freeBoxTitleFr: `Compte 100 % gratuit — Sans aucune adhésion ni engagement`,
        freeBoxBodyFr: `Ce référencement vous est offert suite à notre sélection qualité : votre compte est <strong>totalement gratuit, sans aucune adhésion, sans abonnement et sans commission</strong> sur vos demandes de devis.`,
        certBoxTitleFr: `Obtenir le Label de Certification Officiel DuctedExpert`,
        certBoxBodyFr: `Si vous souhaitez afficher le <strong>Label de Certification Officiel</strong> sur votre fiche publique (mise en avant prioritaire auprès des clients de votre région), il vous suffit d'envoyer un simple email à <strong><a href="mailto:contact@gainable.fr" style="color:#1F2D3D;">contact@gainable.fr</a></strong>.`,
        accessFr: `Vous pouvez consulter votre fiche dès maintenant ou personnaliser vos informations (photos de réalisations, zone d'intervention) depuis votre espace pro en initialisant votre mot de passe avec votre adresse <strong>${email}</strong>.`,
        ctaFr: `Voir ma fiche en ligne sur DuctedExpert.com`,
    };

    if (cc === "ES") {
        return {
            lang: "es",
            subject: `DuctedExpert.com: ${item.companyName} seleccionada entre los mejores especialistas en climatización (Cuenta 100% gratuita)`,
            headerSubtitle: "Plataforma Europea de Expertos en Climatización, Conductos y Aerotermia",
            greeting: `Hola equipo de ${company},`,
            p1: `Nos complace informarle de que su empresa <strong>${company}</strong> (${city}) ya cuenta con su perfil activo en <strong><a href="https://www.ductedexpert.com/es" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong>, la plataforma especializada de expertos en climatización (HVAC, aire acondicionado por conductos y aerotermia) dedicada a poner en contacto directo a clientes particulares y empresas con instaladores cualificados.`,
            p2: `Su empresa ha sido <strong>seleccionada gracias a las excelentes valoraciones y opiniones de sus clientes</strong>${ratingNumber ? ` (${ratingNumber})` : ""}. Hemos publicado su ficha profesional incluyendo:`,
            bullets: [
                `<strong>Su descripción profesional</strong> destacando sus servicios de climatización en ${city},`,
                `<strong>Su logotipo oficial</strong>,`,
                `<strong>Un enlace directo hacia su página web</strong> (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) para impulsar sus visitas y su posicionamiento SEO,`,
                `<strong>Su número de teléfono directo</strong> (<strong>${phone}</strong>) para recibir solicitudes sin intermediarios ni comisiones.`,
            ],
            cardBadge: ratingNumber ? `★ ${ratingNumber} — Empresa Seleccionada en España` : "★ Empresa Seleccionada en España",
            cardLinkLabel: "Enlace web activo:",
            cardPhoneLabel: "Teléfono directo:",
            ctaButton: "Ver nuestra ficha en DuctedExpert.com →",
            freeTitle: "✅ Cuenta 100 % gratuita — Sin cuota de adhesión ni suscripción",
            freeText: `Su presencia en DuctedExpert.com es <strong>totalmente gratuita, sin ninguna cuota de adhesión, sin suscripción y sin comisiones</strong>. Si desea actualizar sus datos o añadir fotos de sus instalaciones, puede acceder a su Espacio Pro configurando su contraseña en <a href="${resetUrl}" target="_blank" style="color:#B88622;font-weight:700;text-decoration:underline;">Restablecer contraseña</a> con su correo <strong>${email}</strong>.`,
            certTitle: "🏅 ¿Cómo obtener el Sello de Certificación Oficial?",
            certText: `Para activar y mostrar el <strong>Sello de Certificación Oficial DuctedExpert</strong> en su perfil y obtener visibilidad prioritaria en su provincia, simplemente envíenos un correo electrónico a <strong><a href="mailto:contact@gainable.fr?subject=Solicitud%20Sello%20de%20Certificacion%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;text-decoration:underline;">contact@gainable.fr</a></strong>.`,
            signOff: "Atentamente,",
            teamName: "El equipo de DuctedExpert.com",
            footerNote: "Si desea modificar o retirar algún dato de su ficha pública, basta con responder a este correo (contact@gainable.fr).",
            profileUrl,
            resetUrl,
            websiteDisplay,
            websiteHref,
            frenchTranslation,
        };
    }

    if (cc === "IT") {
        return {
            lang: "it",
            subject: `DuctedExpert.com: ${item.companyName} selezionata tra i migliori esperti HVAC in Italia (Account 100% gratuito)`,
            headerSubtitle: "Piattaforma Europea degli Esperti in Climatizzazione e Pompe di Calore",
            greeting: `Gentile team di ${company},`,
            p1: `Siamo lieti di informarvi che la vostra azienda <strong>${company}</strong> (${city}) dispone ora di un profilo attivo su <strong><a href="https://www.ductedexpert.com/it" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong>, la piattaforma specializzata di esperti in climatizzazione (impianti HVAC, aria condizionata canalizzata e pompe di calore) dedicata a mettere in contatto diretto clienti privati e aziende con installatori qualificati.`,
            p2: `La vostra società è stata <strong>selezionata grazie agli ottimi riscontri e alle eccellenti recensioni dei vostri clienti</strong>${ratingNumber ? ` (${ratingNumber})` : ""}. Abbiamo pubblicato la vostra scheda completa con:`,
            bullets: [
                `<strong>La descrizione della vostra attività</strong> e delle vostre competenze termoidrauliche e di climatizzazione a ${city},`,
                `<strong>Il vostro logo ufficiale</strong>,`,
                `<strong>Un link diretto verso il vostro sito web</strong> (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) per valorizzare la vostra visibilità e il posizionamento SEO,`,
                `<strong>Il vostro numero di telefono diretto</strong> (<strong>${phone}</strong>) per ricevere richieste senza intermediari né commissioni.`,
            ],
            cardBadge: ratingNumber ? `★ ${ratingNumber} — Azienda Selezionata in Italia` : "★ Azienda Selezionata in Italia",
            cardLinkLabel: "Link sito web attivo:",
            cardPhoneLabel: "Telefono diretto:",
            ctaButton: "Visualizza la scheda su DuctedExpert.com →",
            freeTitle: "✅ Account 100% gratuito — Nessuna quota di adesione o abbonamento",
            freeText: `Il vostro account su DuctedExpert.com è <strong>completamente gratuito, senza alcuna quota di adesione, senza abbonamento e senza commissioni</strong>. Se desiderate personalizzare la scheda o aggiungere foto dei vostri impianti, potete accedere alla vostra Area Pro impostando la password su <a href="${resetUrl}" target="_blank" style="color:#B88622;font-weight:700;text-decoration:underline;">Reimposta password</a> con l'indirizzo <strong>${email}</strong>.`,
            certTitle: "🏅 Come ottenere il Marchio di Certificazione Ufficiale?",
            certText: `Per ottenere ed esporre il <strong>Marchio di Certificazione Ufficiale DuctedExpert</strong> sul vostro profilo (con visibilità prioritaria nella vostra zona), è sufficiente inviare una semplice email a <strong><a href="mailto:contact@gainable.fr?subject=Richiesta%20Marchio%20di%20Certificazione%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;text-decoration:underline;">contact@gainable.fr</a></strong>.`,
            signOff: "Cordiali saluti,",
            teamName: "Il team di DuctedExpert.com",
            footerNote: "Per qualsiasi aggiornamento o rimozione dei dati presenti nella scheda pubblica, potete rispondere direttamente a questa email (contact@gainable.fr).",
            profileUrl,
            resetUrl,
            websiteDisplay,
            websiteHref,
            frenchTranslation,
        };
    }

    // DE
    return {
        lang: "de",
        subject: `DuctedExpert.com: ${item.companyName} als Top-Fachbetrieb für Klimatechnik ausgewählt (100 % kostenloses Profil)`,
        headerSubtitle: "Europäische Fachplattform für Klimatechnik, Wärmepumpen & Gebäudetechnik",
        greeting: `Guten Tag liebes Team von ${company},`,
        p1: `wir freuen uns, Ihnen mitzuteilen, dass Ihr Fachbetrieb <strong>${company}</strong> (${city}) ab sofort auf <strong><a href="https://www.ductedexpert.com/de" target="_blank" style="color:#1F2D3D;text-decoration:underline;">DuctedExpert.com</a></strong> gelistet ist – der spezialisierten Plattform für HLK-, Klima- und Wärmepumpen-Experten zur direkten Vermittlung zwischen Auftraggebern und qualifizierten Fachbetrieben.`,
        p2: `Ihr Unternehmen wurde <strong>aufgrund Ihrer sehr guten Kundenbewertungen</strong>${ratingNumber ? ` (${ratingNumber})` : ""} ausgewählt. Wir haben Ihr Unternehmensprofil bereits vollständig eingerichtet – inklusive:`,
        bullets: [
            `<strong>Ihrer Unternehmensbeschreibung</strong> mit Ihren Leistungen rund um Klima-, Heizungs- und Haustechnik in ${city},`,
            `<strong>Ihres offiziellen Firmenlogos</strong>,`,
            `<strong>Eines direkten Links zu Ihrer Website</strong> (<a href="${websiteHref}" target="_blank" style="color:#1F2D3D;text-decoration:underline;">${websiteDisplay}</a>) zur Stärkung Ihrer Online-Sichtbarkeit und SEO,`,
            `<strong>Ihrer direkten Telefonnummer</strong> (<strong>${phone}</strong>), damit Kunden Sie direkt und ohne Vermittlungsprovision kontaktieren können.`,
        ],
        cardBadge: ratingNumber ? `★ ${ratingNumber} — Ausgewählter Fachbetrieb in Deutschland` : "★ Ausgewählter Fachbetrieb in Deutschland",
        cardLinkLabel: "Direkter Website-Link:",
        cardPhoneLabel: "Direkttelefon:",
        ctaButton: "Unternehmensprofil auf DuctedExpert.com ansehen →",
        freeTitle: "✅ 100 % kostenloses Konto — Ohne Mitgliedsbeitrag und ohne Abo",
        freeText: `Ihr Eintrag auf DuctedExpert.com ist <strong>vollständig kostenlos – ohne Mitgliedschaft, ohne Grundgebühr und ohne Provision</strong>. Wenn Sie Ihr Profil ergänzen oder Referenzfotos hinzufügen möchten, können Sie sich jederzeit über <a href="${resetUrl}" target="_blank" style="color:#B88622;font-weight:700;text-decoration:underline;">Passwort festlegen</a> mit Ihrer E-Mail-Adresse <strong>${email}</strong> in Ihrem Pro-Bereich anmelden.`,
        certTitle: "🏅 Offizielles Zertifizierungs-Siegel erhalten",
        certText: `Um das <strong>offizielle DuctedExpert-Zertifizierungssiegel</strong> auf Ihrem Profil freizuschalten (inklusive bevorzugter Platzierung in Ihrer Region), senden Sie einfach eine kurze E-Mail an <strong><a href="mailto:contact@gainable.fr?subject=Anfrage%20Zertifizierungssiegel%20-%20${encodeURIComponent(item.companyName)}" style="color:#1F2D3D;text-decoration:underline;">contact@gainable.fr</a></strong>.`,
        signOff: "Mit freundlichen Grüßen",
        teamName: "Ihr Team von DuctedExpert.com",
        footerNote: "Falls Sie Angaben auf Ihrem öffentlichen Profil ändern oder entfernen lassen möchten, antworten Sie einfach kurz auf diese E-Mail (contact@gainable.fr).",
        profileUrl,
        resetUrl,
        websiteDisplay,
        websiteHref,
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
        <td width="88" valign="middle" style="padding-right:16px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:76px;height:76px;border-radius:10px;background-color:#ffffff;border:1px solid #e2e8f0;">
                <tr>
                    <td align="center" valign="middle" style="padding:6px;">
                        <img src="${escapeHtml(item.logoUrl)}" alt="${company}" width="64" style="max-width:64px;max-height:62px;width:auto;height:auto;display:block;margin:0 auto;border:0;" />
                    </td>
                </tr>
            </table>
        </td>`
        : "";

    const bulletsHtml = c.bullets
        .map((b) => `<li style="margin:0 0 8px 0;padding-left:4px;">${b}</li>`)
        .join("");

    const frenchMirrorBlock = options.includeFrenchTranslation
        ? `
        <!-- BLOC TRADUCTION FRANCAISE (UNIQUEMENT DANS L'EMAIL DE TEST ADMIN) -->
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#fffbeb;border-radius:14px;overflow:hidden;border:2px dashed #D59B2B;margin-top:24px;">
            <tr>
                <td style="padding:22px 28px;font-size:14px;line-height:1.6;color:#1F2D3D;">
                    <p style="margin:0 0 8px 0;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#B88622;">
                        🇫🇷 Traduction française pour validation (${c.frenchTranslation.countryTitle}) — Non incluse lors de l'envoi réel
                    </p>
                    <p style="margin:0 0 12px 0;font-size:14px;font-weight:700;color:#1F2D3D;">
                        Objet : ${escapeHtml(c.frenchTranslation.subjectFr)}
                    </p>
                    <hr style="border:0;border-top:1px solid #fde68a;margin:12px 0;" />
                    <p style="margin:0 0 10px 0;font-weight:700;">${c.frenchTranslation.greetingFr}</p>
                    <p style="margin:0 0 10px 0;">${c.frenchTranslation.p1Fr}</p>
                    <p style="margin:0 0 8px 0;">${c.frenchTranslation.p2Fr}</p>
                    <ul style="margin:0 0 12px 18px;padding:0;">
                        ${c.frenchTranslation.bulletsFr.map((b) => `<li style="margin-bottom:6px;">${b}</li>`).join("")}
                    </ul>
                    <p style="margin:0 0 10px 0;"><strong>✅ ${c.frenchTranslation.freeBoxTitleFr} :</strong> ${c.frenchTranslation.freeBoxBodyFr}</p>
                    <p style="margin:0 0 10px 0;"><strong>🏅 ${c.frenchTranslation.certBoxTitleFr} :</strong> ${c.frenchTranslation.certBoxBodyFr}</p>
                    <p style="margin:0;">${c.frenchTranslation.accessFr}</p>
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
                <!-- CARTE PRINCIPALE CHARTE CLAIRE DUCTEDEXPERT.COM -->
                <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(31,45,61,0.06);">
                    
                    <!-- HEADER CLAIR #FFFFFF + BORDURE OR #D59B2B -->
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
                        <td style="padding:30px 32px 28px 32px;font-size:15px;line-height:1.65;color:#334155;">
                            <p style="margin:0 0 16px 0;font-size:18px;font-weight:800;color:#1F2D3D;">
                                ${c.greeting}
                            </p>

                            <p style="margin:0 0 14px 0;">
                                ${c.p1}
                            </p>

                            <p style="margin:0 0 12px 0;">
                                ${c.p2}
                            </p>

                            <ul style="margin:0 0 20px 18px;padding:0;color:#334155;">
                                ${bulletsHtml}
                            </ul>

                            <!-- APERCU DE LA FICHE EN LIGNE AVEC LOGO OFFICIEL -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #D59B2B;border-radius:10px;margin:20px 0;">
                                <tr>
                                    <td style="padding:18px 20px;">
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                            <tr>
                                                ${logoCellHtml}
                                                <td valign="middle">
                                                    <div style="display:inline-block;background-color:#fef3c7;color:#92400e;font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;margin-bottom:6px;">
                                                        ${escapeHtml(c.cardBadge)}
                                                    </div>
                                                    <div style="font-size:16px;font-weight:800;color:#1F2D3D;margin-bottom:4px;">
                                                        ${company} — ${city}
                                                    </div>
                                                    ${c.websiteDisplay ? `<div style="font-size:13px;color:#475569;margin-bottom:2px;">🌐 ${escapeHtml(c.cardLinkLabel)} <a href="${c.websiteHref}" target="_blank" style="color:#1F2D3D;font-weight:600;text-decoration:underline;">${c.websiteDisplay}</a></div>` : ""}
                                                    ${phone ? `<div style="font-size:13px;color:#475569;">📞 ${escapeHtml(c.cardPhoneLabel)} <strong>${phone}</strong></div>` : ""}
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- BOUTON CTA VERS FICHE PUBLIQUE -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0;">
                                <tr>
                                    <td align="center">
                                        <a href="${escapeHtml(c.profileUrl)}" target="_blank" style="display:inline-block;background-color:#D59B2B;color:#ffffff;font-size:15px;font-weight:800;text-decoration:none;padding:14px 26px;border-radius:9px;">
                                            ${escapeHtml(c.ctaButton)}
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- ENCADRE GRATUITE SANS ADHESION -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin:18px 0;">
                                <tr>
                                    <td style="padding:16px 20px;">
                                        <p style="margin:0 0 6px 0;font-size:14px;font-weight:800;color:#1F2D3D;">
                                            ${c.freeTitle}
                                        </p>
                                        <p style="margin:0;font-size:13.5px;line-height:1.6;color:#475569;">
                                            ${c.freeText}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- ENCADRE LABEL DE CERTIFICATION -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#fffdf7;border:1px solid #f3d999;border-radius:10px;margin:18px 0 22px 0;">
                                <tr>
                                    <td style="padding:16px 20px;">
                                        <p style="margin:0 0 6px 0;font-size:14px;font-weight:800;color:#1F2D3D;">
                                            ${c.certTitle}
                                        </p>
                                        <p style="margin:0;font-size:13.5px;line-height:1.6;color:#475569;">
                                            ${c.certText}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:20px 0 0 0;font-size:14px;color:#334155;">
                                ${escapeHtml(c.signOff)}<br />
                                <strong style="color:#1F2D3D;">${escapeHtml(c.teamName)}</strong><br />
                                <a href="https://www.ductedexpert.com/${c.lang}" target="_blank" style="color:#B88622;text-decoration:none;font-weight:600;">www.ductedexpert.com</a> • <a href="mailto:contact@gainable.fr" style="color:#64748b;text-decoration:none;">contact@gainable.fr</a>
                            </p>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                        <td align="center" style="background-color:#f8fafc;padding:16px 24px;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.5;color:#64748b;">
                            ${escapeHtml(c.footerNote)}
                        </td>
                    </tr>
                </table>

                ${frenchMirrorBlock}
            </td>
        </tr>
    </table>
</body>
</html>`;

    const text = `${c.greeting}\n\n${c.profileUrl}\n\n${c.certTitle}: contact@gainable.fr\n\n${c.signOff}\n${c.teamName}`;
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

    console.log(`📋 Manifest chargé : ES=${byCountry.ES.length}, IT=${byCountry.IT.length}, DE=${byCountry.DE.length}`);

    // Always write HTML previews for ES, IT, DE (with French translation block for easy local inspection too)
    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
    for (const cc of ["ES", "IT", "DE"]) {
        const sample = byCountry[cc][0];
        if (!sample) continue;
        const previewMail = buildEmailDocument(cc, sample, { includeFrenchTranslation: true });
        const previewPath = path.join(PREVIEW_DIR, `preview_selection_${cc.toLowerCase()}_ductedexpert.html`);
        fs.writeFileSync(previewPath, previewMail.html, "utf8");
        console.log(`👁️ Aperçu HTML [${cc}] enregistré : ${previewPath}`);
    }

    // Mode TEST -> envoie 3 emails (ES, IT, DE) avec la copie française uniquement à contact@gainable.fr
    const resolveSenderAddress = () => {
        if (process.env.RESEND_FROM_EMAIL) {
            const addr = process.env.RESEND_FROM_EMAIL.replace(/.*<|>.*/g, "").trim();
            return `DuctedExpert.com <${addr}>`;
        }
        return "DuctedExpert.com <contact@gainable.fr>";
    };

    if (testArg) {
        const targetCountries = ["ES", "IT", "DE"].filter((c) => countryArg === "ALL" || countryArg === c);
        for (const cc of targetCountries) {
            const sample = byCountry[cc][0];
            if (!sample) continue;
            const mail = buildEmailDocument(cc, sample, { includeFrenchTranslation: true });
            const flag = cc === "ES" ? "🇪🇸 ES" : cc === "IT" ? "🇮🇹 IT" : "🇩🇪 DE";
            const res = await resend.emails.send({
                from: resolveSenderAddress(),
                replyTo: "contact@gainable.fr",
                to: [testArg.trim()],
                subject: `[TEST ${flag} + Copie FR] ${mail.subject}`,
                html: mail.html,
                text: mail.text,
            });
            if (res.error) {
                console.error(`❌ Erreur envoi test [${cc}] : ${res.error.message}`);
            } else {
                console.log(`✅ Email de TEST [${cc} + Traduction FR] envoyé uniquement à ${testArg} (Resend ID: ${res.data?.id})`);
            }
            await sleep(1100);
        }
        return;
    }

    if (!sendNow && !scheduleArg) {
        console.log("ℹ️ Mode APERÇU uniquement (aucun email envoyé aux 120 entreprises).");
        return;
    }

    // Mode ENVOI RÉEL (uniquement après GO explicite, SANS le bloc de traduction française)
    const targetList = manifest.companies.filter((x) => countryArg === "ALL" || x.countryCode === countryArg);
    const previousLog = fs.existsSync(SEND_LOG_PATH) ? JSON.parse(fs.readFileSync(SEND_LOG_PATH, "utf8")) : {};

    let sentCount = 0;
    let errorCount = 0;

    for (let i = 0; i < targetList.length; i++) {
        const item = targetList[i];
        const em = (item.email || "").trim().toLowerCase();
        if (!em || em.endsWith("@gainable.fr") || em.endsWith("@ductedexpert.com")) continue;
        if (previousLog[em]?.status === "sent" || previousLog[em]?.status === "scheduled") {
            console.log(`[${i + 1}/${targetList.length}] ⏭️ Déjà envoyé : ${em}`);
            continue;
        }

        const mail = buildEmailDocument(item.countryCode, item, { includeFrenchTranslation: false });
        const payload = {
            from: resolveSenderAddress(),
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
            console.log(`[${i + 1}/${targetList.length}] ✅ [${item.countryCode}] -> ${em} (${item.companyName}) [ID: ${res.data?.id}]`);
            previousLog[em] = {
                status: scheduleArg ? "scheduled" : "sent",
                countryCode: item.countryCode,
                resendId: res.data?.id,
                companyName: item.companyName,
                profileUrl: item.profileUrl,
                timestamp: new Date().toISOString(),
            };
        }
        fs.writeFileSync(SEND_LOG_PATH, JSON.stringify(previousLog, null, 2), "utf8");
        await sleep(1200);
    }

    console.log(`\n🎉 Terminé ! Envoyés: ${sentCount} | Erreurs: ${errorCount}`);
})();
