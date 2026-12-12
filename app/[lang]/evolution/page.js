import fs from "node:fs";
import path from "node:path";
import { t } from "../../../lib/i18n";
import Evolution from "../../../lib/Evolution";

export default async function Page({ params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  const { events } = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/evolution/timeline.json"), "utf8"));
  events.sort((a, b) => a.date.localeCompare(b.date));
  const ui = { all: s.all, block: s.block, source: s.source, kinds: s.kinds };
  return (
    <div className="legacy">
      <h1>{s.evoTitle}</h1>
      <p className="muted">{s.evoIntro}</p>
      <Evolution events={events} blocks={s.blockNames} lang={lang} ui={ui} />
    </div>
  );
}
