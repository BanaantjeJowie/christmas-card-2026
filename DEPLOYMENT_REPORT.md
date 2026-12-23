# Deploymentstatus

Bijgewerkt op 23 december 2026. Dit bestand beschrijft de laatst gecontroleerde serverdeploy.

## Server

- SSH-hostalias: `<server>`
- Projectmap: `~/christmas-card-2026`
- Frontend: `http://<server>:8089`
- Compose-services: `christmas-card-frontend` en `christmas-card-backend`
- Reactiedata: hostmap `data/`, gemount op `/app/data`
- Server-`.env` en reactiedata blijven buiten de frontendbuild.

## Huidige implementatie

- React/Vite-frontend met een levendig kerstthema (rood, dennengroen, goud, sneeuwwit), donkere groene achtergrond met kleurgloed en lichtjes, en sneeuwval.
- Cadeau met openingsanimatie: schudden, deksel en strik vliegen weg, lichtstralen/flits en confetti-sparkles, daarna opent de kaart. Bij `prefers-reduced-motion` direct openen.
- Persoonlijke begroeting, portret, SVG-favicon, reactieformulier en een footer met GitHub- en LinkedIn-links.
- Nginx serveert de statische frontend en proxyt `/api/` naar de backend.
- Express verwerkt `POST /api/submit` en `GET /health`.
- Reacties worden naar CSV geschreven. Discord-meldingen zijn optioneel en gebruiken uitsluitend een backendvariabele.
- Docker Compose bouwt frontend en backend vanuit bronbestanden; Node 22 wordt gebruikt voor de backend en frontend-build.
- De backend-entrypoint corrigeert de rechten van `/app/data` en start Node daarna als gebruiker `nodejs`.

## Uitgevoerde controles (23 december 2026)

- Gewijzigde bestanden naar de server gekopieerd: `frontend/index.html`, `frontend/vite.config.ts`, `frontend/src/App.tsx`, `frontend/src/index.css`, `frontend/src/global.d.ts` en `assets/portraits/merry-christmas.webp`. Bestaande server-`.env` en `data/` ongewijzigd gelaten.
- `docker compose build frontend` en `docker compose up -d --no-deps frontend`: build geslaagd, container opnieuw aangemaakt.
- `docker compose ps`: frontend en backend `healthy`.
- Homepage op `http://127.0.0.1:8089/`: HTTP 200, serveert de nieuwe bundel `index-CHAqWApd.css`.
- WebP-portret: HTTP 200, `image/webp`, 304.054 bytes.
- `POST /api/submit` met een leeg testobject: HTTP 400, zoals verwacht door de validatie.

Er is geen geldige reactie ingestuurd tijdens de controle; dat zou CSV-data toevoegen en mogelijk een Discord-melding versturen.

## iOS Safari-fix (23 december 2026)

Na meldingen dat elementen op iPhones niet goed laadden, zijn deze oorzaken gevonden en verholpen:

- **Range-mediaqueries**: Vite 8 standaardiseert CSS naar Safari 16.4+, waardoor `@media (width<=720px)` op oudere iPhones werd genegeerd en de mobiele layout wegviel. `build.cssTarget` en `build.target` staan nu op `safari14`/`ios14`; de gebouwde CSS bevat alleen nog klassieke `max-width`-queries.
- **Te zware afbeelding**: het portret was 1691×2638 en 2,3 MB. Het wordt nu op volledige resolutie geleverd als WebP (~297 KB) via `<picture>`, met de originele PNG als fallback, vaste `width`/`height` en `decoding="async"`. De WebP is visueel identiek aan de PNG maar veel kleiner; de resolutie is bewust niet verlaagd omdat het beeld anders zichtbaar soft wordt op 3×-telefoons.
- **`100svh` zonder fallback**: `100vh` toegevoegd vóór elke `100svh`.
- **`inset` en `aspect-ratio`**: losse `top/right/bottom/left`-waarden toegevoegd; het portretkader leunt niet meer op `aspect-ratio` maar op de intrinsieke afbeeldingsmaat.
- **Layered CSS**: een kleine unlayered reset toegevoegd omdat Safari < 15.4 Tailwind's `@layer`-preflight negeert.
- **Zware effecten op mobiel**: blur van `.ambient` verlaagd en `drop-shadow` per sneeuwvlok verwijderd onder 720px.
- **Safe areas**: `viewport-fit=cover` en `env(safe-area-inset-*)` in cover en footer.

Lokaal gecontroleerd op 390×844 en 1280×900: geen horizontale overflow, portret laadt als WebP, cadeau-animatie en formulier werken. Uitgerold op 23 december 2026.

## Scroll-indicator (23 december 2026)

Na het openen van de kaart verschijnt een subtiele scroll-indicator onderaan het scherm (`ScrollHint` in `frontend/src/App.tsx`, `.scroll-hint` in `frontend/src/index.css`). De indicator verbergt zich zodra er gescrold is of het reactieformulier in beeld komt, en is niet zichtbaar wanneer het formulier al in het eerste scherm staat (desktop). Op mobiel is het portret iets kleiner gemaakt (max. 260px) zodat de indicator niet over de ondertekening valt. Bij `prefers-reduced-motion` staat de deinanimatie uit. Uitgerold op 23 december 2026.

## Openstaande externe toegang

Op 14 december 2026 resolveerde `kerstkaart.banaantjejowie.com` niet via DNS. In de actieve Caddy-configuratie was ook geen route voor dit domein aanwezig. De website werkt op het LAN-adres hierboven, maar de publieke domeinnaam is pas beschikbaar nadat DNS en de reverse-proxyroute zijn geconfigureerd.

`generate-qr.js` codeert nog steeds `https://kerstkaart.banaantjejowie.com`. Controleer de publieke URL voordat je QR-codes afdrukt of verspreidt.

## Deployprocedure

1. Werk bronbestanden bij in `~/christmas-card-2026` zonder de bestaande `.env` of `data/` te overschrijven.
2. Bouw en start de services op de server:

   ```bash
   cd ~/christmas-card-2026
   docker compose up -d --build
   docker compose ps
   ```

3. Controleer de frontend, favicon en healthstatus. Raadpleeg [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) voor de volledige stappen.

## Back-up

Maak vóór wijzigingen aan reacties een aparte back-up van `data/responses.csv`. Bewaar `.env` veilig en neem deze niet op in bronarchieven of Docker-buildcontexten.
