import { useSyncExternalStore } from 'react';
import { LEGAL_VERSIONS } from '../constants/legal';

/**
 * Consentimiento de cookies / analítica, guardado en este navegador.
 * Mientras no haya decisión (null), la analítica NO se carga.
 */
export interface CookieConsent {
  analitica: boolean;
  version: string;
  fecha: string;
}

const KEY = 'ff_consent';
const OPEN_EVENT = 'ff:preferencias-cookies';
const listeners = new Set<() => void>();

let cached: CookieConsent | null | undefined;

function read(): CookieConsent | null {
  if (cached !== undefined) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CookieConsent) : null;
    // Si cambió la política de cookies, se vuelve a preguntar.
    cached = parsed && parsed.version === LEGAL_VERSIONS.cookies ? parsed : null;
  } catch {
    cached = null;
  }
  return cached;
}

export function setConsent(analitica: boolean) {
  cached = { analitica, version: LEGAL_VERSIONS.cookies, fecha: new Date().toISOString() };
  try {
    localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    /* modo privado sin storage: la decisión vale solo para esta pestaña */
  }
  listeners.forEach(l => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useConsent(): CookieConsent | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Reabre el banner para cambiar la decisión (enlace "Preferencias de cookies"). */
export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenCookiePreferences(handler: () => void) {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}
