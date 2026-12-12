import Link from "next/link";
import { listConcepts, pick, colorOf } from "../../../lib/loop";
import { getUi } from "../../../lib/ui";
import { ConceptIcon } from "../../../lib/icons";
import { DIAGRAMS } from "../../../components/diagrams";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  return { title: s.loopTitle, description: s.loopIntro };
}

export default async function LoopIndex({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  const all = listConcepts();
  const Trace = DIAGRAMS["the-loop"];
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href={`/${lang}`}>{s.home}</Link><span>/</span><span aria-current="page">{s.loopTitle}</span>
      </nav>
      <header className="section-head" style={{ display: "block", marginTop: 8 }}>
        <span className="eyebrow">{all.length} {lang === "zh" ? "个概念" : "concepts"}</span>
        <h1 style={{ margin: "10px 0 12px" }}>{s.loopTitle}</h1>
        <p className="lede" style={{ fontSize: "var(--fs-lg)" }}>{s.loopIntro}</p>
      </header>
      <ol className="loop-list" style={{ listStyle: "none", padding: 0, margin: "28px 0 40px" }}>
        {all.map((c) => {
          const col = colorOf(c.order);
          return (
            <li key={c.id}>
              <Link href={`/${lang}/loop/${c.id}`} className="loop-row" style={{ "--c": `var(--${col})` }}>
                <span className="n">{String(c.order).padStart(2, "0")}</span>
                <span>
                  <h3>{pick(c.title, lang)}</h3>
                  <p>{pick(c.hook, lang)}</p>
                </span>
                <span className="go">{c.readMinutes} {s.minRead} →</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {Trace && (
        <section className="section">
          <div className="section-head"><div><h2>{s.secSee}</h2></div></div>
          <Trace lang={lang} />
        </section>
      )}
    </>
  );
}
