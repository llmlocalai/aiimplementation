import Link from "next/link";
import { t } from "../../../../../lib/i18n";
import { LANGS, listJournal, readDoc } from "../../../../../lib/content";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => listJournal().map((slug) => ({ lang, slug })));
}

export default async function Entry({ params }) {
  const { lang, slug } = await params;
  const s = t[lang] ?? t.en;
  const { meta, html } = readDoc(`journal/${slug}`, lang);
  return (
    <>
      <p><Link href={`/${lang}/journal`}>← {s.back}</Link></p>
      <h1>{meta.title}</h1>
      <p className="muted">{String(meta.date ?? "")} · {s.model}: {meta.model}</p>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
