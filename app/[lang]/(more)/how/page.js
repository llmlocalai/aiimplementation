import fs from "node:fs";
import path from "node:path";
import { t } from "../../../../lib/i18n";
import Scene from "../../../../lib/Scene";

export default async function How({ params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  const { scenes } = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/how/scenes.json"), "utf8"));
  const ui = { prev: s.prev, next: s.next, play: s.play, pause: s.pause, aha: s.aha };
  return (
    <>
      <h1>{s.howTitle}</h1>
      <p className="muted">{s.howIntro}</p>
      {scenes.map((sc) => <Scene key={sc.id} scene={sc} lang={lang} ui={ui} />)}
    </>
  );
}
