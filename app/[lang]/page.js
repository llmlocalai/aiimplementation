import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import { listConcepts, pick, colorOf, mdInline } from "../../lib/loop";
import { getUi } from "../../lib/ui";
import { ConceptIcon } from "../../lib/icons";
import HeroRing from "../../components/HeroRing";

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
  const stats = all.map((c) => ({ c, n: c.numbers?.[0] })).filter((x) => x.n);
  const events = latestEvents(6);
  const byId = Object.fromEntries(all.map((c) => [c.id, c]));

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">{s.heroEyebrow} {checked}</span>
          <h1>{s.heroTitleA}<em>{s.heroTitleB}</em>{s.heroTitleC}</h1>
          <p className="lede">{s.heroLede}</p>
          <div className="cta">
            <Link className="btn primary" href={`/${lang}/loop/the-loop`}>{s.heroStart} →</Link>
            <Link className="btn" href={`/${lang}/evolution`}>{s.heroChanged}</Link>
          </div>
        </div>
        <div className="hero-art"><HeroRing lang={lang} /></div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><h2>{s.loopTitle}</h2><p>{s.loopIntro}</p></div>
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
        <div className="section-head"><div><h2>{s.numbersTitle}</h2><p>{s.numbersIntro}</p></div></div>
        <div className="numbers n8">
          {stats.map(({ c, n }) => (
            <div key={c.id} className="stat" style={{ "--c": `var(--${colorOf(c.order)})` }}>
              <b>{n.value}</b>
              <span>{pick(n.label, lang)}</span>
              <Link href={`/${lang}/loop/${c.id}`} style={{ fontFamily: "var(--mono)", fontSize: ".72rem", color: "var(--text-3)" }}>{pick(c.title, lang)} →</Link>
              {n.src && <a href={n.src} target="_blank" rel="noreferrer">{host(n.src)} ↗</a>}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><div><h2>{s.pathTitle}</h2></div></div>
        <ol className="path">
          {s.path.map(([id, t, sub], i) => (
            <li key={id} style={{ "--c": `var(--${colorOf(byId[id]?.order ?? 1)})` }}>
              <Link href={`/${lang}/loop/${id}`}>
                <span className="n">{i + 1}</span>
                <span><b>{t}</b><small>{sub}</small></span>
              </Link>
            </li>
          ))}
        </ol>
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

      <section className="section">
        <div className="section-head"><div><h2>{s.otherTitle}</h2></div></div>
        <div className="grid g3">
          {s.more.map(([seg, label, sub]) => (
            <Link key={seg} href={`/${lang}/${seg}`} className="card" style={{ display: "block" }}>
              <h3 style={{ margin: "0 0 6px" }}>{label}</h3>
              <p className="muted" style={{ margin: 0 }}>{sub}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
