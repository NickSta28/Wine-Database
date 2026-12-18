// Test: node --experimental-strip-types --test supabase/functions/label-scan/logic.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBody, callClaude, parseResult, sanitizeBox, sanitizeWine, ScanError, TOOL } from './logic.ts';

const good = {
  content: [{ type: 'tool_use', name: 'record_wine', input: {
    found: true, producer: ' Pieroth ', name: 'Riesling Reserve Brut', vintage: 2024, grape: 'Riesling', wine_type: 'Schaumwein',
    style: 'brut', region: null, description: 'Sekt aus eigener Produktion, hier dosiert mit einem Grossen Gewächs.', derived: ['wine_type', 'bogus'],
    label_box: { x: 0.32, y: 0.02, w: 0.2, h: 0.19 }, other_wines_visible: true } }]
};

test('Ergebnis wird übernommen und bereinigt', () => {
  const w = parseResult(good);
  assert.equal(w.producer, 'Pieroth');
  assert.equal(w.vintage, 2024);
  assert.equal(w.wine_type, 'Schaumwein');
  assert.deepEqual(w.derived, ['wine_type']);
  assert.equal(w.region, null);
  assert.equal(w.other_wines_visible, true);
  assert.deepEqual(w.label_box, { x: 0.32, y: 0.02, w: 0.2, h: 0.19 });
});
test('ungültige Werte werden verworfen', () => {
  const w = sanitizeWine({ vintage: 1850, wine_type: 'Met', name: '   ', label_box: { x: 2, y: -1, w: 5, h: 0.001 }, derived: 'x' });
  assert.equal(w.vintage, null); assert.equal(w.wine_type, null); assert.equal(w.name, null);
  assert.equal(w.label_box, null); assert.deepEqual(w.derived, []);
  assert.equal(sanitizeWine({ vintage: '2021' }).vintage, 2021);
});
test('Etikett-Rahmen wird ins Bild geklemmt', () => {
  const b = sanitizeBox({ x: 0.9, y: 0.9, w: 0.5, h: 0.5 })!;
  assert.ok(Math.abs(b.w - 0.1) < 1e-9 && Math.abs(b.h - 0.1) < 1e-9 && b.x === 0.9 && b.y === 0.9);
  assert.equal(sanitizeBox(null), null); assert.equal(sanitizeBox({ x: 'a', y: 0, w: 1, h: 1 }), null);
});
test('Antwort ohne Werkzeug-Aufruf ist ein Fehler', () => {
  assert.throws(() => parseResult({ content: [{ type: 'text', text: 'hm' }] }), /kein Ergebnis/);
  assert.throws(() => parseResult(null), /kein Ergebnis/);
});
test('Anfrage: Bild, erzwungenes Werkzeug, Schema passt', () => {
  const b = buildBody('QUJD', 'image/jpeg', 'claude-sonnet-5-5');
  assert.equal(b.tool_choice.type, 'auto');
  assert.equal(b.tools[0].name, 'record_wine');
  assert.equal(b.messages[0].content[0].source.data, 'QUJD');
  assert.equal(b.tools[0], TOOL);
  assert.ok(TOOL.input_schema.required.every((k) => k in TOOL.input_schema.properties));
});
const fake = (status: number, body: unknown) => (async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })) as unknown as typeof fetch;
test('Fehlerabbildung der API', async () => {
  assert.deepEqual(await callClaude('k', {}, fake(200, good)), good);
  for (const [st, re, code] of [[401, /abgelehnt/, 502], [429, /überlastet/, 503], [529, /überlastet/, 503], [400, /400/, 502]] as const) {
    await assert.rejects(callClaude('k', {}, fake(st, 'x')), (e: any) => e instanceof ScanError && re.test(e.message) && e.status === code);
  }
  await assert.rejects(callClaude('k', {}, fake(400, 'Your credit balance is too low')), /Guthaben/);
});
