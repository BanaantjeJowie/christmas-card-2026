# Projectstructuur

Dit document beschrijft de bestanden en opdrachten in de huidige projectversie.

## Bestanden

```text
Christmas card 2026/
├── .dockerignore
├── docker-compose.yml
├── Dockerfile                  # gecombineerde frontend- en backend-image
├── Dockerfile.frontend         # Vite-build en Nginx
├── Dockerfile.backend          # Express API
├── docker-entrypoint.sh        # rechten voor /app/data, daarna su-exec
├── nginx.conf                  # frontend, /health en /api-proxy
├── generate-qr.js
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   └── src/index.ts
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── public/favicon.svg
│   └── src/
│       ├── App.tsx
│       ├── global.d.ts
│       ├── index.css
│       ├── main.tsx
│       └── theme.css
├── assets/portraits/
│   ├── merry-christmas.png
│   └── merry-christmas.webp
├── data/                       # bind mount voor reacties
├── output/qr-code.svg
├── output/qr-code.png
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── MAINTENANCE.md
│   └── SECURITY.md
├── README.md
├── PROJECT_STRUCTURE.md
└── DEPLOYMENT_REPORT.md
```

Lokale `.env`, `.env.local`, `node_modules/` en buildmappen worden niet in de Docker-buildcontext opgenomen. `data/` bevat inzendingen en moet bij een deploy behouden blijven.

## Frontend

- `App.tsx`: openingsscherm, cadeau met openingsanimatie (schudden, deksel/strik weg, lichtburst en confetti), persoonlijke groet, scroll-indicator, formulier, sneeuwval en footer met GitHub- en LinkedIn-links.
- `index.css` en `theme.css`: levendig kerstpalet (rood, dennengroen, goud, sneeuwwit), achtergrond met kleurgloed en lichtjes, responsieve layout, animaties en bewegingsvoorkeuren.
- `public/favicon.svg`: kerstmuts-favicon.
- `vite.config.ts`: poort 3000, lokale `/api`-proxy, beperkte injectie van `GREETING_*` in de frontendbuild en `safari14`/`ios14` als JS- en CSS-target voor iOS-compatibiliteit.
- `assets/portraits/merry-christmas.webp` en `merry-christmas.png`: portret op volledige resolutie (WebP met PNG-fallback); Vite neemt beide op in de gehashte build-assets.

## Backend

- `src/index.ts`: Express API, validatie, rate limiting, CSV-opslag, optionele Discord-webhook en `/health`.
- `tsconfig.build.json`: productiecompilatie naar `backend/dist/`.
- `.env.example`: voorbeeldinstellingen; bevat geen echte secrets.

## Docker

`docker-compose.yml` start twee services:

| Service | Container | Bereikbaarheid |
|---|---|---|
| `frontend` | Nginx met gebouwde React-app | Hostpoort 8089 naar containerpoort 80 |
| `backend` | Express API | Alleen intern op poort 5000 |

Nginx stuurt `/api/` door naar `backend:5000`. Reacties worden op de host opgeslagen onder `data/` en in de container zichtbaar als `/app/data`. De entrypoint zet de maprechten goed en start daarna Node als gebruiker `nodejs`.

De root-`Dockerfile` biedt daarnaast een gecombineerde image die de frontend via Express serveert op poort 5000. Compose met aparte frontend- en backendcontainers is de actieve serveropstelling.

## Scripts

```bash
# frontend
cd frontend
npm ci
npm run dev
npm run build
npm run preview

# backend
cd backend
npm ci
npm run dev
npm run build
npm start

# serverdeploy vanuit de projectmap op de host
docker compose up -d --build
docker compose ps
```

## Serverstatus

De actieve Compose-map is `~/christmas-card-2026`; de website is op het LAN bereikbaar via `http://<server>:8089`. Op 14 december 2026 was het publieke domein `kerstkaart.banaantjejowie.com` niet resolveerbaar en ontbrak een Caddy-route. Zie [Deployment](docs/DEPLOYMENT.md) voor de resterende externe DNS- en proxyconfiguratie.
