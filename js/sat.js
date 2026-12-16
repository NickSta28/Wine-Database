// WSET-SAT (Systematic Approach to Tasting): exakte Skalen und Aromen für Level 2 und 3
// DB speichert englische Schlüssel, die App zeigt die deutschen WSET-Begriffe.
import { esc } from './util.js';

const L5 = [['low', 'niedrig'], ['medium_minus', 'mittel (–)'], ['medium', 'mittel'], ['medium_plus', 'mittel (+)'], ['high', 'hoch']];
const L3s = [['low', 'niedrig'], ['medium', 'mittel'], ['high', 'hoch']];
const INT5 = [['light', 'verhalten'], ['medium_minus', 'mittel (–)'], ['medium', 'mittel'], ['medium_plus', 'mittel (+)'], ['pronounced', 'ausgeprägt']];
const INT3 = [['light', 'verhalten'], ['medium', 'mittel'], ['pronounced', 'ausgeprägt']];
const BODY5 = [['light', 'schlank'], ['medium_minus', 'mittel (–)'], ['medium', 'mittel'], ['medium_plus', 'mittel (+)'], ['full', 'voll']];
const BODY3 = [['light', 'schlank'], ['medium', 'mittel'], ['full', 'voll']];
const FIN5 = [['short', 'kurz'], ['medium_minus', 'mittel (–)'], ['medium', 'mittel'], ['medium_plus', 'mittel (+)'], ['long', 'lang']];
const FIN3 = [['short', 'kurz'], ['medium', 'mittel'], ['long', 'lang']];

export const KINDS = [['weiss', 'Weiß'], ['rose', 'Rosé'], ['rot', 'Rot']];
export const SOURCES = [['kurs', 'Kurs'], ['restaurant', 'Restaurant'], ['zuhause', 'Zuhause'], ['sonstige', 'Sonstige']];

const HUE = {
  weiss: [['green_yellow', 'Grüngelb'], ['lemon', 'Zitronengelb'], ['gold', 'Goldgelb'], ['amber', 'Bernsteingelb'], ['brown', 'Braun']],
  rot: [['purple', 'Purpurrot'], ['ruby', 'Rubinrot'], ['garnet', 'Granatrot'], ['tawny', 'Braunrot'], ['brown', 'Braun']],
  rose2: [['pink', 'Hellrosa'], ['pink_orange', 'Rosaorange'], ['orange', 'Orange']],
  rose3: [['pink', 'Hellrosa'], ['salmon', 'Lachsfarben'], ['orange', 'Orange']]
};

// Skalen je Level: [Feld, Überschrift, Optionen]
export function scales(level, kind) {
  const l3 = level === 3;
  return {
    clarity: [['clear', 'klar'], ['hazy', 'trüb']],
    depth: [['pale', 'blass'], ['medium', 'mittel'], [l3 ? 'intense' : 'deep', l3 ? 'intensiv' : 'tief']],
    hue: kind === 'rose' ? (l3 ? HUE.rose3 : HUE.rose2) : HUE[kind],
    nose_clean: [['clean', 'sauber'], ['unclean', 'unsauber']],
    nose_intensity: l3 ? INT5 : INT3,
    development: [['youthful', 'jugendlich'], ['developing', '1. Reifenoten'], ['fully_developed', 'voll gereift'], ['tired', 'müde / Höhepunkt überschritten']],
    sweetness: l3 ? [['dry', 'trocken'], ['off_dry', 'fast trocken'], ['medium_dry', 'halbtrocken'], ['medium_sweet', 'halbsüss'], ['sweet', 'süss']]
      : [['dry', 'trocken'], ['off_dry', 'fast trocken'], ['medium_sweet', 'mittelsüss'], ['sweet', 'süss']],
    acidity: l3 ? L5 : L3s, tannin: l3 ? L5 : L3s,
    alcohol: L3s.map(([k, l]) => [k, l]),
    body: l3 ? BODY5 : BODY3, palate_intensity: l3 ? INT5 : INT3, finish: l3 ? FIN5 : FIN3,
    quality: [['poor', 'schwach'], ['acceptable', 'akzeptabel'], ['good', 'gut'], ['very_good', 'sehr gut'], ['outstanding', 'hervorragend']],
    readiness: [['can_drink_potential', 'kann getrunken werden, hat aber noch Potenzial'], ['drink_now', 'jetzt trinken, nicht für Alterung / Lagerung geeignet']]
  };
}

// Abschnitte des Formulars: [Titel, [[Feld, Beschriftung, nur Level, nur Weinart]]]
export const SECTIONS = [
  ['Aussehen', [['clarity', 'Klarheit', 2], ['depth', 'Farbtiefe'], ['hue', 'Farbton']]],
  ['Nase', [['nose_clean', 'Reintönigkeit', 2], ['nose_intensity', 'Intensität'], ['development', 'Entwicklungsstadium', 3], ['@nose', 'Aromen']]],
  ['Gaumen', [['sweetness', 'Süsse'], ['acidity', 'Säure'], ['tannin', 'Tannin', 0, 'rot'], ['alcohol', 'Alkohol'], ['body', 'Körper'], ['palate_intensity', 'Intensität'], ['@palate', 'Aromen'], ['finish', 'Abgang']]],
  ['Fazit', [['quality', 'Qualität'], ['readiness', 'Trinkreife / Reifungspotenzial', 3]]]
];
export const MAX_AROMAS = 8;

// Aromen: LEX[levelKey][kind] = {primaer|sekundaer|tertiaer: [[Gruppe, [Begriffe]]]}
const LEX = {"L2":{"weiss":{"primaer":[["Floral",["Blüten","Rose","Veilchen"]],["Grüne Früchte",["Apfel","Stachelbeere","Birne","Traube"]],["Zitrusfrüchte",["Grapefruit","Zitrone","Limette","Orange"]],["Steinobst",["Pfirsich","Aprikose","Nektarine"]],["Tropische Früchte",["Banane","Litschi","Mango","Melone","Passionsfrucht","Ananas"]],["Fruchtreife",["Unreife Früchte","Reife Früchte","Trockenfrüchte","Gekochte Früchte"]],["Krautig",["Grüne Paprikaschote","Gras","Tomatenblätter","Spargel"]],["Kräuterwürzig",["Eukalyptus","Minze","medizinisch","Lavendel","Fenchel","Dill"]],["Scharfe Gewürze",["Schwarzer/weisser Pfeffer","Lakritze"]],["Andere",["nasse Steine","Bonbons"]]],"sekundaer":[["Hefesatz, Autolyse",["Biskuit","Brot","Toast","Gebäck","Brioche","Brotteig"]],["BSA",["Butter","Käse","Sahne"]],["Eiche",["Vanille","Gewürznelke","Kokosnuss","Zedernholz","Holzkohle","Rauch","Schokolade","Kaffee"]]],"tertiaer":[["Absichtliche Oxidation",["Mandel","Marzipan","Haselnuss","Walnuss","Schokolade","Kaffee","Karamell"]],["Fruchtentwicklung",["Trockenfrüchte","Orangenmarmelade","Benzin/Petrolnote","Zimt","Ingwer","Muskatnuss","Mandel","Haselnuss","Honig","Karamell"]]]},"rot":{"primaer":[["Floral",["Blüten","Rose","Veilchen"]],["Rote Früchte",["Rote Johannisbeere","Preiselbeere","Himbeere","Erdbeere","rote Kirsche","rote Pflaume"]],["Schwarze Früchte",["Schwarze Johannisbeere","Brombeere","Heidelbeere","schwarze Kirsche","schwarze Pflaume"]],["Fruchtreife",["Unreife Früchte","Reife Früchte","Trockenfrüchte","Gekochte Früchte"]],["Krautig",["Grüne Paprikaschote","Gras","Tomatenblätter","Spargel"]],["Kräuterwürzig",["Eukalyptus","Minze","medizinisch","Lavendel","Fenchel","Dill"]],["Scharfe Gewürze",["Schwarzer/weisser Pfeffer","Lakritze"]],["Andere",["nasse Steine","Bonbons"]]],"sekundaer":[["Hefesatz, Autolyse",["Biskuit","Brot","Toast","Gebäck","Brioche","Brotteig"]],["BSA",["Butter","Käse","Sahne"]],["Eiche",["Vanille","Gewürznelke","Kokosnuss","Zedernholz","Holzkohle","Rauch","Schokolade","Kaffee"]]],"tertiaer":[["Absichtliche Oxidation",["Mandel","Haselnuss","Walnuss","Schokolade","Kaffee","Karamell"]],["Fruchtentwicklung",["Trockenfrüchte","Leder","Erde","Pilze","Fleisch","Tabak","nasses Laub","Waldboden","Karamell"]]]},"rose":{"primaer":[["Floral",["Blüten","Rose","Veilchen"]],["Zitrusfrüchte",["Grapefruit","Zitrone","Limette","Orange"]],["Steinobst",["Pfirsich","Aprikose","Nektarine"]],["Tropische Früchte",["Banane","Litschi","Mango","Melone","Passionsfrucht","Ananas"]],["Rote Früchte",["Rote Johannisbeere","Preiselbeere","Himbeere","Erdbeere","rote Kirsche","rote Pflaume"]],["Schwarze Früchte",["Schwarze Johannisbeere","Brombeere","Heidelbeere","schwarze Kirsche","schwarze Pflaume"]],["Fruchtreife",["Unreife Früchte","Reife Früchte","Trockenfrüchte","Gekochte Früchte"]],["Krautig",["Grüne Paprikaschote","Gras","Tomatenblätter","Spargel"]],["Kräuterwürzig",["Eukalyptus","Minze","medizinisch","Lavendel","Fenchel","Dill"]],["Scharfe Gewürze",["Schwarzer/weisser Pfeffer","Lakritze"]],["Andere",["nasse Steine","Bonbons"]]],"sekundaer":[["Hefesatz, Autolyse",["Biskuit","Brot","Toast","Gebäck","Brioche","Brotteig"]],["BSA",["Butter","Käse","Sahne"]],["Eiche",["Vanille","Gewürznelke","Kokosnuss","Zedernholz","Holzkohle","Rauch","Schokolade","Kaffee"]]],"tertiaer":[["Absichtliche Oxidation",["Mandel","Haselnuss","Walnuss","Schokolade","Kaffee","Karamell"]],["Fruchtentwicklung",["Trockenfrüchte","Leder","Erde","Pilze","Fleisch","Tabak","nasses Laub","Waldboden","Karamell"]]]}},"L3":{"rot":{"primaer":[["Floral",["Geranie","Blüten","Rose","Veilchen"]],["Rote Früchte",["Rote Johannisbeere","Preiselbeere","Himbeere","Erdbeere","rote Kirsche","rote Pflaume"]],["Schwarze Früchte",["Schwarze Johannisbeere","Brombeere","Heidelbeere","schwarze Kirsche","schwarze Pflaume"]],["Getrocknete/gekochte Früchte",["Feige","Backpflaume","Rosine","Sultanine","Kirschwasser","Marmeladigkeit","gebacken","Fruchtkompott","Fruchtkonserve"]],["Krautig",["Grüne Paprikaschote","Gras","Tomatenblätter","Spargel","Schwarze Johannisbeerblätter"]],["Kräuterwürzig",["Eukalyptus","Minze","medizinisch","Lavendel","Fenchel","Dill"]],["Scharfe Gewürze",["Schwarzer/weisser Pfeffer","Lakritze"]],["Andere",["Feuerstein","nasse Steine","nasse Wolle"]]],"sekundaer":[["Eiche",["Vanille","Gewürznelke","Muskatnuss","Kokosnuss","Karamellbonbon","Toast","Zedernholz","Holzkohle","Rauch","Schokolade","Kaffee","Harz"]]],"tertiaer":[["Absichtliche Oxidation",["Mandel","Marzipan","Haselnuss","Walnuss","Schokolade","Kaffee","Toffee","Karamell"]],["Fruchtentwicklung",["Feige","Backpflaume","Teer","getrocknete Brombeere","getrocknete Preiselbeere","gekochte Brombeere","gekochte rote Pflaume"]],["Flaschenreife",["Leder","Waldboden","Erde","Pilze","Wildbret","Tabak","vegetabil","feuchtes Laub","fleischig","Bauernhof"]]]},"weiss":{"primaer":[["Floral",["Akazie","Geissblatt","Kamille","Holunderblüte","Geranie","Blüten","Rose","Veilchen"]],["Grüne Früchte",["Apfel","Stachelbeere","Birne","Birnendrops","Quitte","Traube"]],["Zitrusfrüchte",["Grapefruit","Zitrone","Limette","Orangenschale","Zitronenschale"]],["Steinobst",["Pfirsich","Kiwi","Aprikose","Nektarine"]],["Tropische Früchte",["Banane","Litschi","Mango","Melone","Passionsfrucht","Ananas"]],["Getrocknete/gekochte Früchte",["Feige","Backpflaume","Rosine","Sultanine","Kirschwasser","Marmeladigkeit","gebacken","Fruchtkompott","Fruchtkonserve"]],["Krautig",["Grüne Paprikaschote","Gras","Tomatenblätter","Spargel","Schwarze Johannisbeerblätter"]],["Kräuterwürzig",["Eukalyptus","Minze","medizinisch","Lavendel","Fenchel","Dill"]],["Scharfe Gewürze",["Schwarzer/weisser Pfeffer","Lakritze"]],["Andere",["Feuerstein","nasse Steine","nasse Wolle","Botrytis","Acetaldehyd"]]],"sekundaer":[["Hefesatz, Autolyse",["Biskuit","Brot","Toast","Gebäck","Brioche","Brotteig"]],["BSA",["Butter","Käse","Sahne"]],["Eiche",["Vanille","Gewürznelke","Muskatnuss","Kokosnuss","Karamellbonbon","Toast","Zedernholz","Holzkohle","Rauch","Schokolade","Kaffee","Harz"]]],"tertiaer":[["Absichtliche Oxidation",["Mandel","Marzipan","Haselnuss","Walnuss","Schokolade","Kaffee","Toffee","Karamell"]],["Fruchtentwicklung",["getrocknete Aprikose","Marmelade","getrockneter Apfel","getrocknete Banane"]],["Flaschenreife",["Benzin/Petrolnote","Kerosin","Zimt","Ingwer","Muskatnuss","Toast","nussig","Pilze","Heu","Honig","feuchtes Stroh"]]]},"rose":{"primaer":[["Floral",["Geranie","Blüten","Rose","Veilchen"]],["Rote Früchte",["Rote Johannisbeere","Preiselbeere","Himbeere","Erdbeere","rote Kirsche","rote Pflaume"]],["Schwarze Früchte",["Schwarze Johannisbeere","Brombeere","Heidelbeere","schwarze Kirsche","schwarze Pflaume"]],["Getrocknete/gekochte Früchte",["Feige","Backpflaume","Rosine","Sultanine","Kirschwasser","Marmeladigkeit","gebacken","Fruchtkompott","Fruchtkonserve"]],["Krautig",["Grüne Paprikaschote","Gras","Tomatenblätter","Spargel","Schwarze Johannisbeerblätter"]],["Kräuterwürzig",["Eukalyptus","Minze","medizinisch","Lavendel","Fenchel","Dill"]],["Scharfe Gewürze",["Schwarzer/weisser Pfeffer","Lakritze"]],["Andere",["Feuerstein","nasse Steine","nasse Wolle"]]],"sekundaer":[["Eiche",["Vanille","Gewürznelke","Muskatnuss","Kokosnuss","Karamellbonbon","Toast","Zedernholz","Holzkohle","Rauch","Schokolade","Kaffee","Harz"]]],"tertiaer":[["Absichtliche Oxidation",["Mandel","Marzipan","Haselnuss","Walnuss","Schokolade","Kaffee","Toffee","Karamell"]],["Fruchtentwicklung",["Feige","Backpflaume","Teer","getrocknete Brombeere","getrocknete Preiselbeere","gekochte Brombeere","gekochte rote Pflaume"]],["Flaschenreife",["Leder","Waldboden","Erde","Pilze","Wildbret","Tabak","vegetabil","feuchtes Laub","fleischig","Bauernhof"]]]}}};
export const STAGES = [['primaer', 'Primär'], ['sekundaer', 'Sekundär'], ['tertiaer', 'Tertiär'], ['zusatz', 'Weitere Aromen (nicht im WSET-Schema)']];
// Ergänzende Aromen, die im WSET-Schema fehlen (typische Begriffe aus Weinbeschreibungen). Nicht Teil der WSET-Lösungen.
export const ZUSATZ = 'Zusatz · ';
export const EIGENE = ZUSATZ + 'Eigene: ';
const X_FRUCHT = ['Kiwi', 'Cassis', 'Grüner Apfel', 'Rhabarber', 'Quitte', 'Mirabelle', 'Reneklode', 'Mandarine', 'Blutorange', 'Bergamotte', 'Yuzu', 'Zitronengras', 'Zitronenmelisse', 'Maracuja', 'Guave', 'Papaya', 'Karambole', 'Honigmelone', 'Wassermelone', 'Kokos'];
const X_ROT = ['Sauerkirsche', 'Kirschlikör', 'Zwetschge', 'Schlehe', 'Hagebutte', 'Holunderbeere', 'Cassis', 'Waldbeeren', 'Brombeermarmelade', 'Pflaumenmus', 'Datteln'];
const X_BLUETE = ['Holunder', 'Orangenblüte', 'Jasmin', 'Lindenblüte', 'Weißdorn', 'Rosenblätter', 'Pfingstrose', 'Mandelblüte'];
const X_KRAUT = ['Brennnessel', 'Johannisbeerlaub', 'Erbsenschote', 'Heu', 'frisch gemähtes Gras', 'Petersilie', 'Basilikum', 'Salbei', 'Thymian', 'Rosmarin', 'Waldmeister', 'Zitronenthymian', 'Bohnenkraut', 'Wacholder'];
const X_MIN = ['Stein', 'Kreide', 'Salz', 'Schiefer', 'Graphit', 'Eisen', 'Feuerstein', 'Rauch', 'Salzzitrone'];
const X_WUERZ = ['Ingwer', 'Safran', 'Anis', 'Piment', 'Kardamom', 'Zimt', 'Nelke', 'Muskat', 'Vanille', 'Pfeffer'];
const X_SUESS = ['Honig', 'Wachs', 'Butterkeks', 'Karamell', 'Lanolin', 'Bienenwachs', 'Vanillepudding', 'Mandel', 'Trüffel', 'Zigarrenkiste', 'Tabak', 'Leder', 'Waldboden', 'Teer'];
const EXTRA = {
  weiss: [['Früchte', X_FRUCHT], ['Blüten', X_BLUETE], ['Kräuter und Grünes', X_KRAUT], ['Mineralik und Rauch', X_MIN], ['Würze', X_WUERZ], ['Süss, Wachs, Nuss, Reife', X_SUESS]],
  rose: [['Früchte', X_FRUCHT.concat(['Erdbeere', 'Himbeere', 'Wassermelone', 'Rhabarber', 'Grapefruit'])], ['Blüten', X_BLUETE], ['Kräuter und Grünes', X_KRAUT], ['Mineralik und Rauch', X_MIN], ['Würze', X_WUERZ], ['Süss, Wachs, Nuss, Reife', X_SUESS]],
  rot: [['Früchte', X_ROT.concat(X_FRUCHT.slice(0, 4))], ['Blüten', X_BLUETE.concat(['Veilchenblätter'])], ['Kräuter und Grünes', X_KRAUT.concat(['Lorbeer', 'Oregano', 'Majoran', 'Minze'])], ['Mineralik und Rauch', X_MIN.concat(['Asche', 'Speck', 'Graphit'])], ['Würze', X_WUERZ.concat(['Lakritz', 'Zedernholz', 'Sandelholz'])], ['Süss, Wachs, Nuss, Reife', X_SUESS.concat(['Schokolade', 'Kaffee', 'Mokka', 'Espresso', 'Rumtopf'])]]
};
const base = (level, kind) => (LEX['L' + level] || LEX.L2)[kind] || LEX['L' + level].weiss;
const cache = {};
export const lexicon = (level, kind) => {
  const k = level + kind; if (cache[k]) return cache[k];
  const b = base(level, kind), have = new Set();
  for (const st of Object.keys(b)) for (const [, t] of b[st]) for (const x of t) have.add(x.toLowerCase());
  const zusatz = EXTRA[kind].map(([g, t]) => [ZUSATZ + g, [...new Set(t)].filter((x) => !have.has(x.toLowerCase()))]).filter(([, t]) => t.length);
  return (cache[k] = { ...b, zusatz });
};
export const isWset = (key) => !String(key).startsWith(ZUSATZ);
export const aromaKey = (group, term) => group + ': ' + term;

export function kindOfWine(type) {
  return type === 'Rotwein' ? 'rot' : type === 'Rosé' ? 'rose' : 'weiss';
}
export const labelOf = (level, kind, field, key) => {
  const o = (scales(level, kind)[field] || []).find((x) => x[0] === key);
  return o ? o[1] : '';
};
// Felder, die bei Wechsel von Level/Weinart ungültig werden, leeren
export function sanitize(f) {
  const sc = scales(f.level, f.wine_kind);
  for (const k of Object.keys(sc)) if (f[k] && !sc[k].some((o) => o[0] === f[k])) f[k] = null;
  if (f.wine_kind !== 'rot') f.tannin = null;
  if (f.level === 2) { f.development = null; f.readiness = null; } else { f.clarity = null; f.nose_clean = null; }
  return f;
}
export const FIELDS = ['clarity', 'depth', 'hue', 'nose_clean', 'nose_intensity', 'development', 'sweetness', 'acidity', 'tannin', 'alcohol', 'body', 'palate_intensity', 'finish', 'quality', 'readiness'];
export const blank = (wine) => sanitize({
  level: 2, source: 'zuhause', blind: false, wine_kind: kindOfWine(wine && wine.wine_type),
  nose_aromas: [], palate_aromas: [], notes: '', ...Object.fromEntries(FIELDS.map((k) => [k, null]))
});
export const summary = (t) => [t.depth && labelOf(t.level, t.wine_kind, 'depth', t.depth), t.hue && labelOf(t.level, t.wine_kind, 'hue', t.hue)].filter(Boolean).join(' · ');
export { esc };
