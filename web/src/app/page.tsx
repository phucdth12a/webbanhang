import type { Metadata } from 'next';
import HomeSections from '@/components/home/HomeSections';
import Container from '@/components/ui/Container';
import { getHome, getSettings } from '@/lib/api';

export const revalidate = 300;

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  const [homeRes, settingsRes] = await Promise.all([getHome(), getSettings()]);
  if (!homeRes) {
    return (
      <Container className="py-24 text-center">
        <h1 className="mb-2 text-2xl font-bold">Không tải được dữ liệu</h1>
        <p className="text-slate-500">Vui lòng thử lại sau ít phút.</p>
      </Container>
    );
  }
  return <HomeSections sections={homeRes.data.sections} settings={settingsRes?.data.settings ?? {}} total={homeRes.data.totalProducts} />;
}
