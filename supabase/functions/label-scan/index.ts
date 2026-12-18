// Edge Function „label-scan“: Foto → Eckdaten + Etikett-Ausschnitt für die Wunschliste.
// Der API-Schlüssel liegt nur hier als Secret ANTHROPIC_API_KEY, nie im Browser.
// Zugriff: angemeldetes Konto UND auf der Freigabeliste; Tageslimit gegen unbeabsichtigte Kosten.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { buildBody, callClaude, parseResult, ScanError } from './logic.ts';

const ORIGINS = ['https://nicksta28.github.io', 'http://localhost:8000', 'http://127.0.0.1:8000'];
// Freigabeliste: Nicks Konto; per Secret SCAN_ALLOWED_USERS (Komma-getrennte Konto-IDs) überschreibbar
const ALLOWED = (Deno.env.get('SCAN_ALLOWED_USERS') || 'b77dcc5e-627c-471e-a92c-ecb3b1a9f033').split(',').map((s) => s.trim()).filter(Boolean);
const LIMIT = Number(Deno.env.get('SCAN_DAILY_LIMIT') || '30');
const MODEL = Deno.env.get('SCAN_MODEL') || 'claude-sonnet-5-5';
const MAX_B64 = 6_000_000; // ca. 4,5 MB Bild
const MEDIA = ['image/jpeg', 'image/png', 'image/webp'];

const cors = (req: Request) => {
  const o = req.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin'
  };
};
const send = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return send(req, 405, { error: 'Nur POST.' });
  try {
    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const { data: u, error: ue } = await admin.auth.getUser(jwt);
    if (ue || !u?.user) return send(req, 401, { error: 'Bitte neu anmelden.' });
    const uid = u.user.id;
    if (!ALLOWED.includes(uid)) return send(req, 403, { error: 'Der Foto-Scan ist für dieses Konto nicht freigeschaltet.' });

    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!apiKey) return send(req, 503, { error: 'Der Foto-Scan ist noch nicht eingerichtet (Secret ANTHROPIC_API_KEY fehlt).' });

    const body = await req.json().catch(() => null);
    const image = body && typeof body.image === 'string' ? body.image : '';
    const media = body && typeof body.media_type === 'string' ? body.media_type : 'image/jpeg';
    if (!image || image.length > MAX_B64 || !MEDIA.includes(media) || !/^[A-Za-z0-9+/=]+$/.test(image)) return send(req, 400, { error: 'Das Foto ist ungültig oder zu groß.' });

    // Tageslimit (Reihenfolge: erst zählen, bei Fehler zurückgeben)
    const day = new Date().toISOString().slice(0, 10);
    const { data: row } = await admin.from('scan_usage').select('n').eq('user_id', uid).eq('day', day).maybeSingle();
    const used = row?.n ?? 0;
    if (used >= LIMIT) return send(req, 429, { error: 'Tageslimit erreicht (' + LIMIT + ' Scans). Morgen geht es weiter.' });
    await admin.from('scan_usage').upsert({ user_id: uid, day, n: used + 1 });

    try {
      const wine = parseResult(await callClaude(apiKey, buildBody(image, media, MODEL)));
      return send(req, 200, { wine, remaining: LIMIT - used - 1 });
    } catch (e) {
      await admin.from('scan_usage').upsert({ user_id: uid, day, n: used }); // misslungener Scan zählt nicht
      throw e;
    }
  } catch (e) {
    if (e instanceof ScanError) return send(req, e.status, { error: e.message });
    console.error(e);
    return send(req, 500, { error: e instanceof Error && /Ergebnis/.test(e.message) ? e.message : 'Unerwarteter Fehler beim Foto-Scan.' });
  }
});
