// Verkostung (WSET-SAT): Liste und Formular
import { esc, deDate } from './util.js';
import { icon } from './views.js';
import * as SAT from './sat.js';

const KIND_TYPE = { weiss: 'Weißwein', rose: 'Rosé', rot: 'Rotwein' };
export const kindType = (k) => KIND_TYPE[k];
const wineLine = (w) => [w.producer, w.vintage].filter(Boolean).join(' · ');
const Q_LABEL = Object.fromEntries(SAT.scales(2, 'weiss').quality);
export const wineLabel = (w) => [w.name, w.producer, w.vintage].filter(Boolean).join(' · ');

/* ---------- Liste ---------- */
export const SAT_FILTERS = [['all', 'Alle'], ['2', 'Level 2'], ['3', 'Level 3'], ['out', 'Nicht im Keller'], ['rot', 'Rot'], ['weiss', 'Weiß']];
export function listView(S, D) {
  const q = (S.satQ || '').trim().toLowerCase(), f = S.satF || 'all';
  const rows = D.tastings.map((t) => ({ t, w: D.byId.get(t.wine_id) })).filter((x) => x.w).filter(({ t, w }) => {
    if (f === '2' || f === '3') return String(t.level) === f;
    if (f === 'out') return w.stock <= 0;
    if (f === 'rot') return t.wine_kind === 'rot';
    if (f === 'weiss') return t.wine_kind === 'weiss' || t.wine_kind === 'rose';
    return true;
  }).filter(({ w, t }) => !q || [w.name, w.producer, w.grape, w.region, w.vintage, t.notes].join(' ').toLowerCase().includes(q));
  const card = ({ t, w }) => {
    const ql = SAT.labelOf(t.level, t.wine_kind, 'quality', t.quality);
    const gone = w.stock <= 0;
    return '<a class="card sat-card" href="#/verkostung/' + t.id + '"><div class="sat-top"><b>' + esc(w.name) + '</b><span class="sat-date">' + esc(deDate(t.tasted_on)) + '</span></div>' +
      '<div class="sub" style="font-size:13px">' + esc(wineLine(w)) + '</div><div class="sat-tags"><span class="tag">Level ' + t.level + '</span>' +
      (ql ? '<span class="tag q">' + esc(ql) + '</span>' : '') + '<span class="tag' + (gone ? ' out' : '') + '">' + (gone ? 'nicht im Keller' : 'im Keller') + '</span>' +
      (t.source ? '<span class="tag">' + esc((SAT.SOURCES.find((s) => s[0] === t.source) || [0, ''])[1]) + '</span>' : '') + (t.blind ? '<span class="tag">blind</span>' : '') + '</div>' +
      (SAT.summary(t) ? '<div class="note" style="margin-top:6px">' + esc(SAT.summary(t)) + '</div>' : '') + '</a>';
  };
  return '<div class="top"><div><div class="eyebrow">WSET · SAT</div><h1>Verkostung</h1></div></div>' +
    '<div class="search" style="margin-top:6px"><div class="box"><input id="satq" type="search" placeholder="Wein, Weingut, Rebsorte …" value="' + esc(S.satQ || '') + '" autocomplete="off"></div></div>' +
    '<div class="rfil">' + SAT_FILTERS.map(([k, l]) => '<button class="chip" data-act="sat-filter" data-k="' + k + '" aria-pressed="' + (f === k) + '">' + l + '</button>').join('') + '</div>' +
    '<div class="btns" style="margin:14px 0"><a class="btn" href="#/verkostung/neu">Neue Verkostung (Wein ohne Keller)</a></div>' +
    (rows.length ? '<div class="wgrid">' + rows.map(card).join('') + '</div>'
      : '<div class="empty"><b>' + (D.tastings.length ? 'Keine Treffer' : 'Noch keine Verkostungen') + '</b>' + (D.tastings.length ? '' : 'Lege eine Verkostungsnotiz nach dem WSET-Schema an – für Weine aus deinem Keller oder auch ohne.') + '</div>');
}

/* ---------- Formular ---------- */
const opts = (field, items, cur, extra = '') => '<div class="opts wrapo" role="group">' + items.map(([k, l]) => '<button type="button" data-act="sf-set" data-f="' + field + '" data-k="' + k + '"' + extra + ' aria-pressed="' + (cur === k) + '">' + esc(l) + '</button>').join('') + '</div>';
const row = (label, html) => '<div class="sf-row"><div class="sf-lbl">' + esc(label) + '</div>' + html + '</div>';

function aromaBlock(S, f, which) {
  const key = which === 'nose' ? 'nose_aromas' : 'palate_aromas', sel = f[key] || [];
  const lex = SAT.lexicon(f.level, f.wine_kind);
  const nice = (g) => g.replace(SAT.ZUSATZ, '');
  const chip = (k, label) => '<button type="button" class="chip" data-act="sf-aroma" data-w="' + which + '" data-k="' + esc(k) + '" aria-pressed="' + sel.includes(k) + '">' + esc(label) + '</button>';
  const body = SAT.STAGES.map(([st, stl]) => (lex[st] || []).length ? '<div class="sf-stage">' + stl + (st === 'zusatz' ? '' : 'aromen') + '</div>' + lex[st].map(([g, terms]) =>
    '<details class="sf-grp" data-g="' + which + '|' + esc(g) + '"' + ((S.sfOpen || new Set()).has(which + '|' + g) ? ' open' : '') + '><summary>' + esc(nice(g)) + (terms.some((t) => sel.includes(SAT.aromaKey(g, t))) ? ' <b>·</b>' : '') + '</summary><div class="sf-aro">' +
    terms.map((t) => chip(SAT.aromaKey(g, t), t)).join('') + '</div></details>').join('') : '').join('');
  const own = sel.filter((k) => k.startsWith(SAT.EIGENE));
  const free = '<div class="sf-stage">Eigenes Aroma</div>' + (own.length ? '<div class="sf-aro">' + own.map((k) => chip(k, k.slice(SAT.EIGENE.length))).join('') + '</div>' : '') +
    '<div class="sf-add"><input id="sfa-' + which + '" data-aroin="' + which + '" placeholder="z. B. Kaktusfeige" autocomplete="off"><button type="button" class="btn ghost small" data-act="sf-aroma-add" data-w="' + which + '">Hinzufügen</button></div>';
  return '<div class="sf-count">' + sel.length + ' / ' + SAT.MAX_AROMAS + ' gewählt <span class="opt">(WSET: 6–8 Aromen)</span></div>' + body + free;
}

export function formView(S, D) {
  const f = S.sf, sc = SAT.scales(f.level, f.wine_kind), w = f.wine_id ? D.byId.get(f.wine_id) : null;
  const ICON = { Aussehen: 'aussehen', Nase: 'nase', Gaumen: 'gaumen', Fazit: 'fazit' };
  const sec = (title, ic, inner) => '<section class="sf-sec"><h2 class="sf-h"><img class="sf-ico" src="img/sat-' + ic + '.png" alt="" width="34" height="34"><span>' + title + '</span></h2>' + inner + '</section>';
  const sections = SAT.SECTIONS.map(([title, fields]) => sec(title, ICON[title], '<div class="card sf-card">' + fields.filter(([, , lv, kd]) => (!lv || lv === f.level) && (!kd || kd === f.wine_kind)).map(([fld, label]) =>
    fld === '@nose' ? row(label, aromaBlock(S, f, 'nose')) : fld === '@palate' ? row(label, aromaBlock(S, f, 'palate')) : row(label, opts(fld, sc[fld], f[fld]))).join('') + '</div>')).join('');
  const headInner = w
    ? '<div class="card sf-card"><div class="sf-lbl" style="margin:0">Wein Eckdaten</div><div><b>' + esc(w.name) + '</b><div class="sub" style="font-size:13px">' + esc(wineLine(w)) + (w.stock > 0 ? ' · im Keller' : ' · nicht im Keller') + '</div></div></div>'
    : '<div class="card sf-card"><div class="sf-lbl" style="margin:0">Wein Eckdaten</div><div class="field"><label for="sf-name">Wein *</label><input id="sf-name" data-sf="wname" list="dl-sfwines" autocomplete="off" value="' + esc(f.wname || '') + '" placeholder="Name – oder einen Wein aus dem Keller wählen"></div>' +
      '<datalist id="dl-sfwines">' + D.wines.map((x) => '<option value="' + esc(wineLabel(x)) + '">').join('') + '</datalist>' +
      '<div class="frow tight"><div class="field"><label for="sf-prod">Weingut</label><input id="sf-prod" data-sf="wproducer" autocomplete="off" value="' + esc(f.wproducer || '') + '"></div>' +
      '<div class="field" style="flex:0 0 96px"><label for="sf-vin">Jahrgang</label><input id="sf-vin" data-sf="wvintage" inputmode="numeric" value="' + esc(f.wvintage || '') + '"></div></div>' +
      '<div class="field tight"><label for="sf-grape">Rebsorte / Region (optional)</label><input id="sf-grape" data-sf="wgrape" autocomplete="off" value="' + esc(f.wgrape || '') + '"></div></div>';
  const settings = 
    '<div class="card sf-card">' + row('Level', opts('level', [['2', 'Level 2'], ['3', 'Level 3']], String(f.level))) +
    row('Weinart', opts('wine_kind', SAT.KINDS, f.wine_kind)) +
    '<div class="field tight"><label for="sf-date">Datum</label><input id="sf-date" data-sf="tasted_on" type="date" value="' + esc(f.tasted_on) + '"></div>' +
    row('Anlass', opts('source', SAT.SOURCES, f.source)) +
    '<label class="sf-sw"><input type="checkbox" data-sf="blind"' + (f.blind ? ' checked' : '') + '> Blind verkostet</label></div>';
  const head = sec('Verkostungs-Eckdaten', 'eckdaten', headInner.replace(/<\/div>$/, '') + settings.replace('<div class="card sf-card">', ''));
  return '<a class="back" href="' + (f.from ? '#/wein/' + f.from : '#/verkostung') + '">' + icon('back') + (f.from ? 'Zurück zum Wein' : 'Verkostung') + '</a><div class="top"><div><div class="eyebrow">WSET · SAT</div><h1>' + (f.tid ? 'Verkostung bearbeiten' : 'Neue Verkostung') + '</h1></div></div>' +
    '<form data-form="sat" class="sf" novalidate>' + head +
    sections +
    sec('Notiz', 'notiz', '<div class="field"><textarea data-sf="notes" rows="3" placeholder="Eigene Anmerkungen (optional)">' + esc(f.notes || '') + '</textarea></div>') +
    '<div class="btns">' + (f.tid ? '<button type="button" class="btn ghost" data-act="sf-del" style="color:#8A2B33">Löschen</button>' : '<a class="btn ghost" href="' + (f.from ? '#/wein/' + f.from : '#/verkostung') + '">Abbrechen</a>') + '<button class="btn" type="submit">Speichern</button></div></form>';
}
