import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: idStr } = await params;
    const id = Number(idStr);

    if (id === 0) {
        return NextResponse.redirect('https://www.ductedexpert.com/sitemap.xml', 308);
    }

    // Legacy 1.xml..12.xml mass French article sitemap chunks are permanently purged
    return new NextResponse('Gone', {
        status: 410,
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'X-Robots-Tag': 'noindex',
            'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
    });
}
