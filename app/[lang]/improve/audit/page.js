import Link from "next/link";
import { getUi } from "../../../../lib/ui";
import { pick, mdInline } from "../../../../lib/loop";
import { listAudits, auditMeta } from "../../../../lib/audit";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  return { title: s.auditTitle, description: s.auditIntro };
}

const List = ({ items, lang }) => (
  <ul>{items.map((x, k) => <li key={k} dangerouslySetInnerHTML={{ __html: mdInline(pick(x, lang)) }} />)}</ul>
);

function Scorecard({ entry, prev, criteria, lang }) {
  return (
    <div className="score">
      {criteria.map((c) => {
        const v = entry.scores?.[c.id];
        const p = prev?.scores?.[c.id];
        if (v === undefined) return null;
        return (
          <div key={c.id} className="score-row">
            <span>{pick(c.label, lang)}</span>
            <span className="track"><i style={{ width: `${v * 10}%` }} /></span>
            <span className="v">{v}{p !== undefined && <span className="prev"> ({v - p >= 0 ? "+" : ""}{v - p})</span>}</span>
          </div>
        );
      })}
    </div>
  );
}

const DECISIONS = {
  keep: { en: "keep", zh: "保留" },
  enhance: { en: "enhance", zh: "增强" },
  replace: { en: "replace", zh: "替换" },
  remove: { en: "remove", zh: "删除" },
  new: { en: "new", zh: "新增" },
};

export default async function AuditPage({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  const zh = lang === "zh";
  const entries = listAudits();
  const criteria = auditMeta();
  const total = (e) => criteria.reduce((n, c) => n + (e.scores?.[c.id] ?? 0), 0);
  const max = criteria.length * 10;
  const oldestFirst = [...entries].reverse();
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href={`/${lang}`}>{s.home}</Link><span>/</span>
        <Link href={`/${lang}/improve`}>{s.improveTitle}</Link><span>/</span>
        <span aria-current="page">{s.auditTitle}</span>
      </nav>
      <header className="c-head" style={{ "--c": "var(--c4)" }}>
        <span className="eyebrow">{s.auditSub}</span>
        <h1>{s.auditTitle}</h1>
        <p className="lede">{s.auditIntro}</p>
      </header>

      {entries.length > 1 && (
        <section className="section" style={{ marginTop: 32 }}>
          <div className="section-head"><div><h2>{zh ? "总分走势" : "Score trend"}</h2><p>{zh ? `每一版按 ${criteria.length} 项标准自评，每项 0–10 分。分数是构建者对上一版的判断，不是外部测量；ds 的评价优先于它。` : `Each version is scored against ${criteria.length} criteria, 0 to 10 each. The scores are the builder's judgment of the previous version, not an outside measurement, and ds's verdict overrides them.`}</p></div></div>
          <div className="card">
            <div className="trend">
              {oldestFirst.map((e) => (
                <div key={e.version} className="col">
                  <span style={{ color: "var(--text)" }}>{total(e)}/{max}</span>
                  <i style={{ height: `${(total(e) / max) * 100}%` }} />
                  <span>v{e.version}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="audit">
        {entries.map((e, k) => (
          <article key={e.version} className="audit-entry" id={`v${e.version}`}>
            <header>
              <span className="ver">v{e.version}</span>
              <h3>{pick(e.title, lang)}</h3>
              <span className="chip">{e.date}</span>
              <span className="chip mono">{e.commit ?? s.auditPending}</span>
              {e.verdict && <span className="chip" style={{ color: "var(--warn)" }}>ds: {pick(e.verdict, lang)}</span>}
            </header>
            <div className="audit-cols">
              <div className="w"><h4>✕ {s.auditWeak}</h4><List items={e.weak} lang={lang} /></div>
              <div className="ch"><h4>✓ {s.auditChanged}</h4><List items={e.changed} lang={lang} /></div>
              <div className="nx"><h4>→ {s.auditNext}</h4><List items={e.next} lang={lang} /></div>
            </div>
            {e.pages?.length > 0 && (
              <>
                <h4 className="eyebrow" style={{ margin: "18px 0 8px" }}>{zh ? "逐页审计" : "Page-by-page audit"}</h4>
                <div className="lane-scroll">
                  <table className="audit-table">
                    <thead><tr><th>{zh ? "页面" : "Page"}</th><th>{zh ? "决定" : "Decision"}</th><th>{zh ? "原因" : "Reason"}</th></tr></thead>
                    <tbody>
                      {e.pages.map((p) => (
                        <tr key={p.page}>
                          <td className="mono">{p.page}</td>
                          <td><span className={`chip dec-${p.decision}`}>{DECISIONS[p.decision]?.[zh ? "zh" : "en"] ?? p.decision}</span></td>
                          <td>{p.reason[zh ? "zh" : "en"]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {e.scores && <><h4 className="eyebrow" style={{ margin: "18px 0 0" }}>{s.auditScore}</h4><Scorecard entry={e} prev={entries[k + 1]} criteria={criteria} lang={lang} /></>}
          </article>
        ))}
      </section>

      <section className="section">
        <div className="section-head"><div><h2>{s.auditHow}</h2></div></div>
        <div className="card prose">
          <ol>
            <li>{zh ? "每次构建开始时，构建者先读本页最新一条和 ds 最近的反馈，再读一遍 " : "At the start of every build, the builder reads the newest entry here and ds's latest feedback, then reruns "}<code>npm run audit</code>{zh ? "（结构检查：每个概念都有全部板块、中英文一一对应、来源齐全、核对日期不过期）。" : " (a structural check: every concept has every section, EN and ZH match one for one, sources are present, and checked dates are not stale)."}</li>
            <li>{zh ? "按 " : "It grades the previous version against the criteria in "}<code>scripts/self-audit.md</code>{zh ? " 中的标准给上一版打分，写下哪里薄弱。" : " and writes down what was weak."}</li>
            <li>{zh ? "改完之后，用 " : "After the changes, "}<code>npm run audit -- --append</code>{zh ? " 追加一条新记录草稿，补全“改了什么”和“下一步”，提交时填上提交哈希。" : " appends a draft entry; the builder fills in what changed and what is next, and the commit hash once it is pushed."}</li>
            <li>{zh ? "旧条目从不修改或删除。ds 的评价写进 verdict 字段，权重高于自评。" : "Old entries are never edited or deleted. ds's verdict goes in the verdict field and outranks the self-score."}</li>
          </ol>
        </div>
      </section>
    </>
  );
}
