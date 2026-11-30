import { notFound } from 'next/navigation';
import LeadForm from '@/components/forms/LeadForm';
import PageHeader from '@/components/page/PageHeader';
import Container from '@/components/ui/Container';
import RichContent from '@/components/ui/RichContent';
import { getPage, getSettings } from '@/lib/api';
import { pageMetadata } from '@/lib/pages';

export const revalidate = 300;
export const generateMetadata = () => pageMetadata('bao-gia', 'Yêu cầu báo giá');

export default async function QuotePage() {
  const [pageRes, settingsRes] = await Promise.all([getPage('bao-gia'), getSettings()]);
  const page = pageRes?.data;
  if (!page) notFound();
  const s = settingsRes?.data.settings ?? {};
  return (
    <>
      <PageHeader title={page.title} subtitle={page.subtitle} crumb="Báo giá" />
      <Container className="py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr]">
          <RichContent html={page.content} plain />
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-1 text-[22px] font-extrabold text-[#0e2a47]">{s.texts?.quoteFormTitle || 'Gửi Yêu Cầu Báo Giá'}</h2>
            <p className="mb-6 text-[14px] text-slate-600">{s.texts?.quoteFormIntro || 'Quý khách vui lòng điền thông tin bên dưới, chuyên viên sẽ phản hồi trong vòng 15 phút.'}</p>
            <LeadForm type="quote" interestOptions={s.interestOptions} successMessage={s.texts?.leadSuccessMessage} />
          </div>
        </div>
      </Container>
    </>
  );
}
