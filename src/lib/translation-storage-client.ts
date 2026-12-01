import crypto from "crypto";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const BUCKET_NAME = "translations-store";

let cachedWriteClient: SupabaseClient | null = null;

function getSupabasePublicBaseUrl(): string | null {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    return url ? url.replace(/\/+$/, "") : null;
}

function deriveTranslationWriteToken(): string | null {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) return null;
    try {
        const parsed = new URL(dbUrl);
        if (!parsed.password) return null;
        return crypto
            .createHash("sha256")
            .update("gainable-ducted-translations-v1:" + parsed.password)
            .digest("hex");
    } catch {
        return null;
    }
}

function getStorageWriteClient(): SupabaseClient | null {
    if (cachedWriteClient) return cachedWriteClient;
    const supabaseUrl = getSupabasePublicBaseUrl();
    const supabaseKey =
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const writeToken = deriveTranslationWriteToken();

    if (!supabaseUrl || !supabaseKey || !writeToken) return null;

    cachedWriteClient = createClient(supabaseUrl, supabaseKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
        global: {
            headers: {
                "x-translation-token": writeToken,
            },
        },
    });
    return cachedWriteClient;
}

function encodeStoragePath(storagePath: string): string {
    return storagePath
        .split("/")
        .filter(Boolean)
        .map((seg) => encodeURIComponent(seg))
        .join("/");
}

/**
 * Reads a pre-stored translation JSON from the isolated `translations-store` CDN bucket.
 * Never throws: returns null on 404 or network timeout so callers always fall back cleanly.
 */
export async function readTranslationJson<T>(
    storagePath: string,
    options?: { revalidate?: number; tags?: string[] }
): Promise<T | null> {
    const baseUrl = getSupabasePublicBaseUrl();
    if (!baseUrl) return null;

    const url = `${baseUrl}/storage/v1/object/public/${BUCKET_NAME}/${encodeStoragePath(storagePath)}`;
    try {
        const res = await fetch(url, {
            next: {
                revalidate: options?.revalidate ?? 3600,
                ...(options?.tags ? { tags: options.tags } : {}),
            },
            signal: AbortSignal.timeout(3500),
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

/**
 * Persists a translated JSON file into the isolated `translations-store` bucket.
 * Never throws so user-facing pages and API routes can never fail because of storage.
 */
export async function writeTranslationJson(
    storagePath: string,
    payload: unknown
): Promise<boolean> {
    try {
        const client = getStorageWriteClient();
        if (!client) return false;

        const cleanPath = storagePath.replace(/^\/+/, "");
        const body = Buffer.from(JSON.stringify(payload), "utf-8");

        const { error } = await client.storage.from(BUCKET_NAME).upload(cleanPath, body, {
            contentType: "application/json; charset=utf-8",
            cacheControl: "3600",
            upsert: true,
        });

        if (error) {
            console.warn(`[translations-store] write warning (${cleanPath}):`, error.message);
            return false;
        }
        return true;
    } catch (err) {
        console.warn("[translations-store] write exception:", err);
        return false;
    }
}

/**
 * Deletes stored translation files when an article is unpublished or deleted.
 */
export async function deleteTranslationPaths(storagePaths: string[]): Promise<void> {
    try {
        const client = getStorageWriteClient();
        if (!client || storagePaths.length === 0) return;
        const cleanPaths = storagePaths.map((p) => p.replace(/^\/+/, ""));
        await client.storage.from(BUCKET_NAME).remove(cleanPaths);
    } catch {
        // Non-blocking cleanup
    }
}
