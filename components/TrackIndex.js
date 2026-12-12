// The front page of a lecture track: what it teaches, the lessons in order, and how much is understood.
import Link from "next/link";
import { pick, colorOf } from "../lib/loop";
import { listLessons } from "../lib/lecture";
import { lectureUi } from "../lib/lectureUi";
import HarnessGrowth from "./lecture/HarnessGrowth";
import { TrackProgress, DoneMark } from "./lecture/Progress";

export default function TrackIndex({ lang, track }) {
  const u = lectureUi(lang);
  const all = listLessons(track);
  const harness = track === "harness";
  const col = (o) => colorOf(harness ? o : o + 4);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href={`/${lang}`}>{u.home}</Link><span>/</span><span aria-current="page">{u[track]}</span>
      </nav>
      <header className="c-head" style={{ "--c": `var(--${harness ? "c1" : "c5"})` }}>
        <span className="eyebrow">{all.length} {lang === "zh" ? "课" : "lessons"} · {u[`${track}Sub`]}</span>
        <h1>{u[track]}</h1>
        <p className="lede">{u[`${track}Intro`]}</p>
        <div className="sec-tabs">
          {all[0] && <Link className="btn primary" href={`/${lang}/${track}/${all[0].id}`}>{u.start} →</Link>}
          <TrackProgress ids={all.map((l) => l.id)} label={u.progress} />
        </div>
      </header>
      {harness && (
        <div className="dg" style={{ marginTop: 24 }}>
          <HarnessGrowth stage={7} lang={lang} />
        </div>
      )}
      <ol className="loop-list" style={{ listStyle: "none", padding: 0, margin: "28px 0 40px" }}>
        {all.map((l) => (
          <li key={l.id}>
            <Link href={`/${lang}/${track}/${l.id}`} className="loop-row" style={{ "--c": `var(--${col(l.order)})` }}>
              <span className="n">{harness ? l.stage : String(l.order).padStart(2, "0")}</span>
              <span>
                <h3>{pick(l.title, lang)} <DoneMark id={l.id} /></h3>
                <p>{pick(l.hook, lang)}</p>
              </span>
              <span className="go">{l.minutes} {u.minutes} →</span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
