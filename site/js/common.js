// Shared helpers. All user-provided text goes through textContent (el()), never innerHTML.

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined) node.append(c);
  return node;
}

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Fejl (${res.status})`), { status: res.status });
  return data;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

// "2026-12-16" or "2026-12-16T19:00" → Date in local time
export const parseLocal = (s) => new Date(s.length === 10 ? `${s}T00:00` : s);

export function formatDate(s) {
  return parseLocal(s).toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatEventTime(ev) {
  const start = parseLocal(ev.start);
  const day = start.toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long' });
  if (ev.all_day || ev.start.length === 10) {
    if (ev.end && ev.end !== ev.start) return `${day} – ${parseLocal(ev.end).toLocaleDateString('da-DK', { day: 'numeric', month: 'long' })}`;
    return day;
  }
  const t = (d) => d.toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' });
  return ev.end ? `${day}, kl. ${t(start)}–${t(parseLocal(ev.end))}` : `${day}, kl. ${t(start)}`;
}

export function dateBox(s, color) {
  const d = parseLocal(s);
  return el('div', { class: 'datebox', style: color ? `--cat:${color}` : undefined }, el('div', { class: 'd' }, String(d.getDate())), el('div', { class: 'm' }, MONTHS[d.getMonth()]));
}

export function notice(node, text, ok) {
  node.textContent = text;
  node.className = `notice ${ok ? 'ok' : 'err'}`;
}
