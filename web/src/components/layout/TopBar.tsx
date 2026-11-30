import { Mail, MapPin, Phone } from 'lucide-react';
import Container from '@/components/ui/Container';
import { phoneDigits } from '@/lib/utils';
import type { Settings } from '@/types';

const paths = {
  facebook: 'M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z',
  instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.3 6a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
  youtube: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z',
} as const;

function Social({ name, size = 14 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export default function TopBar({ s }: { s: Settings }) {
  const email = s.emails?.[0];
  const socials = [
    { href: s.socials?.facebook, name: 'facebook' as const, label: 'Facebook' },
    { href: s.socials?.instagram, name: 'instagram' as const, label: 'Instagram' },
    { href: s.socials?.youtube, name: 'youtube' as const, label: 'YouTube' },
  ].filter((x) => x.href);

  return (
    <div className="bg-[#0d386d] text-[12.5px] text-white">
      <Container className="flex min-h-[34px] max-w-[1400px] items-center justify-between gap-4 py-1.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {s.address && (
            <span className="hidden items-center gap-1.5 lg:inline-flex">
              <MapPin size={13} className="text-accent-light" /> {s.address}
            </span>
          )}
          {s.hotline && (
            <a href={`tel:${phoneDigits(s.hotline)}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Phone size={13} className="text-accent-light" /> Hotline/Zalo: <b>{s.hotline}</b>
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="hidden items-center gap-1.5 hover:text-white md:inline-flex">
              <Mail size={13} className="text-accent-light" /> {email}
            </a>
          )}
        </div>
        <div className="flex items-center gap-4">
          {s.tagline && <span className="hidden items-center gap-1.5 xl:inline-flex"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-accent-light" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>{s.tagline}</span>}
          {socials.length > 0 && (
            <div className="flex items-center gap-2.5">
              {socials.map(({ href, name, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="hover:text-accent-light">
                  <Social name={name} />
                </a>
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
