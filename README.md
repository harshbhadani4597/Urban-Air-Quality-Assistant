<div align="center">

# 🌬️ ClearAir — Urban Air Quality & Winter Smog Assistant

**A GenAI-powered companion that helps families and communities navigate severe winter smog with tailored low-emission routines, indoor air quality hacks, and quantified sustainability impact.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-46E3B7?style=for-the-badge&logo=render&logoColor=0B1120)](https://urban-air-quality-assistant-mr0p.onrender.com)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=0B1120)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Gemini AI](https://img.shields.io/badge/GenAI-Gemini%202.5%20Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)

### 🌐 Live Deployment: [https://urban-air-quality-assistant-mr0p.onrender.com](https://urban-air-quality-assistant-mr0p.onrender.com)

</div>

---

## ✨ Why ClearAir?

Winter temperature inversions trap fine particulate matter (`PM2.5`), `NO₂`, and smoke near ground level—often turning morning school runs and evening home routines into peak exposure windows. **ClearAir** turns raw AQI numbers into clear, location-specific daily actions and shows the **direct health and emissions impact** of every choice.

---

## 🚀 Core Features

| Module | What It Does | Direct Impact |
| :--- | :--- | :--- |
| **🌍 Live Smog & Inversion Radar** | Fetches real-time `US AQI`, `PM2.5`, `PM10`, `NO₂`, weather, and 24h forecasts via Open-Meteo (with regional smog presets if offline). | Pinpoints the exact **midday ventilation window** and **peak inversion hours**. |
| **👨‍👩‍👧 Household & Lifestyle Profile** | Adapts guidance for children, seniors, asthma sensitivity, pets, commute mode, and cooking/heating fuel. | Personalizes risk thresholds, mask guidance, and indoor protection. |
| **🗓️ Low-Emission Daily Routine** | Builds a Morning, Midday, Evening, and Night schedule synced to the city's hourly `PM2.5` curve. | Shifts outdoor activity & airing to the cleanest hours of the day. |
| **🏠 Budget-Tiered IAQ Hacks** | Actionable indoor fixes from **Zero Cost** (wet-mopping, exhaust timing) to **DIY High-Impact** (Corsi-Rosenthal MERV-13 box fan). | Cuts indoor `PM2.5` infiltration and spikes by **12%–45%**. |
| **🌱 Sustainable Swaps & Impact Simulator** | Interactive toggle cards with a **Community Multiplier** slider (1–100 households). | Quantifies personal `PM2.5` saved (`µg/m³`), weekly `CO₂e` & `NOₓ` avoided, and neighborhood scale impact. |
| **🤖 Ask ClearAir GenAI** | Context-aware assistant powered by **Google Gemini** (`gemini-2.5-flash`) with an automatic **Smart Local Engine** fallback. | Answers family safety, DIY purifier, and community outreach questions using live local data. |

---

## 🛠️ Tech Stack & Architecture

```text
Urban-Air-Quality-Assistant/
├── server/
│   ├── index.js          # Express REST API (/api/cities, /api/air-quality, /api/plan, /api/assistant)
│   ├── airQuality.js     # Open-Meteo Geocoding & Air Quality client + regional winter-smog fallback
│   ├── impactEngine.js   # Tailored routine builder, IAQ hacks & personal/community impact calculator
│   └── aiEngine.js       # Google Gemini live integration + context-aware local advisory fallback
├── src/
│   ├── App.tsx           # Main application state & layout
│   ├── styles.css        # Atmospheric dark-slate UI theme
│   └── components/       # CitySearchBar, AirQualityHero, HouseholdProfileCard, RoutineTimeline,
│                         # IndoorHacksGrid, ImpactSimulator, AiAssistantPanel
├── tests/
│   └── impactEngine.test.js  # Node.js unit test suite
├── .env.example          # Optional Gemini API key configuration
└── vite.config.ts        # Vite dev proxy -> Express backend
```

---

## ⚡ Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/harshbhadani4597/Urban-Air-Quality-Assistant.git
cd Urban-Air-Quality-Assistant
npm install
```

### 2. Optional: Enable Live Gemini GenAI
ClearAir works **out of the box** using its built-in Smart Local Engine. To enable live Google Gemini responses, copy `.env.example` to `.env` and add your key (or paste it directly in the UI's **API Key** button):

```bash
cp .env.example .env
```
```env
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
```

### 3. Run Locally
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:3001`

---

## 🧪 Testing & Build

```bash
# Run unit tests
npm test

# Type-check TypeScript
npx tsc --noEmit

# Build production bundle
npm run build
```

---

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/health` | `GET` | Server health & Gemini configuration status |
| `/api/cities?q=...` | `GET` | Search global cities + curated winter-smog presets |
| `/api/air-quality?lat=...&lon=...` | `GET` | Live AQI, pollutants, weather & 24h `PM2.5` forecast |
| `/api/plan` | `POST` | Generates tailored routine, IAQ hacks & impact metrics |
| `/api/assistant` | `POST` | Context-aware GenAI advisory response |

---

<div align="center">

Built to help families breathe easier and communities act together during winter smog. 🌿

</div>
