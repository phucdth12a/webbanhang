import { notFound } from 'next/navigation';
import LeadForm from '@/components/forms/LeadForm';
import PageHeader from '@/components/page/PageHeader';
import Container from '@/components/ui/Container';
import RichContent from '@/components/ui/RichContent';
import { getPage, getSettings } from '@/lib/api';
import { pageMetadata } from '@/lib/pages';

export const revalidate = 300;
export const generateMetadata = () => pageMetadata('lien-he', 'Liên hệ');

export default async function ContactPage() {
  const [pageRes, settingsRes] = await Promise.all([getPage('lien-he'), getSettings()]);
  const page = pageRes?.data;
  if (!page) notFound();
  const s = settingsRes?.data.settings ?? {};
  return (
    <>
      <PageHeader title={page.title} subtitle={page.subtitle} crumb="Liên hệ" />
      <Container className="py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr]">
          <div>
            <RichContent html={page.content} plain />
            {s.mapEmbedUrl && (
              <iframe src={s.mapEmbedUrl} title="Bản đồ" loading="lazy" className="mt-6 h-72 w-full rounded-xl border border-border" referrerPolicy="no-referrer-when-downgrade" />
            )}
          </div>
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-1 text-[22px] font-extrabold text-[#0e2a47]">{s.texts?.contactFormTitle || 'Gửi Yêu Cầu Tư Vấn & Khảo Sát'}</h2>
            <p className="mb-6 text-[14px] text-slate-600">{s.texts?.contactFormIntro || 'Quý khách vui lòng để lại thông tin nhu cầu thiết bị hoặc mô tả vấn đề tĩnh điện, chúng tôi sẽ phản hồi trong vòng 15 phút.'}</p>
            <LeadForm type="contact" interestOptions={s.interestOptions} successMessage={s.texts?.leadSuccessMessage} />
          </div>
        </div>
      </Container>
    </>
  );
}
