# Onderhoud

Voer serveropdrachten uit in `~/christmas-card-2026` op `<server>`.

## Status en healthchecks

```bash
docker compose ps
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8089/
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8089/favicon.svg
docker compose exec backend wget -qO- http://127.0.0.1:5000/health
docker compose exec backend test -w /app/data
```

Verwacht: frontend en backend `healthy`, HTTP 200 voor de pagina en favicon, en een succesvolle backend-healthcheck. De Compose-healthcheck controleert ook dat `/app/data` schrijfbaar is.

## Logs

```bash
docker compose logs --tail=100
docker compose logs --tail=100 backend
docker compose logs --tail=100 frontend
```

De backendlog kan fouten van CSV-opslag of een ingestelde Discord-webhook bevatten. Toon of plak geen webhook-URL's of inhoud uit `.env`.

## Reacties back-uppen

De hostmap `data/` bevat `responses.csv`. Bewaar de kopie buiten de projectmap:

```bash
mkdir -p "$HOME/christmas-card-backups"
cp -p data/responses.csv "$HOME/christmas-card-backups/responses-$(date +%Y%m%d-%H%M%S).csv"
```

Controleer de bestandsgrootte en datum zonder de inhoud van reacties in logs of chats te plakken:

```bash
stat data/responses.csv
```

## Reacties herstellen

Herstellen overschrijft de actieve CSV. Controleer eerst het back-upbestand en maak een kopie van de huidige CSV. Stop daarna de backend, herstel het bestand en start de backend opnieuw:

```bash
docker compose stop backend
if [ -f data/responses.csv ]; then cp -p data/responses.csv "$HOME/christmas-card-backups/responses-before-restore-$(date +%Y%m%d-%H%M%S).csv"; fi
cp -p "$HOME/christmas-card-backups/responses-YYYYMMDD-HHMMSS.csv" data/responses.csv
docker compose up -d backend
docker compose ps
```

Vervang de voorbeeldnaam door het juiste back-upbestand. De backend-entrypoint zet de maprechten bij het starten goed.

## Code en configuratie bijwerken

Synchroniseer bronbestanden zonder `.env`, `.env.local`, `data/`, `node_modules/` of `dist/` te overschrijven. Let bij het kopiëren van frontendbestanden op de juiste submappen: `App.tsx`, `index.css` en `theme.css` horen in `frontend/src/`, terwijl `tailwind.config.js` en `index.html` in `frontend/` staan. Bouw op de server opnieuw:

```bash
docker compose up -d --build
docker compose ps
```

Frontendwijzigingen aan begroetingsteksten, kleuren, layout, animaties of de footer vragen een frontendbuild. Het kleurenpalet staat in `frontend/src/index.css` (CSS-variabelen) en `frontend/src/theme.css`; de footerlinks naar GitHub en LinkedIn staan boven in `frontend/src/App.tsx`. Een gewijzigde server-`.env` voor `GREETING_*` wordt bij de volgende frontendbuild gebruikt. `DISCORD_WEBHOOK_URL` wordt door de backend gelezen; hermaak de backendcontainer na een wijziging:

```bash
docker compose up -d --no-deps --force-recreate backend
```

Bewaar de server-`.env` buiten back-uparchieven die worden gedeeld. Gebruik `docker compose down -v` niet als gewone updateopdracht.

## Problemen oplossen

### Frontend niet bereikbaar

```bash
docker compose ps
docker compose logs --tail=100 frontend
curl -i http://127.0.0.1:8089/
curl -i http://127.0.0.1:8089/favicon.svg
```

### API niet bereikbaar

```bash
docker compose logs --tail=100 backend
docker compose exec backend wget -qO- http://127.0.0.1:5000/health
curl -i -H 'Content-Type: application/json' -d '{}' http://127.0.0.1:8089/api/submit
```

De laatste opdracht hoort HTTP 400 te geven omdat velden ontbreken; er wordt dan geen reactie opgeslagen.

### Reacties worden niet opgeslagen

```bash
docker compose exec backend test -w /app/data
docker compose exec backend ls -la /app/data
docker compose logs --tail=100 backend
```

De container-entrypoint herstelt de rechten van de datamap bij het starten. Bewerk of verwijder geen CSV-bestanden tijdens actieve inzendingen.

### Publieke domeinnaam werkt niet

Controleer DNS-resolutie en de reverse-proxyroute apart van de containers. Op 14 december 2026 resolveerde `kerstkaart.banaantjejowie.com` niet en was er geen Caddy-route voor het domein. De LAN-dienst is `http://<server>:8089`.

### Elementen laden niet op iPhone

Controleer eerst of de laatste frontendbuild is uitgerold en of de browser geen oude CSS/JS uit cache gebruikt. Daarna:

```bash
docker compose logs --tail=100 frontend
curl -sS -o /dev/null -w '%{http_code} %{size_download}\n' http://127.0.0.1:8089/
```

Belangrijke aandachtspunten bij iOS-problemen:

- De build moet `safari14`/`ios14` als target hebben (`frontend/vite.config.ts`). Controleer in de gebouwde CSS dat er geen `@media (width<=` meer staat en dat `100vh` als fallback naast `100svh` aanwezig is.
- Het portret wordt op volledige resolutie (1691×2638) geleverd als WebP (~297 KB) met PNG-fallback. Verlaag de resolutie niet: een 380px-kader op een 3×-telefoon heeft ~1140 echte pixels nodig en wordt anders zichtbaar soft. Vervang de bron alleen door een vergelijkbaar hoge resolutie en genereer de WebP opnieuw met `sharp` (WebP quality 88, alphaQuality 95).
- Zware `filter: blur()` en `drop-shadow` op veel elementen kunnen iOS Safari laten haperen; de mobiele mediaquery verlaagt deze bewust.
- Test lokaal met een smalle viewport (bijv. 390×844) en controleer dat `document.documentElement.scrollWidth` niet groter is dan `window.innerWidth`.

## Schijfruimte

```bash
docker system df
docker stats --no-stream
```

Verwijder geen Docker-volumes of projectdata als algemene opschoonactie. Verifieer eerst welke image of volume bij deze Compose-stack hoort en dat er een bruikbare back-up van de reacties bestaat.
