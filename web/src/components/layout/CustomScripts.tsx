import Script from 'next/script';

/** Chèn mã nhúng (GA, pixel...) do admin nhập: tách các thẻ <script> rồi render bằng next/script. */
export default function CustomScripts({ html, id }: { html?: string; id: string }) {
  if (!html?.trim()) return null;
  const out: React.ReactNode[] = [];
  let i = 0;
  for (const m of Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))) {
    const src = m[1].match(/\bsrc=["']([^"']+)["']/i)?.[1];
    const key = `${id}-${i++}`;
    if (src) out.push(<Script key={key} src={src} strategy="afterInteractive" async={/\basync\b/i.test(m[1])} />);
    else if (m[2].trim()) out.push(<Script key={key} id={key} strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: m[2] }} />);
  }
  return <>{out}</>;
}
