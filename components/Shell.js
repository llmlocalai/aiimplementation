"use client";
// Top bar: brand, main nav, "More" menu, language switch, theme switch, and a drawer on small screens.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark } from "../lib/icons";

const THEMES = ["dark", "light"];

function ThemeButton({ label }) {
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);
  const toggle = () => {
    const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Storage can be blocked (private mode); the switch still works for this page view.
    }
    setTheme(nextTheme);
  };
  return (
    <button className="icon-btn theme-btn" onClick={toggle} aria-label={label} title={label}>
      {theme === "light" ? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      )}
    </button>
  );
}

export default function Shell({ lang, s }) {
  const path = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const swap = (to) => path.replace(/^\/(en|zh)(?=\/|$)/, `/${to}`);
  const is = (seg) => path.startsWith(`/${lang}/${seg}`);
  const main = [
    ["loop", s.navLoop],
    ["evolution", s.navEvo],
    ["journal", s.navJournal],
  ];
  return (
    <>
      <header className="topbar">
        <Link className="brand" href={`/${lang}`}>
          <BrandMark />
          <span className="brand-name">{s.site}<small>{s.siteSub}</small></span>
        </Link>
        <nav className="topnav" aria-label="Main">
          {main.map(([seg, label]) => (
            <Link key={seg} href={`/${lang}/${seg}`} className={is(seg) ? "on" : ""}>{label}</Link>
          ))}
          <details className="more" key={path}>
            <summary>{s.navMore} <span aria-hidden>▾</span></summary>
            <div className="more-menu">
              {s.more.map(([seg, label, sub]) => (
                <Link key={seg} href={`/${lang}/${seg}`}>{label}<small>{sub}</small></Link>
              ))}
            </div>
          </details>
        </nav>
        <div className="spacer" />
        <div className="seg" role="group" aria-label="Language">
          <Link href={swap("en")} className={lang === "en" ? "on" : ""} hrefLang="en">EN</Link>
          <Link href={swap("zh")} className={lang === "zh" ? "on" : ""} hrefLang="zh-CN">中文</Link>
        </div>
        <ThemeButton label={s.theme} />
        <button className="icon-btn menu-btn" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={s.menu}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
        </button>
      </header>
      {open && (
        <>
          <button className="scrim" aria-label={s.menu} onClick={() => setOpen(false)} />
          <nav className="drawer" aria-label="Menu">
            {main.map(([seg, label]) => (
              <Link key={seg} href={`/${lang}/${seg}`} className={is(seg) ? "on" : ""}>{label}</Link>
            ))}
            <div className="group">{s.navMore}</div>
            {s.more.map(([seg, label]) => (
              <Link key={seg} href={`/${lang}/${seg}`} className={is(seg) ? "on" : ""}>{label}</Link>
            ))}
          </nav>
        </>
      )}
    </>
  );
}
