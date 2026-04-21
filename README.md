# gerbit

## Kundenportal MVP (laufende Anwendung)

Ich habe eine lauffähige MVP-Anwendung erstellt (Node.js + Express + Vanilla Frontend), damit du die wichtigsten Funktionen sofort im Browser testen kannst:
- Login mit Rollen (Super Admin / Kunde)
- Mandantengetrennte Projekte
- Entwurf speichern und veröffentlichen
- KI-Seitenentwurf (Demo)
- Analytics-Zusammenfassung (Demo)
- Audit-Logs (Admin-Endpoint)

## Starten
1. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
2. Server starten:
   ```bash
   npm run start
   ```
3. Im Browser öffnen:
   ```
   http://localhost:3000
   ```

## Demo-Zugänge
- `admin@agentur.local / Admin123!`
- `kunde@beispiel.de / Kunde123!`

## Wichtige Dateien
- `src/server.js` – API + Security-Middleware + Static Hosting
- `src/auth.js` – Session/Auth/Rollenprüfung
- `src/data.js` – In-Memory Seeddaten + Audit Log
- `public/index.html` – einfache Portal-Oberfläche

## Spezifikation
- [Kundenportal-Erweiterung: Website Operating System](docs/kundenportal-erweiterung-spec.md)
