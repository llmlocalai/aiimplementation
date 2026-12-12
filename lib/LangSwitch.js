"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Keeps you on the same page when switching language.
export default function LangSwitch({ lang, label }) {
  const path = usePathname() || `/${lang}`;
  const other = lang === "zh" ? "en" : "zh";
  const href = path.replace(/^\/(en|zh)(?=\/|$)/, `/${other}`);
  return <Link className="lang" href={href}>{label}</Link>;
}
