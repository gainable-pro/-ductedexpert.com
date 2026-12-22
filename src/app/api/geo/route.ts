import { NextResponse } from "next/server";
import { normalizeCountryIso } from "@/components/seo/JsonLd";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    const rawIpCountry =
        request.headers.get("x-vercel-ip-country") ||
        request.headers.get("cf-ipcountry") ||
        "";
    const testCountry = searchParams.get("testCountry");
    const ipCountry = testCountry
        ? normalizeCountryIso(testCountry, "")
        : rawIpCountry
          ? normalizeCountryIso(rawIpCountry, "")
          : "";

    const latStr = request.headers.get("x-vercel-ip-latitude");
    const lngStr = request.headers.get("x-vercel-ip-longitude");
    const testLat = searchParams.get("testLat");
    const testLng = searchParams.get("testLng");

    const parsedLat = testLat ? parseFloat(testLat) : latStr ? parseFloat(latStr) : undefined;
    const parsedLng = testLng ? parseFloat(testLng) : lngStr ? parseFloat(lngStr) : undefined;

    const lat = parsedLat !== undefined && Number.isFinite(parsedLat) ? parsedLat : undefined;
    const lng = parsedLng !== undefined && Number.isFinite(parsedLng) ? parsedLng : undefined;
    const city = request.headers.get("x-vercel-ip-city") || "";

    return NextResponse.json(
        {
            country: ipCountry,
            ipCountry,
            lat,
            lng,
            city,
        },
        {
            headers: {
                "Cache-Control": "private, no-store, max-age=0",
            },
        }
    );
}
