import { escapeRegex } from './sanitize.js';

const CITY_PATTERNS = [
  { test: /^(egypt|all|مصر|مصر كلها|كل مصر)$/i, regex: null },
  { test: /^(cairo|القاهرة|القاهره)$/i, regex: /(القاهرة|القاهره|Cairo)/i },
  {
    test: /^(giza|الجيزة|الجيزه|الشيخ زايد|sheikh zayed|6 october|اكتوبر)$/i,
    regex: /(الجيزة|الجيزه|Giza|الشيخ زايد|Sheikh Zayed|أكتوبر)/i,
  },
  {
    test: /^(alexandria|alex|الإسكندرية|الاسكندرية|اسكندرية|اسكندريه)$/i,
    regex: /(الإسكندرية|الاسكندرية|اسكندرية|اسكندريه|Alexandria)/i,
  },
  {
    test: /^(mansoura|المنصورة|المنصوره|منصورة|منصوره)$/i,
    regex: /(المنصورة|المنصوره|منصورة|منصوره|Mansoura)/i,
  },
];

/**
 * Resolves a bilingual Egyptian city/governorate parameter into a MongoDB RegExp filter.
 * Returns null when the user selects "All Egypt" (no city restriction).
 */
export function buildCityRegex(cityParam) {
  const cleaned = String(cityParam || '').trim();
  if (!cleaned) return null;

  for (const entry of CITY_PATTERNS) {
    if (entry.test.test(cleaned)) {
      return entry.regex;
    }
  }

  return new RegExp(escapeRegex(cleaned), 'i');
}
