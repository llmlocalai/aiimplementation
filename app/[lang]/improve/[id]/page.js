import { notFound } from "next/navigation";
import { listConcepts, getConcept, pick } from "../../../../lib/loop";
import { getUi } from "../../../../lib/ui";
import { IMPROVE_DIAGRAMS } from "../../../../components/diagrams/improve";
import ConceptArticle from "../../../../components/ConceptArticle";

export const dynamicParams = false;

export function generateStaticParams() {
  return listConcepts("improve").map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const c = getConcept(id, "improve");
  return c ? { title: pick(c.title, lang), description: pick(c.hook, lang) } : {};
}

export default async function ImproveConceptPage({ params }) {
  const { lang, id } = await params;
  if (!getConcept(id, "improve")) notFound();
  return <ConceptArticle lang={lang} id={id} section="improve" sectionTitle={getUi(lang).improveTitle} diagrams={IMPROVE_DIAGRAMS} />;
}
