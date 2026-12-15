import { NextResponse } from "next/server";
import {
    validateAndBuildRegistrationPayload,
    createUserAndExpertFromPayload,
    sendRegistrationConfirmationEmail,
    createDeferredStripeRegistration,
    buildAuthCookieHeader,
} from "@/lib/registration-flow";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const origin = req.headers.get("origin") || "";

        const validation = await validateAndBuildRegistrationPayload(body);
        if (!validation.ok) {
            return NextResponse.json({ message: validation.message }, { status: validation.status });
        }

        const { payload, isFreeDirect } = validation;

        // 1. FREE DIRECT REGISTRATION (Engineering Office / Bureau d'étude)
        // -> Account created immediately + localized DuctedExpert confirmation email sent + auto-logged in!
        if (isFreeDirect) {
            const created = await createUserAndExpertFromPayload(payload);

            await sendRegistrationConfirmationEmail({
                to: payload.email,
                nomEntreprise: payload.nomEntreprise,
                representativeName: payload.representativeName,
                expertType: payload.expertType,
                locale: payload.locale,
                paidActivated: false,
            });

            const authCookie = buildAuthCookieHeader(created.user, true);

            return NextResponse.json(
                {
                    mode: "DIRECT_REGISTERED",
                    message: "Account created successfully",
                    userId: created.user.id,
                    expertId: created.expert.id,
                    slug: created.expert.slug,
                    nomEntreprise: created.expert.nom_entreprise,
                    locale: payload.locale,
                    autoConnected: true,
                },
                {
                    status: 201,
                    headers: { "Set-Cookie": authCookie },
                }
            );
        }

        // 2. PAID REGISTRATION (HVAC & Air Conditioning Company)
        // -> Deferred creation after Stripe payment succeeds (same clean flow as Gainable.fr)
        const baseUrl = origin || process.env.NEXT_PUBLIC_APP_URL || "https://www.ductedexpert.com";

        const deferred = await createDeferredStripeRegistration({
            payload,
            baseUrl,
        });

        return NextResponse.json(
            {
                mode: "STRIPE_CHECKOUT",
                message: "Redirecting to secure Stripe Checkout",
                checkoutUrl: deferred.checkoutUrl,
                attemptId: deferred.attemptId,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("DuctedExpert Registration Error:", error);
        return NextResponse.json(
            { message: "Registration initialization error: " + (error?.message || String(error)) },
            { status: 500 }
        );
    }
}
