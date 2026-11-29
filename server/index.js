import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRESET_CITIES, searchCities, fetchAirQuality } from './airQuality.js';
import {
  SUSTAINABLE_SWAPS,
  INDOOR_HACKS,
  buildTailoredRoutine,
  calculateImpact
} from './impactEngine.js';
import { generateAdvisory } from './aiEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

app.get('/api/cities', async (req, res) => {
  const q = req.query.q || '';
  const results = await searchCities(String(q));
  res.json({ cities: results, presets: PRESET_CITIES.map(({ id, name, country, lat, lon }) => ({ id, name, country, lat, lon })) });
});

app.get('/api/air-quality', async (req, res) => {
  const { lat, lon, city, country } = req.query;
  const data = await fetchAirQuality({
    lat,
    lon,
    cityName: city ? String(city) : undefined,
    country: country ? String(country) : undefined
  });
  res.json(data);
});

app.post('/api/plan', (req, res) => {
  const { airQuality, profile, selectedSwapIds = [], householdCount = 1 } = req.body || {};
  const routine = buildTailoredRoutine(airQuality, profile);
  const impact = calculateImpact(airQuality, selectedSwapIds, householdCount);

  res.json({
    routine,
    hacks: INDOOR_HACKS,
    swaps: SUSTAINABLE_SWAPS,
    impact
  });
});

app.post('/api/assistant', async (req, res) => {
  const { question, airQuality, profile, selectedSwapIds = [], householdCount = 1, apiKey } = req.body || {};
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: 'Please enter a question for ClearAir.' });
  }
  const impact = calculateImpact(airQuality, selectedSwapIds, householdCount);
  const result = await generateAdvisory({
    question: String(question).trim(),
    airQuality,
    profile,
    impact,
    apiKeyOverride: apiKey
  });
  res.json(result);
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`ClearAir API server listening on http://localhost:${PORT}`);
});
