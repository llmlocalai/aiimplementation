import { t } from "../../../../lib/i18n";
import { readDoc } from "../../../../lib/content";

export default async function Blocks({ params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  const { meta, html } = readDoc("capability-map", lang);
  return (
    <>
      <h1>{meta.title}</h1>
      <p className="muted">{s.asOf} {String(meta.as_of ?? "")} · {s.model}: {meta.model}</p>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
