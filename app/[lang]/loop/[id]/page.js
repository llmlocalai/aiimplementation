import Link from "next/link";
import { notFound } from "next/navigation";
import { listConcepts, getConcept, pick, md, colorOf } from "../../../../lib/loop";
import { getUi } from "../../../../lib/ui";
import { ConceptIcon } from "../../../../lib/icons";
import { DIAGRAMS } from "../../../../components/diagrams";
import CopyButton from "../../../../components/CopyButton";

export const dynamicParams = false;

export function generateStaticParams() {
  return listConcepts().map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const c = getConcept(id);
  return c ? { title: pick(c.title, lang), description: pick(c.hook, lang) } : {};
}

const Prose = ({ text }) => <div className="prose" dangerouslySetInnerHTML={{ __html: md(text) }} />;

function Section({ id, k, title, children }) {
  return (
    <section id={id} className="c-sec">
      <h2><span className="k">{k}</span>{title}</h2>
      {children}
    </section>
  );
}

export default async function ConceptPage({ params }) {
  const { lang, id } = await params;
  const c = getConcept(id);
  if (!c) notFound();
  const s = getUi(lang);
  const all = listConcepts();
  const idx = all.findIndex((x) => x.id === id);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const Diagram = DIAGRAMS[id];
  const color = colorOf(c.order);
  const P = (f) => pick(f, lang);
  const secs = [
    ["plain", s.secPlain], Diagram && ["see", s.secSee], ["inside", s.secInside], ["why", s.secWhy],
    ["rule", s.secRule], ["trap", s.secTrap], ["analogy", s.secAnalogy], ["timeline", s.secTimeline],
    ["do", s.secDo], ["yours", s.secYours], ["check", s.secCheck], ["sources", s.secSources],
  ].filter(Boolean);
  const num = (k) => String(secs.findIndex(([x]) => x === k) + 1).padStart(2, "0");
  const titleOf = (rid) => all.find((x) => x.id === rid);

  return (
    <article className={color} style={{ "--c": `var(--${color})` }}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href={`/${lang}`}>{s.home}</Link><span>/</span>
        <Link href={`/${lang}/loop`}>{s.loopTitle}</Link><span>/</span>
        <span aria-current="page">{P(c.title)}</span>
      </nav>

      <header className="c-head">
        <div className="row between">
          <span className="eyebrow">{s.loopTitle} · {c.order} {s.of} {all.length}</span>
          <span className="glyph" style={{ color: "var(--c)" }}><ConceptIcon id={id} size={30} /></span>
        </div>
        <h1>{P(c.title)}</h1>
        <p className="lede">{P(c.hook)}</p>
        <div className="meta">
          <span className="chip">⏱ {c.readMinutes} {s.minRead}</span>
          <span className="chip">✓ {s.lastChecked} {c.lastChecked}</span>
          <span className="chip">{c.sources.length} {s.sourcesN}</span>
        </div>
      </header>

      <div className="numbers">
        {c.numbers.map((n) => (
          <div key={n.value + n.label.en} className="stat" style={{ "--c": "var(--c)" }}>
            <b>{n.value}</b>
            <span>{P(n.label)}</span>
            {n.src && <a href={n.src} target="_blank" rel="noreferrer">↗ {new URL(n.src).hostname.replace("www.", "")}</a>}
          </div>
        ))}
      </div>

      <div className="c-layout">
        <div>
          <Section id="plain" k={num("plain")} title={s.secPlain}><Prose text={P(c.plain)} /></Section>
          {Diagram && <Section id="see" k={num("see")} title={s.secSee}><Diagram lang={lang} /></Section>}
          <Section id="inside" k={num("inside")} title={s.secInside}><Prose text={P(c.inside)} /></Section>
          <Section id="why" k={num("why")} title={s.secWhy}><Prose text={P(c.why)} /></Section>
          <Section id="rule" k={num("rule")} title={s.secRule}>
            <div className="callout rule"><div className="eyebrow">✓ {s.secRule}</div><Prose text={P(c.rule)} /></div>
          </Section>
          <Section id="trap" k={num("trap")} title={s.secTrap}>
            <div className="callout trap"><div className="eyebrow">✕ {s.secTrap}</div><Prose text={P(c.trap)} /></div>
          </Section>
          <Section id="analogy" k={num("analogy")} title={s.secAnalogy}>
            <div className="callout analogy">
              <Prose text={P(c.analogy)} />
              <div className="breaks"><div className="eyebrow">⚠ {s.analogyBreaks}</div><Prose text={P(c.analogyBreaks)} /></div>
            </div>
          </Section>
          <Section id="timeline" k={num("timeline")} title={s.secTimeline}>
            <ol className="tl">
              {c.timeline.map((e, k) => (
                <li key={k}>
                  <div className="when"><b>{e.date}</b>{e.ver && <span className="chip">v{e.ver}</span>}{e.src && <a className="src" href={e.src} target="_blank" rel="noreferrer">{e.src.includes("CHANGELOG") ? s.kinds.changelog : s.kinds.post} ↗</a>}</div>
                  <div className="what prose" dangerouslySetInnerHTML={{ __html: md(e[lang] ?? e.en) }} />
                </li>
              ))}
            </ol>
          </Section>
          <Section id="do" k={num("do")} title={s.secDo}>
            <ol className="steps">
              {c.doNow.map((d, k) => {
                const code = lang === "zh" && d.codeZh ? d.codeZh : d.code;
                const isCmd = !d.codeZh;
                return (
                  <li key={k}>
                    <div>
                      <h3>{P(d.title)}</h3>
                      <Prose text={P(d.body)} />
                      {code && (
                        <div className="codebox">
                          <div className="codebox-bar"><span>{isCmd ? s.command : s.prompt}</span><CopyButton text={code} label={s.copy} done={s.copied} /></div>
                          <pre>{code}</pre>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Section>
          <Section id="yours" k={num("yours")} title={s.secYours}>
            <div className="yours"><div className="eyebrow">◆ {c.yours.project}</div><Prose text={c.yours[lang] ?? c.yours.en} /></div>
          </Section>
          <Section id="check" k={num("check")} title={s.secCheck}>
            {c.check.map((q, k) => (
              <details key={k} className="qa">
                <summary><span>{P(q.q)}</span><span className="reveal">{s.reveal}</span></summary>
                <div className="ans"><Prose text={P(q.a)} /></div>
              </details>
            ))}
          </Section>
          <Section id="sources" k={num("sources")} title={s.secSources}>
            <ul className="sources">
              {c.sources.map((x) => (
                <li key={x.u}><a href={x.u} target="_blank" rel="noreferrer"><span className="k">{s.kinds[x.k] ?? x.k}</span><span>{x.t} ↗</span></a></li>
              ))}
            </ul>
          </Section>
          {c.related?.length > 0 && (
            <section className="c-sec">
              <h2>{s.secRelated}</h2>
              <div className="grid g3">
                {c.related.map(titleOf).filter(Boolean).map((r) => (
                  <Link key={r.id} href={`/${lang}/loop/${r.id}`} className={`concept-card ${colorOf(r.order)}`} style={{ minHeight: 150 }}>
                    <span className="num">0{r.order}</span><h3>{pick(r.title, lang)}</h3><p>{pick(r.hook, lang)}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <nav className="pager">
            {prev && <Link href={`/${lang}/loop/${prev.id}`}><small>← {s.prev}</small><b>{pick(prev.title, lang)}</b></Link>}
            {next && <Link className="next" href={`/${lang}/loop/${next.id}`}><small>{s.next} →</small><b>{pick(next.title, lang)}</b></Link>}
          </nav>
        </div>
        <aside className="toc" aria-label={s.sections}>
          <span className="eyebrow">{s.sections}</span>
          {secs.map(([k, t]) => <a key={k} href={`#${k}`}>{num(k)} · {t}</a>)}
        </aside>
      </div>
    </article>
  );
}
