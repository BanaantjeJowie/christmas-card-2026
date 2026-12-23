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
- Na het openen van de kaart verschijnt een subtiele scroll-indicator (`ScrollHint` in `App.tsx`, styling `.scroll-hint` in `index.css`): een klein label met een zacht deinend pijltje onderaan het scherm. De indicator verdwijnt zodra er gescrold is of zodra het reactieformulier in beeld komt, en wordt niet getoond als het formulier al zichtbaar is (desktop). Bij `prefers-reduced-motion` staat de animatie uit.
- Het portret wordt op **volledige resolutie** geleverd via `<picture>`: `assets/portraits/merry-christmas.webp` (1691×2638, ~297 KB) voor browsers met WebP-ondersteuning en `assets/portraits/merry-christmas.png` (1691×2638, ~2,2 MB) als fallback. De WebP is visueel identiek aan de PNG maar veel kleiner. Verlaag de resolutie niet: het kader is 380 CSS px en op een 3×-telefoon zijn ~1140 echte pixels nodig; kleinere varianten worden zichtbaar soft. Vite bundelt beide bestanden met een hash in de naam.
- `frontend/public/favicon.svg` bevat de kerstmuts-favicon.
- `GREETING_TITLE`, `GREETING_MESSAGE` en `GREETING_SIGNATURE` worden tijdens de frontendbuild in de client opgenomen. Gebruik hiervoor geen geheimen.
- In lokale ontwikkeling draait Vite op poort 3000 en proxyt `/api` naar `127.0.0.1:5000`.

### iOS Safari-compatibiliteit

De site moet ook op oudere iPhones werken. Daarvoor gelden deze afspraken:

- `vite.config.ts` zet `build.target` en `build.cssTarget` op `safari14`/`ios14`. Vite 8 standaardiseert anders naar Safari 16.4+, waardoor range-mediaqueries (`@media (width<=720px)`) en modernere JS op oudere iPhones worden genegeerd of falen.
- Gebruik in CSS klassieke `@media (max-width: …)`-queries, geen range-syntax.
- Geef `100svh` altijd een `100vh`-fallback ervoor, en `inset` altijd losse `top/right/bottom/left`-waarden.
- De eigen CSS staat bewust buiten Tailwind's `@layer`, met een kleine unlayered reset in `index.css`, omdat Safari < 15.4 layered CSS negeert.
- Vermijd zware effecten op kleine schermen: de `@media (max-width: 720px)`-regels verlagen de blur van `.ambient` en verwijderen de `drop-shadow` per sneeuwvlok.
- `index.html` gebruikt `viewport-fit=cover`; de footer en cover houden rekening met `env(safe-area-inset-*)`.
- Het portret gebruikt vaste `width`/`height`-attributen en `decoding="async"`, zodat de layout niet verspringt en de afbeelding niet blokkeert.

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
