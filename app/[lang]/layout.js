import Link from "next/link";
import { t } from "../../lib/i18n";
import { LANGS } from "../../lib/content";
import LangSwitch from "../../lib/LangSwitch";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function LangLayout({ children, params }) {
  const { lang } = await params;
  const s = t[lang] ?? t.en;
  return (
    <>
      <header>
        <div className="wrap bar">
          <Link className="brand" href={`/${lang}`}>{s.site}</Link>
          <Link className="nav" href={`/${lang}/how`}>{s.navHow}</Link>
          <Link className="nav" href={`/${lang}/blocks`}>{s.navBlocks}</Link>
          <Link className="nav" href={`/${lang}/build`}>{s.navBuild}</Link>
          <Link className="nav" href={`/${lang}/playbook`}>{s.navPlaybook}</Link>
          <Link className="nav" href={`/${lang}/evolution`}>{s.navEvo}</Link>
          <Link className="nav" href={`/${lang}/community`}>{s.navCommunity}</Link>
          <Link className="nav" href={`/${lang}/exams`}>{s.navExams}</Link>
          <Link className="nav" href={`/${lang}/journal`}>{s.navJournal}</Link>
          <Link className="nav" href={`/${lang}/process`}>{s.navProcess}</Link>
          <LangSwitch lang={lang} label={s.other} />
        </div>
      </header>
      <main className="wrap">{children}</main>
      <footer>
        <div className="wrap">{s.tagline}</div>
      </footer>
    </>
  );
}
