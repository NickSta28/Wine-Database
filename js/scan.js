// Foto-Scan für die Wunschliste (ab 1.7.0): Foto laden, für die Erkennung verkleinern,
// Etikett-Rahmen berechnen und das Etikett zuschneiden. Die Erkennung selbst läuft in der
// Supabase Edge Function „label-scan“ (Schlüssel bleibt dort).

const MIN = 0.03; // kleinster Rahmen (Anteil des Bildes)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export async function loadPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Das Foto konnte nicht geöffnet werden.')); i.src = url; });
    if (!img.naturalWidth || !img.naturalHeight) throw new Error('Das Foto konnte nicht geöffnet werden.');
    return { img, url, w: img.naturalWidth, h: img.naturalHeight };
  } catch (e) { URL.revokeObjectURL(url); throw e; }
}

// Foto für die Erkennung: längste Seite 1600 px, JPEG → Base64 ohne Präfix
export function scanPayload(p, max = 1600, quality = 0.85) {
  const s = Math.min(1, max / Math.max(p.w, p.h));
  const c = document.createElement('canvas'); c.width = Math.round(p.w * s); c.height = Math.round(p.h * s);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(p.img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality).split(',')[1] || '';
}

// Etikett-Ausschnitt als JPEG (längste Seite höchstens max px)
export function cropBlob(p, box, max = 720, quality = 0.85) {
  const sx = box.x * p.w, sy = box.y * p.h, sw = Math.max(1, box.w * p.w), sh = Math.max(1, box.h * p.h);
  const s = Math.min(1, max / Math.max(sw, sh));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s));
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(p.img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Zuschnitt fehlgeschlagen'))), 'image/jpeg', quality));
}

// Ohne erkannten Rahmen: mittig, quer
export const defaultBox = () => ({ x: 0.25, y: 0.3, w: 0.5, h: 0.4 });

// Sichtfenster um den Rahmen (zoomt auf die Gegend des Etiketts, damit die Griffe groß genug sind)
export function viewWindow(box, margin = 0.8) {
  const x0 = clamp(box.x - margin * box.w, 0, 1), y0 = clamp(box.y - margin * box.h, 0, 1);
  const x1 = clamp(box.x + box.w + margin * box.w, 0, 1), y1 = clamp(box.y + box.h + margin * box.h, 0, 1);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// Rahmen in Prozent des Sichtfensters (für left/top/width/height)
export function framePct(box, win) {
  return { left: (box.x - win.x) / win.w * 100, top: (box.y - win.y) / win.h * 100, width: box.w / win.w * 100, height: box.h / win.h * 100 };
}

// Rahmen ziehen: mode 'move' oder Ecke 'nw' | 'ne' | 'sw' | 'se'; dx, dy als Anteil des Bildes; bleibt im Sichtfenster
export function dragBox(box, mode, dx, dy, win) {
  const L = win.x, T = win.y, R = win.x + win.w, B = win.y + win.h;
  if (mode === 'move') {
    return { x: clamp(box.x + dx, L, R - box.w), y: clamp(box.y + dy, T, B - box.h), w: box.w, h: box.h };
  }
  let x0 = box.x, y0 = box.y, x1 = box.x + box.w, y1 = box.y + box.h;
  if (mode.includes('w')) x0 = clamp(x0 + dx, L, x1 - MIN); else x1 = clamp(x1 + dx, x0 + MIN, R);
  if (mode.includes('n')) y0 = clamp(y0 + dy, T, y1 - MIN); else y1 = clamp(y1 + dy, y0 + MIN, B);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/* ---------- Doppelte erkennen ---------- */
const norm = (s) => String(s == null ? '' : s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const keyOf = (p, n, y) => norm(p) + '|' + norm(n) + '|' + (y || '');
// 'wunsch' | 'keller' | null – gleicher Erzeuger + Wein + Jahrgang
export function duplicateOf(row, wishlist, wines) {
  const k = keyOf(row.producer, row.name, row.vintage);
  if ((wines || []).some((w) => keyOf(w.producer, w.name, w.vintage) === k)) return 'keller';
  if ((wishlist || []).some((w) => keyOf(w.producer, w.name, w.vintage) === k)) return 'wunsch';
  return null;
}

// „Vinum 12/2026“ + Seite → „Vinum 12/2026, S. 85“
export const sourceText = (src, page) => {
  const s = String(src || '').trim(), p = String(page || '').trim().replace(/^s\.?\s*/i, '');
  return (s ? s + (p ? ', S. ' + p : '') : (p ? 'S. ' + p : '')) || null;
};
