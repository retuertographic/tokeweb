"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/base-path";
import { useConsent } from "./Consent";

const WIDGET_ID = "tk-gt";
const FLAGS_JS = "https://cdn.gtranslate.net/widgets/latest/flags.js";
const LIB_JS = "https://cdn.gtranslate.net/widgets/latest/lib.min.js";
/** Language the visitor explicitly picked with a flag (a request, so no consent needed). */
const LANG_KEY = "tk-lang";
const LANGS = [
  { code: "en", label: "English" },
  { code: "de", label: "Deutsch" },
  { code: "es", label: "Español" },
] as const;

type GtWindow = Window & {
  gtranslateSettings?: Record<string, Record<string, unknown>>;
  gt_translate_script?: HTMLScriptElement;
  doGTranslate?: (pair: string | { value: string }) => void;
  __GT?: unknown;
};

const readLang = () => {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
};

/**
 * Preload GTranslate's translator and make clicks wait for it. Its own loader runs a
 * click immediately when the library was requested (on hover) but has not finished
 * loading, so the first click on a flag was lost — on the source site too.
 */
function makeClicksWaitForLibrary(w: GtWindow) {
  let lib = w.gt_translate_script;
  if (!lib) {
    lib = document.createElement("script");
    lib.src = LIB_JS;
    w.gt_translate_script = lib;
    document.body.appendChild(lib);
  }
  const script = lib;
  const ready = w.__GT
    ? Promise.resolve()
    : new Promise<void>((resolve) => script.addEventListener("load", () => resolve(), { once: true }));
  const original = w.doGTranslate;
  if (original) w.doGTranslate = (pair) => void ready.then(() => original(pair));
}

/** Load the GTranslate widget (configured as on toketukcanarias.com) into .tk-gt-flags. */
function loadWidget(autoDetect: boolean, onReady: () => void) {
  if (document.querySelector(`script[data-gt-widget-id="${WIDGET_ID}"]`)) return;
  const w = window as GtWindow;
  w.gtranslateSettings = {
    ...w.gtranslateSettings,
    [WIDGET_ID]: {
      default_language: "es",
      languages: ["en", "de", "es"],
      url_structure: "none",
      detect_browser_language: autoDetect ? 1 : 0,
      flag_style: "2d",
      flag_size: 24,
      wrapper_selector: ".tk-gt-flags",
      alt_flags: [],
      horizontal_position: "inline",
      flags_location: asset("/sites/toketukcanarias/icons/"),
    },
  };
  const s = document.createElement("script");
  s.src = FLAGS_JS;
  s.dataset.gtWidgetId = WIDGET_ID;
  s.addEventListener(
    "load",
    () => {
      makeClicksWaitForLibrary(w);
      onReady();
    },
    { once: true },
  );
  document.body.appendChild(s);
}

/**
 * EN/DE/ES flags. The GTranslate widget (third party) loads when the visitor accepted
 * functional cookies — then it also auto-detects the browser language, as on the source —
 * or when they click a flag, which is an explicit request to translate.
 * Until then React renders its own flags in a separate element; once loaded, the widget
 * fills its own wrapper, which React renders empty and never touches.
 */
export function LanguageSwitcher() {
  const ref = useRef<HTMLDivElement>(null);
  const { functional } = useConsent();
  const [loaded, setLoaded] = useState(false);
  const pending = useRef<string | null>(null);

  const start = useCallback((autoDetect: boolean) => {
    loadWidget(autoDetect, () => {
      setLoaded(true);
      const lang = pending.current;
      pending.current = null;
      if (lang && lang !== "es") (window as GtWindow).doGTranslate?.(`es|${lang}`);
    });
  }, []);

  // Load with consent, or when the visitor already picked a language on a previous page.
  useEffect(() => {
    const picked = readLang();
    if (functional || (picked && picked !== "es")) start(functional);
  }, [functional, start]);

  // The widget preloads its library on hover/focus with a handler that throws once the
  // library exists; we preload it ourselves, so stop those events before they reach it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (e: Event) => e.stopPropagation();
    el.addEventListener("pointerenter", stop, true);
    el.addEventListener("focusin", stop, true);
    const remember = (e: Event) => {
      const lang = (e.target as HTMLElement).closest<HTMLElement>("[data-gt-lang]")?.dataset.gtLang;
      if (lang)
        try {
          localStorage.setItem(LANG_KEY, lang);
        } catch {}
    };
    el.addEventListener("click", remember, true);
    return () => {
      el.removeEventListener("pointerenter", stop, true);
      el.removeEventListener("focusin", stop, true);
      el.removeEventListener("click", remember, true);
    };
  }, []);

  const pick = (lang: string) => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
    if (lang === "es") return; // already the original language
    pending.current = lang;
    start(functional);
  };

  return (
    <div className="tk-flags-wrap">
      <div ref={ref} className="tk-flags tk-gt-flags" />
      {!loaded && (
        <div className="tk-flags">
          {LANGS.map((l) => (
            <button type="button" key={l.code} className="glink" title={l.label} aria-label={l.label} onClick={() => pick(l.code)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG flag, same file the widget uses */}
              <img src={asset(`/sites/toketukcanarias/icons/svg/${l.code}.svg`)} width={24} height={24} alt={l.code} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
