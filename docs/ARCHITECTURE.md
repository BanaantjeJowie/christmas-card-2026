# Architectuur

## Overzicht

De website bestaat uit een React-frontend, een Express-API en een CSV-bestand voor reacties. In productie draaien frontend en backend als aparte Compose-services.

```text
Browser
  │
  ├── GET / en statische bestanden ──> Nginx (frontend, hostpoort 8089)
  │                                      │
  └── POST /api/submit ────────────────>└── proxy naar backend:5000
                                                   │
                                                   ├── data/responses.csv
                                                   └── optionele Discord-webhook
```

## Frontend

- React en TypeScript, gebouwd met Vite.
- Tailwind CSS en eigen CSS verzorgen de responsive styling en het kerstthema: fel rood, dennengroen, warm goud en sneeuwwit op een donkere groene achtergrond met kleurgloed, twinkelende lichtjes en sneeuwval.
- Framer Motion verzorgt de openings- en invoeranimaties. Bij een klik op het cadeau schudt het cadeau, vliegen deksel en strik weg, verschijnen lichtstralen, flits en confetti-sparkles en opent daarna de kaart. Bij `prefers-reduced-motion` wordt de animatie overgeslagen.
- De footer onderaan de pagina linkt naar GitHub (`https://github.com/BanaantjeJowie`) en LinkedIn (`https://www.linkedin.com/in/jo%C3%AB-boone-1b99402a9/`).
- De enige portretbron is `assets/portraits/merry-christmas.png`; Vite bundelt die als statisch bestand met hash in de naam.
- `frontend/public/favicon.svg` bevat de kerstmuts-favicon.
- `GREETING_TITLE`, `GREETING_MESSAGE` en `GREETING_SIGNATURE` worden tijdens de frontendbuild in de client opgenomen. Gebruik hiervoor geen geheimen.
- In lokale ontwikkeling draait Vite op poort 3000 en proxyt `/api` naar `127.0.0.1:5000`.

## Backend

`backend/src/index.ts` start Express op `PORT` (Compose gebruikt 5000).

| Methode en pad | Functie |
|---|---|
| `POST /api/submit` | Valideert en bewaart een reactie; verstuurt daarna optioneel een Discord-webhook |
| `GET /health` | Healthcheck met status en tijdstempel |

Het aanvraagobject voor `/api/submit` bevat:

```json
{
  "name": "string, maximaal 100 tekens",
  "reply": "string, optioneel, maximaal 500 tekens",
  "favouriteMemory": "string, maximaal 500 tekens"
}
```

`name` en `favouriteMemory` zijn verplicht. Express beperkt JSON- en URL-encoded bodies tot 10 KB. De rate limiter staat standaard op 10 aanvragen per 60 seconden per proces.

## Opslag en meldingen

- Compose bind-mount `./data` naar `/app/data`.
- Het CSV-pad in Compose is `/app/data/responses.csv`.
- `docker-entrypoint.sh` maakt de datamap schrijfbaar voor `nodejs` en voert daarna het Node-proces als die gebruiker uit.
- `DISCORD_WEBHOOK_URL` is optioneel. Zonder waarde slaat de backend de Discord-melding over.
- Als Discord een ingestelde melding afwijst, kan de API een fout teruggeven nadat de CSV-reactie al is opgeslagen.

## Docker en netwerk

- `frontend`: Nginx op containerpoort 80; gepubliceerd als hostpoort 8089.
- `backend`: Express op containerpoort 5000, alleen op het Compose-netwerk.
- Nginx routeert `/api/` naar `http://backend:5000`.
- De healthcheck van de frontend vraagt `/health` op `127.0.0.1:80`; de backend controleert ook of `/app/data` schrijfbaar is.
- `Dockerfile.frontend` bouwt de Vite-app in een Node 22-stage en kopieert de output naar Nginx.
- `Dockerfile.backend` bouwt de API in Node 22 en installeert alleen productieafhankelijkheden in de runtime-image.
- De root-`Dockerfile` bouwt beide onderdelen in één Node-container; Compose met twee containers is de actieve serveropstelling.

## Configuratie

Docker Compose leest variabelen uit de projectroot-`.env`. Alleen de drie `GREETING_*`-variabelen worden als frontend-buildargument doorgegeven. De Discord-webhook blijft in de backendomgeving. Zie [Deployment](DEPLOYMENT.md) en [Security](SECURITY.md).
