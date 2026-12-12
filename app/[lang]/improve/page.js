import Link from "next/link";
import { listConcepts, pick, colorOf } from "../../../lib/loop";
import { getUi } from "../../../lib/ui";
import { ConceptIcon } from "../../../lib/icons";
import { IMPROVE_DIAGRAMS } from "../../../components/diagrams/improve";
import { listAudits } from "../../../lib/audit";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  return { title: s.improveTitle, description: s.improveIntro };
}

export default async function ImproveIndex({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  const all = listConcepts("improve");
  const Ladder = IMPROVE_DIAGRAMS["improvement-loop"];
  const latest = listAudits()[0];
  const zh = lang === "zh";
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href={`/${lang}`}>{s.home}</Link><span>/</span><span aria-current="page">{s.improveTitle}</span>
      </nav>
      <header className="c-head" style={{ "--c": "var(--c4)" }}>
        <span className="eyebrow">{all.length} {zh ? "个概念 · 第二板块" : "concepts · section two"}</span>
        <h1>{s.improveTitle}</h1>
        <p className="lede">{s.improveIntro}</p>
        <div className="sec-tabs">
          {all[0] && <Link className="btn primary" href={`/${lang}/improve/${all[0].id}`}>{s.improveStart} →</Link>}
          <Link className="btn" href={`/${lang}/improve/audit`}>{s.auditCta}{latest ? ` · v${latest.version}` : ""}</Link>
        </div>
      </header>
      <ol className="loop-list" style={{ listStyle: "none", padding: 0, margin: "28px 0 40px" }}>
        {all.map((c) => (
          <li key={c.id}>
            <Link href={`/${lang}/improve/${c.id}`} className="loop-row" style={{ "--c": `var(--${colorOf(c.order + 3)})` }}>
              <span className="n">{String(c.order).padStart(2, "0")}</span>
              <span>
                <h3><span style={{ color: "var(--c)", marginRight: 8, verticalAlign: "-4px", display: "inline-block" }}><ConceptIcon id={c.id} size={20} /></span>{pick(c.title, lang)}</h3>
                <p>{pick(c.hook, lang)}</p>
              </span>
              <span className="go">{c.readMinutes} {s.minRead} →</span>
            </Link>
          </li>
        ))}
      </ol>
      {Ladder && (
        <section className="section">
          <div className="section-head"><div><h2>{s.secSee}</h2><p>{zh ? "同一个循环，作用在五个不同的层级上。层级越高，一次改进影响的未来运行越多，出错的代价也越大。" : "The same loop, aimed at five different levels. The higher the level, the more future runs one improvement touches, and the more a mistake costs."}</p></div></div>
          <Ladder lang={lang} />
        </section>
      )}
    </>
  );
}
