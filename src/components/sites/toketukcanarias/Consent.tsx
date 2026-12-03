"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

/**
 * Cookie consent (GDPR / LSSI). Two groups:
 * - Necessary (always on): the site itself, the consent choice and the TuriTop booking box.
 * - Functional (opt-in): Google Maps embeds and automatic translation by browser language.
 * Nothing in the functional group loads before the visitor accepts it.
 */
type Choice = { functional: boolean; date: string };
type ConsentState = {
  /** null until the visitor has chosen (or before hydration). */
  choice: Choice | null;
  functional: boolean;
  setFunctional: (on: boolean) => void;
  openSettings: () => void;
};

const KEY = "tk-consent-v1";

/** Inline <head> script: hide the server-rendered banner before first paint when a choice is stored. */
export const CONSENT_BOOT_SCRIPT = `try{if(localStorage.getItem("${KEY}"))document.documentElement.classList.add("tk-consented")}catch(e){}`;
const ConsentContext = createContext<ConsentState>({ choice: null, functional: false, setFunctional: () => {}, openSettings: () => {} });

export const useConsent = () => useContext(ConsentContext);

function readChoice(): Choice | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Choice) : null;
  } catch {
    return null;
  }
}

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [settings, setSettings] = useState(false);

  useEffect(() => {
    // Read the stored choice after hydration (localStorage is browser-only).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChoice(readChoice());
  }, []);

  const setFunctional = useCallback((on: boolean) => {
    const next = { functional: on, date: new Date().toISOString() };
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    setChoice(next);
    setSettings(false);
  }, []);

  const value: ConsentState = { choice, functional: !!choice?.functional, setFunctional, openSettings: () => setSettings(true) };

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {/* Server-rendered so it paints with the page; CONSENT_BOOT_SCRIPT hides it before paint once a choice exists. */}
      {!choice && !settings && <CookieBanner onAccept={() => setFunctional(true)} onReject={() => setFunctional(false)} onSettings={() => setSettings(true)} />}
      {settings && <CookieSettings initial={!!choice?.functional} onSave={setFunctional} onClose={() => setSettings(false)} />}
    </ConsentContext.Provider>
  );
}

function CookieBanner({ onAccept, onReject, onSettings }: { onAccept: () => void; onReject: () => void; onSettings: () => void }) {
  return (
    <div className="tk-cookie" role="dialog" aria-live="polite" aria-labelledby="tk-cookie-title">
      <p className="tk-cookie__title" id="tk-cookie-title">
        Valoramos tu privacidad
      </p>
      <p className="tk-cookie__text">
        Usamos cookies propias necesarias y, solo si aceptas, servicios de terceros para mostrar mapas de Google Maps y traducir la web
        automáticamente a tu idioma. Más información en la{" "}
        <Link prefetch={false} href="/politica-de-cookies/">
          política de cookies
        </Link>
        .
      </p>
      <div className="tk-cookie__actions">
        <button type="button" className="tk-cookie__btn tk-cookie__btn--ghost" onClick={onSettings}>
          Configurar
        </button>
        <button type="button" className="tk-cookie__btn tk-cookie__btn--ghost" onClick={onReject}>
          Rechazar todo
        </button>
        <button type="button" className="tk-cookie__btn" onClick={onAccept}>
          Aceptar todo
        </button>
      </div>
    </div>
  );
}

function CookieSettings({ initial, onSave, onClose }: { initial: boolean; onSave: (on: boolean) => void; onClose: () => void }) {
  const [functional, setFunctional] = useState(initial);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="tk-cookie-modal" role="dialog" aria-modal="true" aria-labelledby="tk-cookie-settings-title">
      <div className="tk-cookie-modal__box">
        <button type="button" className="tk-cookie-modal__close" aria-label="Cerrar" onClick={onClose}>
          ×
        </button>
        <p className="tk-cookie__title" id="tk-cookie-settings-title">
          Configuración de cookies
        </p>
        <div className="tk-cookie-group">
          <div className="tk-cookie-group__head">
            <strong>Necesarias</strong>
            <span className="tk-cookie-group__always">Siempre activas</span>
          </div>
          <p>Imprescindibles para que la web funcione, recordar esta elección y reservar con el sistema de reservas TuriTop.</p>
        </div>
        <div className="tk-cookie-group">
          <label className="tk-cookie-group__head">
            <strong>Funcionales</strong>
            <input type="checkbox" checked={functional} onChange={(e) => setFunctional(e.target.checked)} />
          </label>
          <p>Mapas de Google Maps (Google LLC) y traducción automática de la web según el idioma de tu navegador (GTranslate). Pueden usar cookies de terceros.</p>
        </div>
        <div className="tk-cookie__actions">
          <button type="button" className="tk-cookie__btn tk-cookie__btn--ghost" onClick={() => onSave(false)}>
            Rechazar todo
          </button>
          <button type="button" className="tk-cookie__btn tk-cookie__btn--ghost" onClick={() => onSave(functional)}>
            Guardar preferencias
          </button>
          <button type="button" className="tk-cookie__btn" onClick={() => onSave(true)}>
            Aceptar todo
          </button>
        </div>
      </div>
    </div>
  );
}

/** Footer link to reopen the cookie settings. */
export function CookieSettingsLink() {
  const { openSettings } = useConsent();
  return (
    <button type="button" className="tk-footer__cookie-btn" onClick={openSettings}>
      Configuración de cookies
    </button>
  );
}

/** Google Maps iframe that only loads with functional consent (or on explicit click). */
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const { functional } = useConsent();
  const [show, setShow] = useState(false);
  if (functional || show) return <iframe className="tk-map" src={src} title={title} loading="lazy" />;
  return (
    <div className="tk-map tk-map--placeholder">
      <p>Este mapa se carga desde Google Maps, que puede usar cookies de terceros.</p>
      <button type="button" className="tk-cookie__btn" onClick={() => setShow(true)}>
        Ver mapa
      </button>
    </div>
  );
}
