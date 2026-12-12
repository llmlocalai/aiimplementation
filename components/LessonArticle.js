// One lecture lesson, shared by the harness and frontier tracks. Every layer of docs/ask.md in order:
// lecture, see, inside (+ widgets, + break demo), why, decisions, rule, trap, analogy, experts, code, apply, check, sources.
import Link from "next/link";
import { pick, md, colorOf } from "../lib/loop";
import { listLessons, getLesson } from "../lib/lecture";
import { lectureUi } from "../lib/lectureUi";
import { getUi } from "../lib/ui";
import Lecturer from "./lecture/Lecturer";
import BreakDemo from "./lecture/BreakDemo";
import { WIDGETS } from "./lecture/widgets";
import { DoneButton } from "./lecture/Progress";

const Prose = ({ text }) => <div className="prose" dangerouslySetInnerHTML={{ __html: md(text) }} />;

function Sec({ id, n, title, children }) {
  return (
    <section id={id} className="c-sec">
      <h2><span className="k">{String(n).padStart(2, "0")}</span>{title}</h2>
      {children}
    </section>
  );
}

function CodeBlock({ code, lang, u }) {
  return (
    <div className="annot">
      <div className="codebox-bar"><span>{code.file}</span>{code.src && <a href={code.src} target="_blank" rel="noreferrer">{u.view} ↗</a>}</div>
      <ol className="annot-lines">
        {code.lines.map((ln, k) => (
          <li key={k} className={ln.n ? "has-note" : ""}>
            <pre>{ln.c || " "}</pre>
            {ln.n && <div className="annot-note">{pick(ln.n, lang)}</div>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function LessonArticle({ lang, track, id }) {
  const l = getLesson(track, id);
  if (!l) return null;
  const u = lectureUi(lang);
  const s = getUi(lang);
  const P = (f) => pick(f, lang);
  const all = listLessons(track);
  const idx = all.findIndex((x) => x.id === id);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const base = `/${lang}/${track}`;
  const color = colorOf(track === "harness" ? l.order : l.order + 4);
  const harness = track === "harness";
  const widgets = (l.widgets ?? []).map((w) => WIDGETS[w]).filter(Boolean);

  const secs = [
    ["lecture", u.lecture], ["see", u.see], ["inside", u.inside],
    widgets.length && ["play", u.play], l.breaks && ["breaks", u.breaks],
    ["why", u.why], l.decisions?.length && ["decisions", u.decisions], ["rule", u.rule], ["trap", u.trap],
    ["analogy", u.analogy], ["experts", u.experts], ["code", u.code], ["apply", u.apply],
    l.claudeCode && ["claude", u.claudeCode], ["check", u.check], ["sources", u.sources],
  ].filter(Boolean);
  const n = (k) => secs.findIndex(([x]) => x === k) + 1;
  const titleOf = (rid) => all.find((x) => x.id === rid);

  return (
    <article className={color} style={{ "--c": `var(--${color})` }}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href={`/${lang}`}>{u.home}</Link><span>/</span>
        <Link href={base}>{u[track]}</Link><span>/</span>
        <span aria-current="page">{P(l.title)}</span>
      </nav>

      <header className="c-head">
        <span className="eyebrow">{u[track]} · {u.lesson} {l.order} {u.of} {all.length}{harness && ` · ${u.stage} ${l.stage}`}</span>
        <h1>{P(l.title)}</h1>
        <p className="lede">{P(l.hook)}</p>
        <div className="meta">
          <span className="chip">⏱ {l.minutes} {u.minutes}</span>
          <span className="chip">✓ {u.checked} {l.lastChecked}</span>
          <span className="chip">{l.sources.length} {s.sourcesN}</span>
        </div>
        {l.credit && <p className="tiny dim" style={{ marginTop: 14 }}>{u.credit}: {P(l.credit)}</p>}
      </header>

      <div className="c-layout">
        <div>
          <Sec id="lecture" n={n("lecture")} title={u.lecture}>
            <Lecturer beats={l.narration} stage={l.stage ?? 0} harness={harness} lang={lang} />
          </Sec>
          <Sec id="see" n={n("see")} title={u.see}><Prose text={P(l.see)} /></Sec>
          <Sec id="inside" n={n("inside")} title={u.inside}><Prose text={P(l.inside)} /></Sec>
          {widgets.length > 0 && (
            <Sec id="play" n={n("play")} title={u.play}>
              <div className="widget-stack">{widgets.map((W, k) => <W key={k} lang={lang} />)}</div>
            </Sec>
          )}
          {l.breaks && <Sec id="breaks" n={n("breaks")} title={u.breaks}><BreakDemo kind={l.breaks} lang={lang} /></Sec>}
          <Sec id="why" n={n("why")} title={u.why}><Prose text={P(l.why)} /></Sec>
          {l.decisions?.length > 0 && (
            <Sec id="decisions" n={n("decisions")} title={u.decisions}>
              <div className="decisions">
                {l.decisions.map((d, k) => (
                  <div key={k} className="decision card">
                    <div className="eyebrow">{u.choice}</div><Prose text={P(d.choice)} />
                    <dl>
                      <dt>{u.alternatives}</dt><dd><Prose text={P(d.alternatives)} /></dd>
                      <dt>{u.tradeoff}</dt><dd><Prose text={P(d.tradeoff)} /></dd>
                      <dt>{u.wrongWhen}</dt><dd><Prose text={P(d.wrongWhen)} /></dd>
                    </dl>
                  </div>
                ))}
              </div>
            </Sec>
          )}
          <Sec id="rule" n={n("rule")} title={u.rule}>
            <div className="callout rule"><div className="eyebrow">✓ {u.rule}</div><Prose text={P(l.rule)} /></div>
          </Sec>
          <Sec id="trap" n={n("trap")} title={u.trap}>
            <div className="callout trap"><div className="eyebrow">✕ {u.trap}</div><Prose text={P(l.trap)} /></div>
          </Sec>
          <Sec id="analogy" n={n("analogy")} title={u.analogy}>
            <div className="callout analogy">
              <Prose text={P(l.analogy)} />
              <div className="breaks"><div className="eyebrow">⚠ {u.analogyBreaks}</div><Prose text={P(l.analogyBreaks)} /></div>
            </div>
          </Sec>
          <Sec id="experts" n={n("experts")} title={u.experts}><div className="experts"><Prose text={P(l.experts)} /></div></Sec>
          <Sec id="code" n={n("code")} title={u.code}><CodeBlock code={l.code} lang={lang} u={u} /></Sec>
          <Sec id="apply" n={n("apply")} title={u.apply}><div className="apply"><Prose text={P(l.apply)} /></div></Sec>
          {l.claudeCode && (
            <Sec id="claude" n={n("claude")} title={u.claudeCode}>
              <Link className="loop-row" href={`/${lang}${l.claudeCode.href}`} style={{ "--c": "var(--c2)" }}>
                <span className="n">↗</span><span><h3>{P(l.claudeCode.label)}</h3></span><span className="go">/loop</span>
              </Link>
            </Sec>
          )}
          <Sec id="check" n={n("check")} title={u.check}>
            {l.check.map((q, k) => (
              <details key={k} className="qa">
                <summary><span>{P(q.q)}</span><span className="reveal">{u.reveal}</span></summary>
                <div className="ans"><Prose text={P(q.a)} /></div>
              </details>
            ))}
            <div className="row" style={{ marginTop: 18 }}><DoneButton id={l.id} label={u.done} doneLabel={u.undone} /></div>
          </Sec>
          <Sec id="sources" n={n("sources")} title={u.sources}>
            <ol className="cites">
              {l.sources.map((x) => (
                <li key={x.u}><a href={x.u} target="_blank" rel="noreferrer">{x.t}</a> <span className="k">{s.kinds[x.k] ?? x.k}</span></li>
              ))}
            </ol>
          </Sec>
          {l.related?.length > 0 && (
            <section className="c-sec">
              <h2>{u.related}</h2>
              <div className="grid g3">
                {l.related.map(titleOf).filter(Boolean).map((r) => (
                  <Link key={r.id} href={`${base}/${r.id}`} className="concept-card" style={{ "--c": `var(--${colorOf(track === "harness" ? r.order : r.order + 4)})`, minHeight: 150 }}>
                    <span className="num">{String(r.order).padStart(2, "0")}</span><h3>{pick(r.title, lang)}</h3><p>{pick(r.hook, lang)}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <nav className="pager">
            {prev && <Link href={`${base}/${prev.id}`}><small>← {u.prev}</small><b>{pick(prev.title, lang)}</b></Link>}
            {next && <Link className="next" href={`${base}/${next.id}`}><small>{u.next} →</small><b>{pick(next.title, lang)}</b></Link>}
          </nav>
        </div>
        <aside className="toc" aria-label={s.sections}>
          <span className="eyebrow">{s.sections}</span>
          {secs.map(([k, t]) => <a key={k} href={`#${k}`}>{String(n(k)).padStart(2, "0")} · {t}</a>)}
        </aside>
      </div>
    </article>
  );
}
