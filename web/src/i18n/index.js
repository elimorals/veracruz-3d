// Localización estática: es (predeterminado), nhe (náhuatl de la Huasteca), en y pt.
import es from './es.json';
import nhe from './nhe.json';
import en from './en.json';
import pt from './pt.json';

export const STORAGE_KEY = 'veracruz3d-lang';

export const LANGS = [
  { code: 'es', short: 'ES', label: 'Español', htmlLang: 'es-MX', locale: 'es-MX' },
  { code: 'nhe', short: 'NAH', label: 'Nahuatl (Huasteca)', htmlLang: 'nhe', locale: 'es-MX' },
  { code: 'en', short: 'EN', label: 'English', htmlLang: 'en-US', locale: 'en-US' },
  { code: 'pt', short: 'PT', label: 'Português', htmlLang: 'pt-BR', locale: 'pt-BR' },
];

const DICTS = { es, nhe, en, pt };

const SITE_KEYS = {
  'HMDB (placa histórica)': 'site.hmdb_plaque',
  'Gobierno de Veracruz': 'site.gov_veracruz',
  'Gobierno de Veracruz (turismo)': 'site.gov_veracruz_turismo',
  'Wikipedia (inglés)': 'site.wikipedia_en',
  'Turismo Córdoba (ayuntamiento)': 'site.turismo_cordoba',
  'Anales del INAH': 'site.anales_inah',
  'Diario de Campo, INAH': 'site.diario_campo_inah',
  'INAH, boletín 616 (2025)': 'site.inah_boletin_616',
  'Repositorio INAH': 'site.repo_inah',
  'MAX, Universidad Veracruzana': 'site.max_uv',
};

export function normalizeLang(raw) {
  if (!raw) return null;
  const v = String(raw).trim().toLowerCase();
  if (v === 'nhe' || v === 'nah' || v.startsWith('nhe-') || v.startsWith('nah-')) return 'nhe';
  const base = v.split(/[-_]/)[0];
  return base in DICTS ? base : null;
}

function detectInitialLang() {
  try {
    const q = new URLSearchParams(globalThis.location?.search ?? '').get('lang');
    const fromUrl = normalizeLang(q);
    if (fromUrl) return fromUrl;
  } catch { /* sin location */ }
  try {
    const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
    const fromStorage = normalizeLang(saved);
    if (fromStorage) return fromStorage;
  } catch { /* sin almacenamiento */ }
  return 'es';
}

let current = detectInitialLang();
const listeners = new Set();

function applyHtmlLang(code) {
  const meta = LANGS.find(l => l.code === code) ?? LANGS[0];
  try {
    if (globalThis.document?.documentElement) {
      globalThis.document.documentElement.lang = meta.htmlLang;
    }
  } catch { /* sin DOM */ }
}

applyHtmlLang(current);

export const getLang = () => current;
export const getLangMeta = (code = current) => LANGS.find(l => l.code === code) ?? LANGS[0];
export const getLocale = () => getLangMeta().locale;

export function setLang(code, { syncUrl = true } = {}) {
  const next = normalizeLang(code) ?? 'es';
  const changed = next !== current;
  current = next;
  try { globalThis.localStorage?.setItem(STORAGE_KEY, next); } catch { /* sin almacenamiento */ }
  applyHtmlLang(next);
  if (syncUrl) {
    try {
      if (globalThis.location && globalThis.history?.replaceState) {
        const u = new URL(globalThis.location.href);
        if (next === 'es') u.searchParams.delete('lang');
        else u.searchParams.set('lang', next);
        globalThis.history.replaceState(null, '', u.pathname + u.search + u.hash);
      }
    } catch { /* sin history */ }
  }
  if (changed) {
    for (const fn of listeners) {
      try { fn(next); } catch (e) { console.error('i18n listener', e); }
    }
  }
  return next;
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const hasKey = key => Object.prototype.hasOwnProperty.call(es, key);

export function t(key, vars) {
  let s = DICTS[current]?.[key] ?? es[key] ?? key;
  if (vars) {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }
  return s;
}

export function tSite(name) {
  const k = SITE_KEYS[name];
  return k ? t(k) : name;
}

export function tPlaceType(type) {
  const k = `place_type.${type}`;
  if (hasKey(k)) return t(k);
  const s = String(type ?? '');
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

export const tCityName = (id, fallback) => hasKey(`city.${id}.name`) ? t(`city.${id}.name`) : fallback;
export const tCityShort = (id, fallback) => hasKey(`city.${id}.short`) ? t(`city.${id}.short`) : fallback;
export const tCityMotto = (id, fallback) => hasKey(`city.${id}.motto`) ? t(`city.${id}.motto`) : fallback;
export const tMon = (id, field, fallback) => {
  const k = `mon.${id}.${field}`;
  return hasKey(k) ? t(k) : fallback;
};
