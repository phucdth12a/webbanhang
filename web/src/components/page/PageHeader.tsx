import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';

export default function PageHeader({ title, subtitle, crumb }: { title: string; subtitle?: string; crumb: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#262626] via-primary-dark to-primary py-12 text-white md:py-16">
      <Container>
        <Breadcrumb light items={[{ label: 'Trang chủ', href: '/' }, { label: crumb }]} className="mb-4" />
        <h1 className="max-w-4xl text-[26px] font-extrabold uppercase leading-tight md:text-[36px]">{title}</h1>
        {subtitle && <p className="mt-3 max-w-3xl text-[15.5px] text-border md:text-[16.5px]">{subtitle}</p>}
      </Container>
    </section>
  );
}
