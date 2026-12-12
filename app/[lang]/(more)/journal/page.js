import Link from "next/link";
import { t } from "../../../../lib/i18n";
import { listJournal, readDoc } from "../../../../lib/content";

export default async function Journal({ params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  const entries = listJournal().map((slug) => ({ slug, ...readDoc(`journal/${slug}`, lang) }));
  return (
    <>
      <h1>{s.navJournal}</h1>
      {entries.map((e) => (
        <Link key={e.slug} className="card" href={`/${lang}/journal/${e.slug}`}>
          <strong>{e.meta.title}</strong>
          <div className="muted">{String(e.meta.date ?? "")} · {e.meta.model}</div>
        </Link>
      ))}
    </>
  );
}
