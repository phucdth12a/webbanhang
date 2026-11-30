import { notFound } from 'next/navigation';
import PageHeader from '@/components/page/PageHeader';
import Container from '@/components/ui/Container';
import RichContent from '@/components/ui/RichContent';
import { getPage } from '@/lib/api';
import { pageMetadata } from '@/lib/pages';

export const revalidate = 300;
export const generateMetadata = () => pageMetadata('gioi-thieu', 'Giới thiệu');

export default async function AboutPage() {
  const page = (await getPage('gioi-thieu'))?.data;
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} subtitle={page.subtitle} crumb="Giới thiệu" />
      <Container className="py-10 md:py-14">
        <RichContent html={page.content} plain />
      </Container>
    </>
  );
}
