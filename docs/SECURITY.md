# Beveiliging en privacy

## Reactiegegevens

`POST /api/submit` accepteert een naam (maximaal 100 tekens), een optionele reactie (maximaal 500 tekens) en een verplichte favoriete herinnering (maximaal 500 tekens). De backend trimt en begrenst de waarden, en accepteert JSON- en URL-encoded bodies tot 10 KB.

Inzendingen worden opgeslagen in `data/responses.csv`. Er is geen endpoint om reacties via de website op te vragen. Beperk server- en back-uptoegang tot personen die de reacties mogen lezen. Bewaar CSV-back-ups veilig en verwijder ze volgens het eigen bewaarbeleid.

## Discord-webhook

- `DISCORD_WEBHOOK_URL` is optioneel en hoort alleen in de server-`.env`.
- De webhook wordt vanuit de backend aangeroepen nadat de CSV is bijgewerkt.
- Zet de URL nooit in frontendcode, `VITE_*`-instellingen, een screenshot of openbare logs.
- Een webhookfout kan tot een foutantwoord leiden nadat de reactie al in CSV is opgeslagen.

## Invoer, API en netwerk

- Express valideert verplichte velden en begrenst veldlengtes.
- Express Rate Limit staat standaard op 10 verzoeken per 60 seconden per backendproces. De standaardstore is in-memory; de teller wordt na een herstart gereset.
- Helmet voegt backend securityheaders toe; Nginx voegt aanvullende headers toe.
- CORS staat standaard `http://localhost:3000` toe of een waarde uit `FRONTEND_URL`. In productie gebruikt de browser de Nginx-proxy op dezelfde origin; de backendpoort is niet naar de host gepubliceerd.
- De Nginx-container is bereikbaar via hostpoort 8089. TLS en een publieke domeinnaam moeten door de externe reverse proxy/tunnel worden geregeld.
- Het backend-Node-proces draait als gebruiker `nodejs`. De backend-entrypoint start kort als root om de bind-mounted datamap aan `nodejs` toe te wijzen. De Nginx-container gebruikt de standaard Nginx-image.

## CSV en uitvoer

Velden worden bij opslag voor CSV geciteerd en dubbele aanhalingstekens worden verdubbeld. Behandel het CSV-bestand als gebruikersinvoer. Deze quoting is geen volledige bescherming tegen spreadsheetformules; open of deel reacties daarom alleen met passende voorzorg.

Tekst in de frontend wordt door React als tekst gerenderd. Discord-markdowntekens worden voor de webhookmelding verwijderd.

## Omgevingsbestanden en Docker

- De projectroot-`.env` is voor Docker Compose; `backend/.env` kan lokaal door `dotenv` worden gebruikt.
- `.env`, `.env.local`, `node_modules/`, `dist/` en `data/` zijn uitgesloten van de Docker-buildcontext door `.dockerignore`.
- De frontendbuild krijgt alleen `GREETING_TITLE`, `GREETING_MESSAGE` en `GREETING_SIGNATURE` als buildargumenten. Deze drie waarden worden in de browser zichtbaar en mogen geen geheimen bevatten.
- Commit of upload nooit een echte `.env` naar openbare opslag. Vervang op de server niet de productie-`.env` door het voorbeeldbestand.

## Bekende grenzen

- Er is geen login of authenticatie op het reactieformulier; het is bedoeld voor publieke inzendingen.
- Rate limiting gebruikt een in-memory teller per containerinstantie.
- Reacties worden onbeperkt bewaard totdat de beheerder ze volgens het eigen beleid archiveert of verwijdert.
- Op 14 december 2026 resolveerde `kerstkaart.banaantjejowie.com` niet en was er geen Caddy-route voor dat domein. Vertrouw niet op HTTPS via die domeinnaam totdat externe DNS en routing zijn ingericht.

## Bij een incident

1. Bekijk `docker compose ps` en de relevante logs zonder secrets of reactie-inhoud onnodig te kopiëren.
2. Beperk toegang tot de getroffen dienst als dat nodig is.
3. Bewaar relevante logs en maak een veilige back-up van `data/responses.csv`.
4. Roteer een gelekte webhook in Discord en werk daarna alleen de server-`.env` bij.
5. Herbouw/herstart de betrokken service en controleer de healthstatus.
