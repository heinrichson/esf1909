export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

export const error = (status, message) => json({ error: message }, status);

// Reads a JSON body. Requiring application/json also blocks simple cross-site form posts.
export async function readJson(request) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return null;
  try {
    const body = await request.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

// Trimmed string field with a max length; returns null if missing/empty and required.
export function str(value, max, required = true) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!s) return required ? null : '';
  return s.slice(0, max);
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
export const isDate = (s) => typeof s === 'string' && DATE.test(s);
export const isDateOrDateTime = (s) => typeof s === 'string' && (DATE.test(s) || DATETIME.test(s));

export function parseId(params) {
  const id = Number(params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}
