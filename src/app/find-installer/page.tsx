import TrouverInstallateurPage from '../trouver-installateur/page';
import { Metadata } from 'next';
import { getServerLocale } from '@/lib/server-locale';
import { getDictionary, getLocalizedAlternates, getLocalizedUrl } from '@/lib/i18n';

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    const canonicalUrl = `https://www.ductedexpert.com${getLocalizedUrl('findInstaller', locale)}`;

    return {
        title: `${dict.nav.experts} | DuctedExpert.com`,
        description: dict.home.metaDesc,
        alternates: {
            canonical: canonicalUrl,
            languages: getLocalizedAlternates('findInstaller'),
        },
    };
}

export default function FindInstallerPage() {
    return <TrouverInstallateurPage />;
}
