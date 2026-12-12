import { t } from "../../../../lib/i18n";
import { readDoc } from "../../../../lib/content";

export default async function Exams({ params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  const { meta, html } = readDoc("exams", lang);
  return (
    <>
      <h1>{meta.title}</h1>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
