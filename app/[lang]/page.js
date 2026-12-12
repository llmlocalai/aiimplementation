import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import { listConcepts, pick, colorOf, mdInline } from "../../lib/loop";
import { getUi } from "../../lib/ui";
import { ConceptIcon } from "../../lib/icons";
import HeroRing from "../../components/HeroRing";
import HarnessGrowth from "../../components/lecture/HarnessGrowth";
import { listLessons } from "../../lib/lecture";
import { lectureUi } from "../../lib/lectureUi";

function latestEvents(n) {
  try {
    const file = path.join(process.cwd(), "content", "evolution", "timeline.json");
    const { events } = JSON.parse(fs.readFileSync(file, "utf8"));
    return [...events].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
  } catch {
    return [];
  }
}

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

export default async function Home({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  const all = listConcepts();
  const checked = all.map((c) => c.lastChecked).sort().at(-1);
  const events = latestEvents(6);
  const improve = listConcepts("improve");
  const u = lectureUi(lang);
  const harness = listLessons("harness");
  const frontier = listLessons("frontier");

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">{s.heroEyebrow} {checked}</span>
          <h1>{s.heroTitleA}<em>{s.heroTitleB}</em>{s.heroTitleC}</h1>
          <p className="lede">{s.heroLede}</p>
          <div className="cta">
            <Link className="btn primary" href={`/${lang}/harness`}>{s.heroStart} →</Link>
            <Link className="btn" href={`/${lang}/frontier`}>{s.heroChanged} →</Link>
          </div>
        </div>
        <div className="hero-art"><HeroRing lang={lang} /></div>
      </section>


      <section className="section">
        <div className="section-head">
          <div><h2>{u.harness}</h2><p>{u.harnessIntro}</p></div>
          <Link className="btn primary" href={`/${lang}/harness`}>{u.start} →</Link>
        </div>
        <div className="split">
          <div className="dg"><HarnessGrowth stage={7} lang={lang} /></div>
          <ol className="loop-list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {harness.map((l) => (
              <li key={l.id}>
                <Link href={`/${lang}/harness/${l.id}`} className="loop-row compact" style={{ "--c": `var(--${colorOf(l.order)})` }}>
                  <span className="n">{l.stage}</span><span><h3>{pick(l.title, lang)}</h3></span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><h2>{u.frontier}</h2><p>{u.frontierIntro}</p></div>
          <Link className="btn" href={`/${lang}/frontier`}>{u.frontier} →</Link>
        </div>
        <div className="grid g2">
          {frontier.map((l) => (
            <Link key={l.id} href={`/${lang}/frontier/${l.id}`} className="concept-card" style={{ "--c": `var(--${colorOf(l.order + 4)})`, minHeight: 200 }}>
              <span className="num">{String(l.order).padStart(2, "0")}</span>
              <h3>{pick(l.title, lang)}</h3>
              <p>{pick(l.hook, lang)}</p>
              <span className="meta">{l.minutes} {u.minutes}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <div><h2>{s.navLoop}</h2><p>{s.loopIntro}</p></div>
        </div>
        <div className="grid g4">
          {all.map((c) => {
            const col = colorOf(c.order);
            return (
              <Link key={c.id} href={`/${lang}/loop/${c.id}`} className="concept-card" style={{ "--c": `var(--${col})` }}>
                <span className="glyph"><ConceptIcon id={c.id} /></span>
                <span className="num">{String(c.order).padStart(2, "0")}</span>
                <h3>{pick(c.title, lang)}</h3>
                <p>{pick(c.hook, lang)}</p>
                <span className="meta">{c.readMinutes} {s.minRead} · {c.timeline?.length ?? 0} {lang === "zh" ? "个版本节点" : "dated changes"}</span>
              </Link>
            );
          })}
        </div>
      </section>


      <section className="section">
        <div className="section-head">
          <div><h2>{s.improveTitle}</h2><p>{s.improveHomeIntro}</p></div>
          <div className="row">
            <Link className="btn" href={`/${lang}/improve/audit`}>{s.auditCta}</Link>
            <Link className="btn primary" href={`/${lang}/improve`}>{s.improveStart} →</Link>
          </div>
        </div>
        <div className="grid g4">
          {improve.map((c) => (
            <Link key={c.id} href={`/${lang}/improve/${c.id}`} className="concept-card" style={{ "--c": `var(--${colorOf(c.order + 3)})`, minHeight: 190 }}>
              <span className="glyph"><ConceptIcon id={c.id} /></span>
              <span className="num">{String(c.order).padStart(2, "0")}</span>
              <h3>{pick(c.title, lang)}</h3>
              <p>{pick(c.hook, lang)}</p>
            </Link>
          ))}
        </div>
      </section>

      {events.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div><h2>{s.latestTitle}</h2><p>{s.latestIntro}</p></div>
            <Link className="btn" href={`/${lang}/evolution`}>{s.allChanges} →</Link>
          </div>
          <ul className="feed card" style={{ padding: "4px 20px" }}>
            {events.map((e, i) => (
              <li key={i}>
                <time>{e.date}</time>
                <span dangerouslySetInnerHTML={{ __html: mdInline(e[lang] ?? e.en) + (e.src ? ` <a href="${e.src}" target="_blank" rel="noreferrer">${host(e.src)} ↗</a>` : "") }} />
              </li>
            ))}
          </ul>
        </section>
      )}

    </>
  );
}
