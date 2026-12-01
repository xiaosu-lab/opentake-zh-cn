// One dictionary per interface language, with the same keys and variables in every language.
// Each process keeps its own current language: main reads it from settings.json, each window asks main on load and
// follows its broadcast, so a switch in Settings changes every window at once without a restart.
import { en } from "./en";
import { es } from "./es";
import { zhCN } from "./zh-CN";

export const LANGS = ["en", "es", "zh-CN"] as const;
export type Lang = (typeof LANGS)[number];
/** what Settings stores: a language, or whatever the system uses */
export type LangSetting = "system" | Lang;
export const isLang = (value: unknown): value is Lang => LANGS.some((lang) => lang === value);
/** a message that changes with a number: Intl.PluralRules picks the form, {count} is the number */
export interface Plural { one: string; other: string }
export type Msg = string | Plural;

type En = typeof en;
export type Key = keyof En;

/** The same keys as English, each a plain string or a plural. */
export type Shape<T> = { [K in keyof T]: T[K] extends string ? string : Plural };

type VarsIn<S> = S extends `${string}{${infer V}}${infer R}` ? V | VarsIn<R> : never;
type VarsOf<K extends Key> = En[K] extends { one: infer A; other: infer B } ? VarsIn<A> | VarsIn<B> | "count" : VarsIn<En[K]>;
export type Vars = Record<string, string | number>;
/** a key whose message takes no {variables}: t(key) alone (for maps of keys) */
export type PlainKey = { [K in Key]: [VarsOf<K>] extends [never] ? K : never }[Key];
type Args<K extends Key> = [VarsOf<K>] extends [never] ? [] : [Record<VarsOf<K>, string | number>];

const DICTS: Record<Lang, Record<string, Msg>> = { en, es, "zh-CN": zhCN };
const LOCALES: Record<Lang, string> = { en: "en-US", es: "es-ES", "zh-CN": "zh-CN" };

/** Templates for matching messages that can outlive a language switch. */
export const messageTemplates = (key: Key): string[] => LANGS.flatMap((lang) => {
  const msg = DICTS[lang][key];
  return typeof msg === "string" ? [msg] : [msg.one, msg.other];
});

let lang: Lang = "en";
let locale = "en-US";
const listeners = new Set<() => void>();

/** The language of the words, and the locale numbers and dates follow. */
export const getLang = () => lang;
export const getLocale = () => locale;

function parseLocale(tag: string): Intl.Locale | undefined {
  try { return new Intl.Locale(tag.replace(/_/g, "-")); } catch { return undefined; }
}

function interfaceLang(locale: Intl.Locale | undefined): Lang | undefined {
  if (locale?.language === "en" || locale?.language === "es") return locale.language;
  if (locale?.language === "zh" && locale.maximize().script === "Hans") return "zh-CN";
  return undefined;
}

/** Keep regional formatting when the system has a matching locale. */
export function localeFor(l: Lang, systemLocales: readonly string[] = []): string {
  const own = systemLocales.map(parseLocale).find((loc) => interfaceLang(loc) === l);
  return own?.toString() ?? LOCALES[l];
}

/** Follow the first system preference when it has a matching dictionary. */
export function resolveLang(setting: LangSetting | undefined, systemLocales: readonly string[]): Lang {
  if (isLang(setting)) return setting;
  const first = parseLocale(systemLocales.find(Boolean) ?? "");
  return interfaceLang(first) ?? "en";
}

export function setLang(next: Lang, nextLocale = localeFor(next)) {
  if (next === lang && nextLocale === locale) return;
  lang = next;
  locale = nextLocale;
  for (const f of listeners) f();
}

/** Called after every language change (the React hook re-renders on it). */
export function onLang(f: () => void): () => void {
  listeners.add(f);
  return () => { listeners.delete(f); };
}

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all)) : s);

/** The message for a key in the current language, with its {variables} filled in. */
export function t<K extends Key>(key: K, ...args: Args<K>): string {
  return tIn(lang, key, ...args);
}

/** The same in a given language (a test, or a file name that must not change with the app's language). */
export function tIn<K extends Key>(l: Lang, key: K, ...args: Args<K>): string {
  const vars = args[0] as Vars | undefined;
  const m = DICTS[l][key] ?? DICTS.en[key];
  if (m == null) return String(key);
  if (typeof m === "string") return fill(m, vars);
  const n = Number(vars?.count ?? 0);
  const messageLocale = l === lang ? locale : localeFor(l);
  const form = new Intl.PluralRules(messageLocale).select(n) === "one" ? m.one : m.other;
  const count = typeof vars?.count === "number" ? new Intl.NumberFormat(messageLocale).format(vars.count) : String(vars?.count ?? "");
  return fill(form, { ...vars, count });
}

/** Whether a key exists (for keys built from data, like a shortcut id). */
export const hasKey = (key: string): key is Key => key in DICTS.en;

// ---- numbers, sizes and dates in the current locale ----

export const num = (n: number, opts?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, opts).format(n);

/** A file or drive size: "820 MB", "1.4 GB" (Spanish "1,4 GB"). */
export function bytes(b: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = b, i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  const digits = i === 0 || v >= 10 ? 0 : 1;
  return `${num(v, { maximumFractionDigits: digits, minimumFractionDigits: digits })} ${units[i]}`;
}

/** A date and time like "17 oct, 14:05" or "Oct 17, 2:05 PM". */
export const dateTime = (ms: number, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) =>
  new Date(ms).toLocaleString(locale, opts);

export const date = (ms: number, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  new Date(ms).toLocaleDateString(locale, opts);

export const time = (ms: number, opts: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" }) =>
  new Date(ms).toLocaleTimeString(locale, opts);

/** "a, b and c" / "a, b y c". */
export const list = (items: string[]) => new Intl.ListFormat(locale, { type: "conjunction" }).format(items);
