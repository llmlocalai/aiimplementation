import Link from "next/link";
import { t } from "../../lib/i18n";
import { listJournal, readDoc } from "../../lib/content";

export default async function Home({ params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  const intent = readDoc("intent", lang);
  const entries = listJournal().slice(0, 3).map((slug) => ({ slug, ...readDoc(`journal/${slug}`, lang) }));
  return (
    <>
      <h1>{s.heroTitle}</h1>
      <p className="muted">{s.heroBody}</p>
      <div className="cta">
        <Link className="btn" href={`/${lang}/how`}>{s.navHow}</Link>
        <Link className="btn alt" href={`/${lang}/blocks`}>{s.ctaBlocks}</Link>
        <Link className="btn alt" href={`/${lang}/evolution`}>{s.navEvo}</Link>
        <Link className="btn alt" href={`/${lang}/process`}>{s.navProcess}</Link>
        <Link className="btn alt" href={`/${lang}/journal`}>{s.ctaJournal}</Link>
      </div>
      <h2>{intent.meta.title}</h2>
      <article className="prose" dangerouslySetInnerHTML={{ __html: intent.html }} />
      <h2>{s.latest}</h2>
      {entries.map((e) => (
        <Link key={e.slug} className="card" href={`/${lang}/journal/${e.slug}`}>
          <strong>{e.meta.title}</strong>
          <div className="muted">{String(e.meta.date ?? "")} · {e.meta.model}</div>
        </Link>
      ))}
    </>
  );
}
