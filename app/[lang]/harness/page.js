import TrackIndex from "../../../components/TrackIndex";
import { lectureUi } from "../../../lib/lectureUi";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const u = lectureUi(lang);
  return { title: u.harness, description: u.harnessIntro };
}

export default async function Page({ params }) {
  const { lang } = await params;
  return <TrackIndex lang={lang} track="harness" />;
}
