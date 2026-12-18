# Supabase-Einrichtung (Wine Database)

1. **Datenbank:** `schema.sql` ist bereits eingespielt. Für ein neues Projekt: Dashboard > SQL Editor > New query > Inhalt einfügen > Run.
2. **Konten:** Authentication > Users > Add user (E-Mail + Passwort, „Auto Confirm User“ anhaken) für jede Person.
   Danach unter Authentication > Sign In / Providers die Option „Allow new users to sign up“ ausschalten.
3. **Trennung der Konten:** Jede Tabelle hat `user_id` und Row Level Security. Etiketten liegen im privaten
   Speicher `labels` im Ordner `<user_id>/` und werden nur über zeitlich begrenzte Links angezeigt.

## Foto-Scan für die Wunschliste (ab 1.7.0)
Edge Function `functions/label-scan` (Quelltext hier im Repo, bereits bereitgestellt). Sie ruft die Claude-API auf, damit der Schlüssel nie im Browser steht.
1. Konto auf https://console.anthropic.com anlegen, unter Billing Guthaben aufladen und ein Ausgabenlimit setzen, unter API keys einen Schlüssel erzeugen.
2. Supabase-Dashboard > Edge Functions > Secrets > Add new secret: Name `ANTHROPIC_API_KEY`, Wert = der Schlüssel.
3. Optional: Secret `SCAN_ALLOWED_USERS` (Komma-getrennte Konto-IDs, Standard: nur Nicks Konto), `SCAN_DAILY_LIMIT` (Standard 30), `SCAN_MODEL`.
Tests der Logik: `node --experimental-strip-types --test supabase/functions/label-scan/logic.test.ts` und `node --test js/scan.test.mjs`.
