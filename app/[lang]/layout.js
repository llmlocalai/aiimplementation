import "../globals.css";
import { notFound } from "next/navigation";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import Shell from "../../components/Shell";
import { LANGS } from "../../lib/content";
import { getUi } from "../../lib/ui";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = getUi(lang);
  return { title: { default: `${s.site} · ${s.siteSub}`, template: `%s · ${s.site}` }, description: s.heroLede };
}

// Sets the saved theme before first paint, so the page never flashes the wrong colors.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

export default async function LangLayout({ children, params }) {
  const { lang } = await params;
  if (!LANGS.includes(lang)) notFound();
  const s = getUi(lang);
  const shell = { site: s.site, siteSub: s.siteSub, navLoop: s.navLoop, navEvo: s.navEvo, navJournal: s.navJournal, navMore: s.navMore, more: s.more, menu: s.menu, theme: s.theme };
  return (
    <html lang={lang === "zh" ? "zh-CN" : "en"} data-theme="dark" className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell lang={lang} s={shell} />
        <main className="page">{children}</main>
        <footer className="foot">
          <div className="foot-inner">
            <div>
              <b style={{ color: "var(--text)" }}>{s.site}</b>
              <p style={{ marginTop: 8, maxWidth: "42ch" }}>{s.footTag}</p>
            </div>
            <div>
              <h4>{s.footLearn}</h4>
              <ul>
                <li><Link href={`/${lang}/loop`}>{s.navLoop}</Link></li>
                <li><Link href={`/${lang}/how`}>{s.more[0][1]}</Link></li>
                <li><Link href={`/${lang}/build`}>{s.more[3][1]}</Link></li>
              </ul>
            </div>
            <div>
              <h4>{s.footRecord}</h4>
              <ul>
                <li><Link href={`/${lang}/evolution`}>{s.navEvo}</Link></li>
                <li><Link href={`/${lang}/journal`}>{s.navJournal}</Link></li>
                <li><Link href={`/${lang}/process`}>{s.more[1][1]}</Link></li>
              </ul>
            </div>
            <div>
              <h4>{s.footSite}</h4>
              <ul>
                <li><Link href={`/${lang}/exams`}>{s.more[2][1]}</Link></li>
                <li><Link href={`/${lang}/playbook`}>{s.more[4][1]}</Link></li>
                <li><Link href={`/${lang}/community`}>{s.more[5][1]}</Link></li>
              </ul>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
