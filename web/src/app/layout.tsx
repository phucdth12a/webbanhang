import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import Footer from '@/components/layout/Footer';
import FloatingButtons from '@/components/layout/FloatingButtons';
import Header from '@/components/layout/Header';
import TopBar from '@/components/layout/TopBar';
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
  return {
    metadataBase: new URL(SITE_URL),
    title: s?.defaultSeo?.metaTitle || s?.siteName || 'Khử Tĩnh Điện',
    description: s?.defaultSeo?.metaDescription,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settingsRes, catRes] = await Promise.all([getSettings(), getCategories()]);
  const settings: Settings = settingsRes?.data.settings ?? {};
  const menu = settingsRes?.data.menus.header ?? [];

  return (
    <html lang="vi">
      <body className={`${beVietnam.variable} font-sans antialiased`}>
        <TopBar s={settings} />
        <Header settings={settings} menu={menu} />
        <main>{children}</main>
        <Footer s={settings} categories={catRes?.data ?? []} />
        <FloatingButtons s={settings} />
      </body>
    </html>
  );
}
