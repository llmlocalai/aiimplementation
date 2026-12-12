import { notFound } from "next/navigation";
import { listLessons, getLesson } from "../../../../lib/lecture";
import { pick } from "../../../../lib/loop";
import LessonArticle from "../../../../components/LessonArticle";

export const dynamicParams = false;

export function generateStaticParams() {
  return listLessons("harness").map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const l = getLesson("harness", id);
  return l ? { title: pick(l.title, lang), description: pick(l.hook, lang) } : {};
}

export default async function Page({ params }) {
  const { lang, id } = await params;
  if (!getLesson("harness", id)) notFound();
  return <LessonArticle lang={lang} track="harness" id={id} />;
}
