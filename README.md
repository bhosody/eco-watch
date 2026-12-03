<a href="https://eco-watch-iota.vercel.app">
  <img src="https://img.shields.io/badge/Live-eco--watch-brightgreen?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo" />
</a>
<a href="https://github.com/bhosody/eco-watch/actions/workflows/ci.yml">
  <img src="https://img.shields.io/github/actions/workflow/status/bhosody/eco-watch/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI" alt="CI status" />
</a>

# 🌿 Eco-Watch

**Real-time air quality dashboard** — geolocates the user, fetches live pollution data, and delivers contextual health advice, all without exposing API keys to the client.

---

<img width="1919" height="880" alt="image" src="https://github.com/user-attachments/assets/aba6d2c9-79e0-4613-9db1-5a068a9a2456" />


---

## Features

- **Automatic geolocation** — one-click, no manual input required
- **Live AQI index** (1–5 scale, OpenWeatherMap) with a color-coded ring gauge
- **Key pollutant metrics** — PM2.5, NO₂, CO with individual level indicators and progress bars
- **Contextual health advice** broken down into three categories:
  - 🏃 Sport — outdoor activity recommendations
  - 🪟 Indoors — ventilation & window guidance
  - 👶 Sensitive groups — specific warnings for vulnerable people
- **Reverse geocoding** — displays the user's city/region from coordinates
- **Serverless API proxy** — the OpenWeatherMap key never reaches the browser

---

## Stack

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Vercel](https://img.shields.io/badge/Vercel-Serverless-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)

| Layer | Technology |
|---|---|
| UI framework | React 18 |
| Build tool | Vite 6 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 2 |
| Data source | OpenWeatherMap Air Pollution & Geocoding APIs |
| Deployment | Vercel Serverless Functions |

---

## Getting started

```bash
# 1. Clone the repo
git clone https://github.com/bhosody/eco-watch.git
cd eco-watch

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# → Add your OpenWeatherMap key to .env.local

# 4. Start the dev server
npm run dev

# Run the checks
npm run lint
npm test
```

Open [http://localhost:5173](http://localhost:5173) and allow location access when prompted.

---

## Architecture

```
Browser
  │
  ├─ navigator.geolocation.getCurrentPosition()
  │       │
  │       └─▶  GET /api/air-quality?lat=…&lon=…
  │                     │
  │               Vercel Serverless Function
  │                     │
  │          ┌──────────┴──────────┐
  │          ▼                     ▼
  │   air_pollution API     geo/1.0/reverse API
  │   (AQI + pollutants)    (city, region, country)
  │          └──────────┬──────────┘
  │                     │  merged JSON response
  │                     ▼
  │             transformAirData()
  │          (normalize + format values)
  │                     │
  └─◀──────────── React UI renders
```

The API key is stored exclusively in a Vercel environment variable — the client only ever calls `/api/air-quality`, never OpenWeatherMap directly.

---

## Technical choices

**A serverless proxy instead of calling OpenWeatherMap from the browser.**
Any key shipped in a front-end bundle is public. The function in `api/air-quality.js` keeps the key on the server and also gives one place to validate input, handle errors and set caching. Responses are cached at the edge for 10 minutes (`s-maxage=600, stale-while-revalidate=300`): air quality data does not change faster than that, and it keeps the free API quota safe.

**Two API calls in parallel, one of them optional.**
Air pollution and reverse geocoding are fetched with `Promise.all`. If geocoding fails, the dashboard still works and simply shows no city name; only a pollution API failure is treated as an error.

**Validate input at the boundary.**
`lat` and `lon` come from the query string, so they are untrusted. `api/_validateCoords.js` checks that they are numbers within valid ranges and returns a clear `400` otherwise, instead of forwarding bad values to OpenWeatherMap. The `_` prefix tells Vercel not to expose the file as an endpoint.

**Normalize the API response once.**
`transformAirData()` turns the raw OpenWeatherMap payload into a small, flat object (`aqi`, `pm2_5`, `no2`, `co`, `location`). Components never see the API's shape, so a change on the provider side is fixed in one function. Being a pure function, it is also the easiest part to unit test.

**Logic in a hook, content in config.**
`useAirQuality()` owns geolocation, fetching and the `loading` / `error` / `data` states, so `App.jsx` only renders. AQI levels, colors, thresholds and advice texts live in `aqiConfig.js` and `metricsConfig.js`: changing a threshold or a sentence does not touch any component.

**A local API without extra tooling.**
A small Vite middleware in `vite.config.js` mirrors the serverless function, so `npm run dev` works without installing the Vercel CLI. It reuses the same validation module.

**Quality checks on every push.**
ESLint (separate rules for browser and Node code), Vitest unit tests and a production build run in GitHub Actions on each push and pull request.

### Known limitations and next steps

- The proxy logic (fetch + merge) is still duplicated between `api/air-quality.js` and the Vite middleware. Next step: extract it into a shared module.
- Tests cover the pure functions only; the serverless handler and the hook are not tested yet.
- An error is final: there is no "retry" button yet.
- The project is in JavaScript. A migration to TypeScript, and then to a Next.js route handler, is planned.

---

## Project structure

```
eco-watch/
├── .github/workflows/
│   └── ci.yml                # Lint + tests + build on every push
├── api/
│   ├── air-quality.js        # Serverless function (proxy + geocoding)
│   └── _validateCoords.js    # lat/lon validation (shared, not an endpoint)
├── src/
│   ├── components/
│   │   ├── AqiCard.jsx        # AQI ring gauge
│   │   ├── MetricCard.jsx     # Per-pollutant card with progress bar
│   │   └── AdviceBox.jsx      # Contextual advice (sport / home / sensitive)
│   ├── hooks/
│   │   └── useAirQuality.js   # Geolocation + fetch logic
│   └── lib/
│       ├── aqiConfig.js       # AQI levels, colors, advice copy
│       ├── metricsConfig.js   # Pollutant thresholds
│       ├── transformAirData.js # API response normalizer
│       └── *.test.js          # Vitest unit tests (also in api/)
└── vite.config.js             # Dev middleware mirrors the serverless function
```
