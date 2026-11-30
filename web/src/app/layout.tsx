import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import Footer from '@/components/layout/Footer';
import FloatingButtons from '@/components/layout/FloatingButtons';
import Header from '@/components/layout/Header';
import TopBar from '@/components/layout/TopBar';
import CustomScripts from '@/components/layout/CustomScripts';
import { getCategories, getSettings } from '@/lib/api';
import { SITE_URL } from '@/lib/utils';
import type { Settings } from '@/types';
import './globals.css';

const beVietnam = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const s = (await getSettings())?.data.settings;
  const title = s?.defaultSeo?.metaTitle || s?.siteName || 'Khử Tĩnh Điện';
  const description = s?.defaultSeo?.metaDescription;
  const image = s?.defaultSeo?.ogImage || s?.logo;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: s?.siteName ? `%s - ${s.siteName}` : '%s' },
    description,
    openGraph: { type: 'website', locale: 'vi_VN', siteName: s?.siteName, title, description, images: image ? [{ url: image }] : undefined },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
    icons: s?.favicon ? { icon: s.favicon } : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settingsRes, catRes] = await Promise.all([getSettings(), getCategories()]);
  const settings: Settings = settingsRes?.data.settings ?? {};
  const menu = settingsRes?.data.menus.header ?? [];

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.companyName || settings.siteName,
    url: SITE_URL,
    logo: settings.logo,
    image: settings.logo,
    telephone: settings.hotline,
    email: settings.emails?.[0],
    address: settings.address ? { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'VN' } : undefined,
    openingHours: settings.workingHours,
  };

  return (
    <html lang="vi">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </head>
      <body className={`${beVietnam.variable} font-sans antialiased`}>
        <TopBar s={settings} />
        <Header settings={settings} menu={menu} />
        <main>{children}</main>
        <Footer s={settings} categories={catRes?.data ?? []} />
        <FloatingButtons s={settings} />
        <CustomScripts html={settings.scripts?.head} id="head" />
        <CustomScripts html={settings.scripts?.body} id="body" />
      </body>
    </html>
  );
}
