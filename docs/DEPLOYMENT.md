# Deployment

## Huidige server

- SSH-alias: `<server>`
- Projectmap: `~/christmas-card-2026`
- Frontend op het LAN: `http://<server>:8089`
- Compose-services: `frontend` (Nginx) en `backend` (Express)
- Reacties staan in `data/responses.csv` op de server.

De server heeft al een `.env` met configuratie. Behoud dit bestand en de `data/`-map bij broncode-updates. Kopieer geen lokale `.env`, `.env.local`, `node_modules/` of `dist/` naar de server.

## Een serverdeploy uitvoeren

1. Synchroniseer de bijgewerkte bronbestanden naar `~/christmas-card-2026`. Sluit secrets, `data/`, `node_modules/` en lokale `dist/`-mappen uit. De bestaande server-`.env` en `data/` moeten behouden blijven.
2. Bouw en start de Compose-services op de server:

   ```bash
   ssh <server>
   cd ~/christmas-card-2026
   docker compose up -d --build
   docker compose ps
   ```

3. Controleer de site en healthstatus:

   ```bash
   curl -i http://127.0.0.1:8089/
   curl -i http://127.0.0.1:8089/health
   docker compose exec backend wget -qO- http://127.0.0.1:5000/health
   ```

Een frontendwijziging kan ook afzonderlijk worden uitgerold:

```bash
docker compose build frontend
docker compose up -d --no-deps frontend
```

Let bij het kopiëren van frontendbestanden op de juiste submappen: `App.tsx`, `index.css` en `theme.css` horen in `frontend/src/`; `tailwind.config.js` en `index.html` horen in `frontend/`.

Een broncodewijziging vereist een imagebuild. Alleen `docker compose restart` herbouwt de code niet.

## Environmentinstellingen

Compose leest de projectroot-`.env`. De frontendbuild krijgt alleen `GREETING_TITLE`, `GREETING_MESSAGE` en `GREETING_SIGNATURE` als buildargumenten. Wijzigingen aan deze waarden vereisen een nieuwe frontendbuild. `DISCORD_WEBHOOK_URL` wordt alleen aan de backend doorgegeven en is optioneel.

Bij een eerste installatie, als `.env` nog niet bestaat:

```bash
cd ~/christmas-card-2026
cp backend/.env.example .env
```

Vul daarna de eigen instellingen in. Gebruik dit kopieercommando niet op een bestaande serverinstallatie; het zou configuratie kunnen overschrijven.

## Netwerk en domein

De frontend is gepubliceerd als hostpoort `8089`; de backendpoort `5000` is alleen intern op het Compose-netwerk bereikbaar. Nginx proxyt `/api/` naar `backend:5000`.

Op 14 december 2026 was `kerstkaart.banaantjejowie.com` niet resolveerbaar via DNS en stond er geen Caddy-route voor dit domein ingesteld. De LAN-URL hierboven werkt. Voor publieke toegang moeten DNS en de bestaande reverse-proxy-/tunnelconfiguratie voor het domein worden ingericht. Het project configureert die externe onderdelen niet automatisch.

## Veilige controle

Een leeg API-object test de route en validatie zonder een reactie op te slaan:

```bash
curl -i -H 'Content-Type: application/json' \
  -d '{}' http://127.0.0.1:8089/api/submit
```

Verwacht: HTTP 400. Een geldige testreactie schrijft naar CSV en kan een Discord-melding versturen; gebruik daarvoor alleen een afgesproken testprocedure.

## Logs en status

```bash
docker compose ps
docker compose logs --tail=100 backend
docker compose logs --tail=100 frontend
docker compose exec backend ls -la /app/data
```

## Data en rollback

Maak vóór handmatige datawijzigingen een kopie van `data/responses.csv`. Een normale code-update gebruikt geen `docker compose down -v`. Herstel nooit een volledige projectback-up over de actieve `.env` of `data/` zonder eerst de bestaande bestanden veilig te stellen.
