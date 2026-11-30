import { notFound } from 'next/navigation';
import PageHeader from '@/components/page/PageHeader';
import Container from '@/components/ui/Container';
import RichContent from '@/components/ui/RichContent';
import { getPage } from '@/lib/api';
import { pageMetadata } from '@/lib/pages';

export const revalidate = 300;

type Props = { params: { slug: string } };

export const generateMetadata = ({ params }: Props) => pageMetadata(params.slug, 'Trang');

/** Trang tĩnh do admin tạo thêm (các trang hệ thống như /gioi-thieu/ có route riêng). */
export default async function CmsPage({ params }: Props) {
  const page = (await getPage(params.slug))?.data;
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} subtitle={page.subtitle} crumb={page.title} />
      <Container className="py-10 md:py-14">
        <RichContent html={page.content} plain />
      </Container>
    </>
  );
}
