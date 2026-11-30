/**
 * Strip keys starting with '$' or containing '.' to protect against NoSQL operator injection.
 */
export function sanitizeObject(input) {
  if (Array.isArray(input)) {
    return input.map(sanitizeObject);
  }
  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const clean = {};
    for (const [key, value] of Object.entries(input)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      clean[key] = sanitizeObject(value);
    }
    return clean;
  }
  return input;
}

export function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
