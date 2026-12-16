# Deploymentstatus

Bijgewerkt op 16 december 2026. Dit bestand beschrijft de laatst gecontroleerde serverdeploy.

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

## Uitgevoerde controles (16 december 2026):

- Frontend-bronbestanden (`frontend/src/App.tsx`, `frontend/src/index.css`, `frontend/src/theme.css`, `frontend/tailwind.config.js`, `frontend/index.html`) naar de server gekopieerd; bestaande server-`.env` en `data/` ongewijzigd gelaten.
- `docker compose build frontend` en `docker compose up -d --no-deps frontend`: build geslaagd, container opnieuw aangemaakt.
- `docker compose ps`: frontend en backend waren `healthy`.
- Homepage op `http://127.0.0.1:8089/`: HTTP 200.
- Eerder gecontroleerd: `/favicon.svg` HTTP 200 (`image/svg+xml`), gehashte kerstafbeelding HTTP 200, `POST /api/submit` met leeg testobject HTTP 400 en `/app/data`stafbeelding: HTTP 200.
- `POST /api/submit` met een leeg testobject: HTTP 400, zoals verwacht door de validatie.
- `/app/data` was schrijfbaar voor de backendcontainer.

Er is geen geldige reactie ingestuurd tijdens de controle; dat zou CSV-data toevoegen en mogelijk een Discord-melding versturen.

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
