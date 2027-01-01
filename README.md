![Kerstkaart 2026 — een beetje kerstmagie voor jou](assets/readme/banner.webp)

# Kerstkaart 2026

Een Nederlandstalige kerstkaartwebsite met een interactieve cadeauverpakking, een persoonlijke groet, een portret en een reactieformulier.

## Screenshots

| Cadeau | Geopende kaart |
| --- | --- |
| ![Dicht cadeau op de landingspagina](assets/readme/card-closed.webp) | ![Geopende kaart met portret en groet](assets/readme/card-open.webp) |
| **Reactieformulier** | **Mobiel** |
| ![Formulier voor een berichtje terug](assets/readme/form.webp) | <img src="assets/readme/mobile-open.webp" alt="Kaart op mobiel" width="240"> |
| Naam en favoriete herinnering; het bericht is optioneel. | Geopend op 390×844, iOS Safari-target. |

## Wat de kaart doet

- Levendig kerstthema dat aansluit bij het portret: fel rood, dennengroen, warm goud en sneeuwwit, met een donkere groene achtergrond, zachte kleurgloed en twinkelende lichtjes.
- Sneeuwval op de achtergrond blijft aanwezig (witte en gouden vlokken); bij `prefers-reduced-motion` wordt de animatie uitgeschakeld.
- Klik op het cadeau voor een openingsanimatie: het cadeau schudt, het deksel en de strik vliegen eraf, lichtstralen/flits en confetti-sparkles verschijnen en daarna opent de kaart.
- De kaart gebruikt het portret op volledige resolutie (`assets/portraits/merry-christmas.webp` met `merry-christmas.png` als fallback) en `frontend/public/favicon.svg`.
- De frontend is afgestemd op iOS Safari: de build target `safari14`/`ios14`, klassieke mediaqueries, `100vh`-fallbacks, safe-area-insets en lichtere effecten op kleine schermen.
- De begroeting komt uit `GREETING_TITLE`, `GREETING_MESSAGE` en `GREETING_SIGNATURE`.
- Na het openen van de kaart verschijnt een subtiele scroll-indicator onderaan het scherm die verdwijnt zodra je scrolt of het formulier in beeld komt.
- Onderaan de pagina staat een footer met links naar GitHub (`https://github.com/BanaantjeJowie`) en LinkedIn (`https://www.linkedin.com/in/jo%C3%AB-boone-1b99402a9/`).
- Reacties gaan via `POST /api/submit` naar de backend, worden in `data/responses.csv` bewaard en worden naar Discord gestuurd als `DISCORD_WEBHOOK_URL` is ingesteld.
- Het formulier vraagt om een naam en favoriete herinnering; de reactie is optioneel.

De productieversie draait in Docker Compose: nginx op poort `8089` van de host, met de API intern op poort `5000`. Zie [Docker Compose op de server](#docker-compose-op-de-server).

## Techniek

| Onderdeel | Technologie |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Framer Motion |
| API | Node.js 22, Express 5, TypeScript |
| Opslag | CSV-bestand in `data/` |
| Productie frontend | Nginx-container, poort 8089 op de host |
| Productie API | Backendcontainer, intern op poort 5000 |

## Mappen en bestanden

```text
frontend/                 React-app, Vite-configuratie en favicon
  src/App.tsx             Kaart, animaties en formulier
  src/index.css           Vormgeving en effecten
  public/favicon.svg      Kerstmuts-favicon
backend/                  Express API en buildconfiguratie
assets/portraits/         Bronafbeelding voor de kaart
assets/readme/            Banner en screenshots voor deze README
data/                     Persistente reacties (responses.csv)
docs/                     Architectuur-, deploy-, beveiligings- en onderhoudsdocs
output/                   Gegenereerde QR-codebestanden
Dockerfile                Optionele gecombineerde Node-container
Dockerfile.frontend       Vite-build plus Nginx
Dockerfile.backend        Node API-container
docker-compose.yml        Aanbevolen productieopstelling met twee containers
docker-entrypoint.sh      Zet datafolderrechten en verlaagt daarna privileges
nginx.conf                SPA-serving en proxy voor /api/
.dockerignore             Sluit secrets, data en lokale buildbestanden uit
```

`dist/`-mappen en `node_modules/` worden lokaal gegenereerd en horen niet bij de bronbestanden.

## Lokaal ontwikkelen

Vereist Node.js 22 of hoger.

1. Installeer de backend en maak een lokaal backend-configuratiebestand:

   ```bash
   cd backend
   npm ci
   cp .env.example .env
   npm run dev
   ```

   For local CSV storage, set `CSV_FILE_PATH=../data/responses.csv` in `backend/.env`. The example's `/app/data` path is intended for Docker.

2. Open een tweede terminal en start de frontend:

   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

De frontend staat op `http://localhost:3000`. De Vite-devserver stuurt `/api/*` door naar `http://127.0.0.1:5000`. Vite leest alleen `GREETING_*`-instellingen uit het projectroot (`.env` of `.env.local`). Pas lokaal de begroeting aan in het rootbestand `.env.local`; backendinstellingen staan in `backend/.env`.

## Configuratie en secrets

`backend/.env.example` is een voorbeeld. Gebruik voor Docker Compose een `.env` in de projectroot. Compose geeft alleen de drie `GREETING_*`-waarden als build arguments aan de frontend door. `DISCORD_WEBHOOK_URL` blijft alleen beschikbaar voor de backend en is optioneel.

Belangrijke instellingen:

| Variabele | Gebruik |
|---|---|
| `GREETING_TITLE` | Titel van de groet |
| `GREETING_MESSAGE` | Tekst van de groet |
| `GREETING_SIGNATURE` | Afsluiting van de groet |
| `DISCORD_WEBHOOK_URL` | Optionele Discord-melding; alleen server-side |
| `CSV_FILE_PATH` | CSV-pad; Compose zet dit op `/app/data/responses.csv` |
| `RATE_LIMIT_WINDOW_MS` | Rate-limitperiode, standaard 60000 ms |
| `RATE_LIMIT_MAX_REQUESTS` | Maximum per periode, standaard 10 |

Vervang een bestaande server-`.env` niet blind door `.env.example`: dat kan productie-instellingen overschrijven. Zet secrets nooit in frontendcode of in een `VITE_*`-variabele.

## Docker Compose op de server

Na het bijwerken van bronbestanden op je server (voorbeeldpad `~/christmas-card-2026`):

```bash
ssh <server>
cd ~/christmas-card-2026
docker compose up -d --build
docker compose ps
```

Controleer de website op `http://localhost:8089` (of het adres van je server). Nginx serveert de frontend en routeert `/api/` naar de backend. Reacties blijven op de server staan in `data/responses.csv`; de backend-entrypoint herstelt bij het starten de schrijfrechten van de gemounte datamap.

## Nuttige opdrachten

```bash
docker compose logs -f
docker compose logs -f backend
docker compose logs -f frontend
docker compose exec backend wget -qO- http://127.0.0.1:5000/health
docker compose exec backend ls -la /app/data
```

Maak een back-up van `data/responses.csv` voordat je data herstelt of de datamap wijzigt. `docker compose down -v` is niet nodig voor een normale update.

## QR-code

`node generate-qr.js` maakt `output/qr-code.svg` en `output/qr-code.png`. De URL staat in `const URL` boven in het script (nu `https://kerstkaart.banaantjejowie.com`). Pas hem aan naar je eigen domein en controleer of DNS en reverse proxy werken voordat je QR-codes afdrukt.

## Documentatie

- [Projectstructuur](PROJECT_STRUCTURE.md)
- [Architectuur](docs/ARCHITECTURE.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Beveiliging](docs/SECURITY.md)
- [Onderhoud](docs/MAINTENANCE.md)
- [Deploymentstatus](DEPLOYMENT_REPORT.md)

## Licentie

MIT — zie [`LICENSE`](LICENSE). De code mag je vrij hergebruiken. De persoonlijke portretfoto in `assets/portraits/` en de persoonlijke groet vallen daar niet onder; die blijven van de auteur.
