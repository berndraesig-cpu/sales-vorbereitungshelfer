# Sales-Vorbereitungshelfer

Die Benutzeroberfläche läuft über GitHub Pages; KI-Anfragen gehen über einen Cloudflare Worker.

## Sicherheit

Die Anwendung enthält keinen API-Schlüssel. Der Worker erwartet `OPENAI_API_KEY` als geheime Cloudflare-Umgebungsvariable. Zugangsdaten werden nie in GitHub eingecheckt.

## Lokaler Stand

`index.html` ist eine bereinigte Kopie des bisherigen Prototyps und ruft nach der Konfiguration den Worker auf.

## Einmaliges Deployment des Workers

1. Bei Cloudflare anmelden und Node.js 18 oder neuer installieren.
2. Im Projektordner `npx wrangler login` ausführen.
3. Den Worker mit `npx wrangler deploy` veröffentlichen.
4. Den Schlüssel sicher setzen: `npx wrangler secret put OPENAI_API_KEY`.
5. Die ausgegebene Worker-URL in `index.html` bei `API_ENDPOINT` eintragen und die Änderung nach GitHub hochladen.
