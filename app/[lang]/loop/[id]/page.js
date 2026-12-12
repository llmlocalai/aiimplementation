import { notFound } from "next/navigation";
import { listConcepts, getConcept, pick } from "../../../../lib/loop";
import { getUi } from "../../../../lib/ui";
import { DIAGRAMS } from "../../../../components/diagrams";
import ConceptArticle from "../../../../components/ConceptArticle";

export const dynamicParams = false;

export function generateStaticParams() {
  return listConcepts("loop").map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const c = getConcept(id, "loop");
  return c ? { title: pick(c.title, lang), description: pick(c.hook, lang) } : {};
}

export default async function LoopConceptPage({ params }) {
  const { lang, id } = await params;
  if (!getConcept(id, "loop")) notFound();
  return <ConceptArticle lang={lang} id={id} section="loop" sectionTitle={getUi(lang).loopTitle} diagrams={DIAGRAMS} />;
}
