import { describe, expect, it } from "vitest";
import { en } from "./en";
import { es } from "./es";
import { zhCN } from "./zh-CN";
import { bytes, list, localeFor, resolveLang, setLang, t, tIn, type Msg } from "./core";

const forms = (m: Msg) => (typeof m === "string" ? [m] : [m.one, m.other]);
const vars = (m: Msg) => forms(m).map((s) => [...s.matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort());
const translations = { es, "zh-CN": zhCN };

describe("the dictionaries", () => {
  const enKeys = Object.keys(en).sort();

  it.each(Object.entries(translations))("%s has the same keys as English", (_lang, dict) => {
    expect(Object.keys(dict).sort()).toEqual(enKeys);
  });

  it.each(Object.entries(translations))("%s preserves the variables in each English form", (_lang, dict) => {
    const bad = enKeys.filter((k) => {
      const key = k as keyof typeof en;
      return JSON.stringify(vars(en[key])) !== JSON.stringify(vars(dict[key]));
    });
    expect(bad).toEqual([]);
  });

  it.each(Object.entries(translations))("%s uses the same plural structure as English", (_lang, dict) => {
    const bad = enKeys.filter((k) => {
      const msg: Msg = dict[k as keyof typeof en];
      return typeof en[k as keyof typeof en] !== typeof msg || (typeof msg !== "string" && Object.keys(msg).sort().join() !== "one,other");
    });
    expect(bad).toEqual([]);
  });

  it("have no empty message", () => {
    const empty = (d: Record<string, Msg>) => Object.entries(d).filter(([, m]) => forms(m).some((s) => !s.trim())).map(([k]) => k);
    expect(empty(en)).toEqual([]);
    expect(empty(es)).toEqual([]);
    expect(empty(zhCN)).toEqual([]);
  });

  it("have no em dash or en dash used as one (Quetzal's copy rule)", () => {
    const dashed = (d: Record<string, Msg>) => Object.entries(d).filter(([, m]) => forms(m).some((s) => /—|\s–\s/.test(s))).map(([k]) => k);
    expect(dashed(en)).toEqual([]);
    expect(dashed(es)).toEqual([]);
    expect(dashed(zhCN)).toEqual([]);
  });

  it("never leave a Spanish message the same as the English unless it is a name", () => {
    // a word both languages share (Logo, Zoom, Podcast) is fine; a whole English sentence is not
    const same = enKeys.filter((k) => {
      const e = forms(en[k as keyof typeof en]).join(" "), s = forms(es[k as keyof typeof es]).join(" ");
      return e === s && e.split(/\s+/).filter((w) => /^[a-z]{3,}$/i.test(w)).length >= 3;
    });
    expect(same).toEqual([]);
  });

  it("write Spain's spelling of the glossary words", () => {
    const wrong = Object.entries(es).filter(([, m]) => forms(m).some((s) => /\bvideo\b|\bguión\b|\bcomputadora\b|\bustedes?\b|\barchivo de video\b/i.test(s))).map(([k]) => k);
    expect(wrong).toEqual([]);
  });
});

describe("t", () => {
  it("fills variables and picks the plural form", () => {
    setLang("en");
    expect(tIn("en", "card.look")).toBe("Look");
    expect(tIn("es", "card.look")).toBe("Estilo");
    expect(tIn("en", "set.takes", { count: 1 })).toBe("1 take");
    expect(tIn("en", "set.takes", { count: 2 })).toBe("2 takes");
    expect(tIn("es", "set.takes", { count: 1 })).toBe("1 toma");
    expect(tIn("es", "set.takes", { count: 0 })).toBe("0 tomas");
    expect(tIn("es", "fr.step", { step: 2, total: 3 })).toBe("Paso 2 de 3");
  });

  it("follows the current language", () => {
    setLang("es");
    expect(t("card.help")).toBe("Ayuda");
    setLang("en");
    expect(t("card.help")).toBe("Help");
  });

  it("fills Chinese text and uses one Chinese counting form for every number", () => {
    expect(tIn("zh-CN", "card.help")).toBe("帮助");
    expect(tIn("zh-CN", "fr.step", { step: 2, total: 3 })).toBe("第 2 步，共 3 步");
    expect([0, 1, 12].map((count) => tIn("zh-CN", "set.takes", { count }))).toEqual(["0 条录制", "1 条录制", "12 条录制"]);
  });
});

describe("the language a system gets", () => {
  it("follows the first supported interface locale or an explicit setting", () => {
    expect(resolveLang("system", ["es-ES"])).toBe("es");
    expect(resolveLang("system", ["es-419", "en-US"])).toBe("es");
    expect(resolveLang("system", ["en-GB", "es-ES"])).toBe("en");
    expect(resolveLang("system", ["fr-FR"])).toBe("en");
    expect(resolveLang("system", [])).toBe("en");
    expect(resolveLang("es", ["en-US"])).toBe("es");
    expect(resolveLang("en", ["es-ES"])).toBe("en");
    expect(resolveLang("system", ["zh"])).toBe("zh-CN");
    expect(resolveLang("system", ["zh-CN"])).toBe("zh-CN");
    expect(resolveLang("system", ["zh_Hans"])).toBe("zh-CN");
    expect(resolveLang("system", ["zh-SG"])).toBe("zh-CN");
    expect(resolveLang("system", ["zh-Hant-CN"])).toBe("en");
    expect(resolveLang("system", ["zh-TW"])).toBe("en");
    expect(resolveLang("system", ["zh-HK"])).toBe("en");
    expect(resolveLang("system", ["en-GB", "zh-CN"])).toBe("en");
    expect(resolveLang("zh-CN", ["en-US"])).toBe("zh-CN");
  });

  it("keeps the system's own region when it speaks the language", () => {
    expect(localeFor("es", ["es-MX"])).toBe("es-MX");
    expect(localeFor("es", ["en-US"])).toBe("es-ES");
    expect(localeFor("en", ["en_GB"])).toBe("en-GB");
    expect(localeFor("en", ["es-ES"])).toBe("en-US");
    expect(localeFor("zh-CN", ["zh_sG"])).toBe("zh-SG");
    expect(localeFor("zh-CN", ["zh-TW"])).toBe("zh-CN");
  });
});

describe("numbers and sizes", () => {
  it("follow the locale", () => {
    setLang("es", "es-ES");
    expect(bytes(1.4 * 1024 ** 3)).toBe("1,4 GB");
    expect(bytes(820 * 1024 ** 2)).toBe("820 MB");
    expect(list(["a", "b", "c"])).toBe("a, b y c");
    setLang("en", "en-US");
    expect(bytes(1.4 * 1024 ** 3)).toBe("1.4 GB");
    expect(list(["a", "b", "c"])).toBe("a, b, and c");
  });
});
