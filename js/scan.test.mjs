// Test: node --test js/scan.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { viewWindow, framePct, dragBox, duplicateOf, sourceText, defaultBox } from './scan.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, a + ' ≠ ' + b);

test('Sichtfenster zoomt auf das Etikett und bleibt im Bild', () => {
  const win = viewWindow({ x: 0.32, y: 0.02, w: 0.2, h: 0.19 });
  assert.ok(win.x >= 0 && win.y >= 0 && win.x + win.w <= 1 && win.y + win.h <= 1);
  assert.equal(win.y, 0); // oben am Bildrand abgeschnitten
  near(win.x, 0.32 - 0.16);
  const fp = framePct({ x: 0.32, y: 0.02, w: 0.2, h: 0.19 }, win);
  assert.ok(fp.left > 0 && fp.left + fp.width < 100 && fp.top >= 0);
});
test('Rahmen verschieben bleibt im Sichtfenster', () => {
  const win = { x: 0.1, y: 0.1, w: 0.5, h: 0.5 };
  const b = dragBox({ x: 0.2, y: 0.2, w: 0.2, h: 0.2 }, 'move', 1, 1, win);
  near(b.x, 0.4); near(b.y, 0.4); near(b.w, 0.2);
  const c = dragBox({ x: 0.2, y: 0.2, w: 0.2, h: 0.2 }, 'move', -1, -1, win);
  near(c.x, 0.1); near(c.y, 0.1);
});
test('Ecken ziehen: Größe ändert sich, Mindestgröße gilt', () => {
  const win = { x: 0, y: 0, w: 1, h: 1 };
  const b0 = { x: 0.3, y: 0.3, w: 0.2, h: 0.2 };
  const se = dragBox(b0, 'se', 0.1, 0.05, win);
  near(se.x, 0.3); near(se.w, 0.3); near(se.h, 0.25);
  const nw = dragBox(b0, 'nw', 0.1, 0.1, win);
  near(nw.x, 0.4); near(nw.w, 0.1); near(nw.y, 0.4);
  const tiny = dragBox(b0, 'se', -5, -5, win);
  assert.ok(tiny.w >= 0.03 - 1e-9 && tiny.h >= 0.03 - 1e-9);
  const out = dragBox(b0, 'se', 5, 5, win);
  near(out.x + out.w, 1); near(out.y + out.h, 1);
});
test('Doppelte werden trotz Schreibweise erkannt', () => {
  const wines = [{ producer: 'Robert Weil', name: 'Kiedrich Turmberg Riesling trocken', vintage: 2020 }];
  const wish = [{ producer: 'Pieroth', name: 'Riesling Reserve Brut', vintage: 2024 }];
  assert.equal(duplicateOf({ producer: 'robert  weil', name: 'Kiedrich Turmberg Riesling Trocken', vintage: 2020 }, wish, wines), 'keller');
  assert.equal(duplicateOf({ producer: 'Pieroth', name: 'Riesling Reserve Brut', vintage: 2024 }, wish, wines), 'wunsch');
  assert.equal(duplicateOf({ producer: 'Pieroth', name: 'Riesling Reserve Brut', vintage: 2023 }, wish, wines), null);
  assert.equal(duplicateOf({ producer: 'Müller', name: 'X', vintage: null }, [], []), null);
});
test('Quelle mit Seite', () => {
  assert.equal(sourceText('Vinum 12/2026', '85'), 'Vinum 12/2026, S. 85');
  assert.equal(sourceText('Vinum 12/2026', 'S. 85'), 'Vinum 12/2026, S. 85');
  assert.equal(sourceText('Vinum 12/2026', ''), 'Vinum 12/2026');
  assert.equal(sourceText('', ''), null);
  assert.ok(defaultBox().w > 0);
});
