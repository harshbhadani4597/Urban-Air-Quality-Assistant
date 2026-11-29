# ClearAir — Urban Air Quality & Winter Smog Assistant

A GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. ClearAir provides live air quality & 24-hour inversion forecasts, low-emission daily routines, budget-tiered indoor air quality hacks, and a sustainable swaps & community impact simulator.

## Features
- **Live Air Quality & Smog Forecast**: Powered by Open-Meteo Air Quality & Geocoding APIs (no API key required) with regional winter-smog fallback presets. Highlights the best midday ventilation window and peak inversion smog hours.
- **Household & Lifestyle Profile**: Tailors advice to children, seniors, asthma/respiratory sensitivity, pets, commute mode, and cooking/heating fuel.
- **Low-Emission Daily Routine**: Morning, midday, evening, and night action plans aligned with the local hourly PM2.5 curve.
- **Indoor Air Quality (IAQ) Hacks**: Zero-cost, low-cost, and DIY high-impact solutions (including Corsi-Rosenthal MERV-13 box fan builds) with estimated PM2.5 reduction and scientific explanations.
- **Sustainable Swaps & Direct Impact Simulator**: Quantifies personal PM2.5 exposure reduction, weekly CO₂e & NOₓ avoided, and a community multiplier (1–100 households).
- **GenAI Advisory Chat**: Uses Google Gemini (`gemini-2.5-flash`) when `GEMINI_API_KEY` is configured, with an automatic context-aware Smart Local Engine fallback.

## Getting Started

```bash
npm install
cp .env.example .env   # Optional: add GEMINI_API_KEY for live Gemini AI
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001`

## Scripts
- `npm run dev` — Run Express API server and Vite dev server concurrently
- `npm test` — Run unit tests (`tests/impactEngine.test.js`)
- `npm run build` — Build production frontend bundle
