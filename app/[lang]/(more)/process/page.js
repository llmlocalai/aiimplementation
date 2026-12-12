import fs from "node:fs";
import path from "node:path";
import { t } from "../../../../lib/i18n";

function load() {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/process/timeline.json"), "utf8"));
}

export default async function Process({ params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  const { types, steps } = load();
  const L = lang === "zh" ? "zh" : "en";
  return (
    <>
      <h1>{s.processTitle}</h1>
      <p className="muted">{s.processIntro}</p>
      <div className="legend">
        {Object.entries(types).map(([k, v]) => (
          <span key={k} className="tag" style={{ background: v.color }}>{v[L]}</span>
        ))}
      </div>
      <ol className="timeline">
        {steps.map((st, i) => {
          const ty = types[st.type];
          const x = st[L];
          return (
            <li key={i} style={{ "--c": ty.color }}>
              <div className="when">{st.t}</div>
              <div className="step">
                <span className="tag" style={{ background: ty.color }}>{ty[L]}</span>
                <a className="blk" href={`/${lang}/blocks`}>{s.block} {st.block}</a>
                <div className="stitle">{x.title}</div>
                <div>{x.did}</div>
                <div className="why"><strong>{s.why}</strong> {x.why}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
