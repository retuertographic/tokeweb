"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/base-path";

const WIDGET_ID = "tk-gt";
const FLAGS_JS = "https://cdn.gtranslate.net/widgets/latest/flags.js";
const LIB_JS = "https://cdn.gtranslate.net/widgets/latest/lib.min.js";

type GtWindow = Window & {
  gtranslateSettings?: Record<string, Record<string, unknown>>;
  gt_translate_script?: HTMLScriptElement;
  doGTranslate?: (pair: string | { value: string }) => void;
  __GT?: unknown;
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

/**
 * GTranslate flag switcher, configured as on toketukcanarias.com:
 * Spanish source, EN/DE/ES, browser-language auto-detect.
 * The widget fills this wrapper itself, so React renders it empty and never touches its children.
 */
export function LanguageSwitcher() {
  const ref = useRef<HTMLDivElement>(null);

  // The widget preloads its library on hover/focus with a handler that throws once the
  // library exists; we preload it ourselves, so stop those events before they reach it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (e: Event) => e.stopPropagation();
    el.addEventListener("pointerenter", stop, true);
    el.addEventListener("focusin", stop, true);
    return () => {
      el.removeEventListener("pointerenter", stop, true);
      el.removeEventListener("focusin", stop, true);
    };
  }, []);

  useEffect(() => {
    if (document.querySelector(`script[data-gt-widget-id="${WIDGET_ID}"]`)) return;
    const w = window as GtWindow;
    w.gtranslateSettings = {
      ...w.gtranslateSettings,
      [WIDGET_ID]: {
        default_language: "es",
        languages: ["en", "de", "es"],
        url_structure: "none",
        detect_browser_language: 1,
        flag_style: "2d",
        flag_size: 24,
        wrapper_selector: ".tk-flags",
        alt_flags: [],
        horizontal_position: "inline",
        flags_location: asset("/sites/toketukcanarias/icons/"),
      },
    };
    const s = document.createElement("script");
    s.src = FLAGS_JS;
    s.dataset.gtWidgetId = WIDGET_ID;
    s.addEventListener("load", () => makeClicksWaitForLibrary(w), { once: true });
    document.body.appendChild(s);
  }, []);

  return <div ref={ref} className="tk-flags" />;
}
