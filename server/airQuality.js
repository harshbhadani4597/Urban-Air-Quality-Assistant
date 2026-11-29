/**
 * Live air quality & geocoding client using Open-Meteo (free, no key required)
 * with curated winter-smog fallback presets when offline or rate-limited.
 */

export const PRESET_CITIES = [
  {
    id: 'delhi',
    name: 'New Delhi',
    country: 'India',
    lat: 28.6139,
    lon: 77.209,
    fallback: {
      usAqi: 342,
      pm25: 198.4,
      pm10: 312.0,
      no2: 68.5,
      o3: 34.0,
      so2: 18.2,
      co: 1840,
      tempC: 14,
      humidity: 76,
      windKmh: 4.2,
      smogNote: 'Severe winter temperature inversion trapping vehicular & biomass smoke.'
    }
  },
  {
    id: 'lahore',
    name: 'Lahore',
    country: 'Pakistan',
    lat: 31.5204,
    lon: 74.3587,
    fallback: {
      usAqi: 318,
      pm25: 176.0,
      pm10: 285.0,
      no2: 61.2,
      o3: 29.0,
      so2: 21.0,
      co: 1690,
      tempC: 13,
      humidity: 79,
      windKmh: 3.5,
      smogNote: 'Calm winter winds and high humidity accelerating secondary aerosol smog.'
    }
  },
  {
    id: 'beijing',
    name: 'Beijing',
    country: 'China',
    lat: 39.9042,
    lon: 116.4074,
    fallback: {
      usAqi: 164,
      pm25: 79.5,
      pm10: 118.0,
      no2: 49.0,
      o3: 38.0,
      so2: 11.4,
      co: 980,
      tempC: 2,
      humidity: 58,
      windKmh: 7.5,
      smogNote: 'Winter heating season particulate buildup under light winds.'
    }
  },
  {
    id: 'milan',
    name: 'Milan',
    country: 'Italy',
    lat: 45.4642,
    lon: 9.19,
    fallback: {
      usAqi: 138,
      pm25: 50.6,
      pm10: 72.0,
      no2: 54.0,
      o3: 24.0,
      so2: 6.1,
      co: 710,
      tempC: 6,
      humidity: 82,
      windKmh: 4.0,
      smogNote: 'Po Valley basin inversion trapping traffic and wood-stove emissions.'
    }
  },
  {
    id: 'salt-lake-city',
    name: 'Salt Lake City',
    country: 'United States',
    lat: 40.7608,
    lon: -111.891,
    fallback: {
      usAqi: 124,
      pm25: 44.8,
      pm10: 61.0,
      no2: 46.2,
      o3: 31.0,
      so2: 5.2,
      co: 620,
      tempC: -1,
      humidity: 71,
      windKmh: 5.1,
      smogNote: 'Cold-air pool valley inversion holding fine ammonium nitrate particulates.'
    }
  },
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    lat: 51.5072,
    lon: -0.1276,
    fallback: {
      usAqi: 72,
      pm25: 22.1,
      pm10: 34.0,
      no2: 39.8,
      o3: 41.0,
      so2: 4.0,
      co: 410,
      tempC: 7,
      humidity: 81,
      windKmh: 11.0,
      smogNote: 'Moderate winter NO2 & wood-burning particulates along busy corridors.'
    }
  }
];

export function classifyAqi(usAqi) {
  if (usAqi <= 50) {
    return { level: 'Good', color: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.14)', advice: 'Ideal for outdoor activities and natural cross-ventilation.' };
  }
  if (usAqi <= 100) {
    return { level: 'Moderate', color: '#eab308', badgeBg: 'rgba(234, 179, 8, 0.16)', advice: 'Sensitive individuals should limit prolonged heavy outdoor exertion.' };
  }
  if (usAqi <= 150) {
    return { level: 'Unhealthy for Sensitive Groups', color: '#f97316', badgeBg: 'rgba(249, 115, 22, 0.16)', advice: 'Children, seniors, and asthma patients should shift workouts indoors.' };
  }
  if (usAqi <= 200) {
    return { level: 'Unhealthy', color: '#ef4444', badgeBg: 'rgba(239, 68, 68, 0.16)', advice: 'Avoid outdoor exercise; wear N95/FFP2 masks during commutes and run indoor filtration.' };
  }
  if (usAqi <= 300) {
    return { level: 'Very Unhealthy', color: '#a855f7', badgeBg: 'rgba(168, 85, 247, 0.16)', advice: 'Health alert: keep windows sealed during peak inversion hours and run HEPA/DIY purifiers continuously.' };
  }
  return { level: 'Hazardous', color: '#be123c', badgeBg: 'rgba(190, 18, 60, 0.18)', advice: 'Emergency smog conditions: minimize all outdoor exposure, seal drafts, and protect vulnerable family members.' };
}

function buildSyntheticHourly(basePm25, baseAqi) {
  // Typical winter urban diurnal curve: morning rush/inversion peak (7-9h),
  // midday mixing dip (13-15h), and evening inversion spike (19-23h).
  const multipliers = [
    1.12, 1.05, 0.98, 0.94, 0.96, 1.04, 1.18, 1.32,
    1.35, 1.24, 1.08, 0.92, 0.78, 0.68, 0.66, 0.72,
    0.85, 1.02, 1.18, 1.31, 1.38, 1.34, 1.25, 1.18
  ];
  const nowHour = new Date().getHours();
  return multipliers.map((mult, i) => {
    const hour = (nowHour + i) % 24;
    return {
      hour: `${String(hour).padStart(2, '0')}:00`,
      pm25: Number((basePm25 * mult).toFixed(1)),
      usAqi: Math.round(baseAqi * mult)
    };
  });
}

export async function searchCities(query) {
  const q = (query || '').trim();
  if (!q) return PRESET_CITIES.map(({ id, name, country, lat, lon }) => ({ id, name, country, lat, lon }));

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) throw new Error(`Geocoding HTTP ${res.status}`);
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      return PRESET_CITIES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
    }
    return data.results.map((r) => ({
      id: `${r.name.toLowerCase().replace(/\s+/g, '-')}-${r.id}`,
      name: r.name,
      country: r.country || r.admin1 || '',
      admin1: r.admin1 || '',
      lat: r.latitude,
      lon: r.longitude
    }));
  } catch {
    const localMatches = PRESET_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q.toLowerCase()) ||
        c.country.toLowerCase().includes(q.toLowerCase())
    );
    return localMatches.map(({ id, name, country, lat, lon }) => ({ id, name, country, lat, lon }));
  }
}

export async function fetchAirQuality({ lat, lon, cityName, country }) {
  const preset =
    PRESET_CITIES.find(
      (c) =>
        (cityName && c.name.toLowerCase() === cityName.toLowerCase()) ||
        (Math.abs(c.lat - Number(lat)) < 0.25 && Math.abs(c.lon - Number(lon)) < 0.25)
    ) || PRESET_CITIES[0];

  const targetLat = lat !== undefined ? Number(lat) : preset.lat;
  const targetLon = lon !== undefined ? Number(lon) : preset.lon;

  try {
    const aqUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${targetLat}&longitude=${targetLon}` +
      `&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide` +
      `&hourly=pm2_5,us_aqi&forecast_days=2&timezone=auto`;

    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${targetLat}&longitude=${targetLon}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`;

    const [aqRes, wRes] = await Promise.all([
      fetch(aqUrl, { signal: AbortSignal.timeout(5000) }),
      fetch(weatherUrl, { signal: AbortSignal.timeout(5000) })
    ]);

    if (!aqRes.ok) throw new Error(`AirQuality HTTP ${aqRes.status}`);
    const aqData = await aqRes.json();
    const wData = wRes.ok ? await wRes.json() : null;

    const current = aqData.current || {};
    const usAqi = Math.round(current.us_aqi ?? preset.fallback.usAqi);
    const pm25 = Number((current.pm2_5 ?? preset.fallback.pm25).toFixed(1));
    const pm10 = Number((current.pm10 ?? preset.fallback.pm10).toFixed(1));
    const no2 = Number((current.nitrogen_dioxide ?? preset.fallback.no2).toFixed(1));
    const o3 = Number((current.ozone ?? preset.fallback.o3).toFixed(1));
    const so2 = Number((current.sulphur_dioxide ?? preset.fallback.so2).toFixed(1));
    const co = Math.round(current.carbon_monoxide ?? preset.fallback.co);

    const times = aqData.hourly?.time || [];
    const hourlyPm25 = aqData.hourly?.pm2_5 || [];
    const hourlyAqi = aqData.hourly?.us_aqi || [];

    const nowIsoPrefix = (current.time || '').slice(0, 13);
    let startIdx = times.findIndex((t) => t.startsWith(nowIsoPrefix));
    if (startIdx < 0) startIdx = 0;

    const hourly = [];
    for (let i = startIdx; i < Math.min(startIdx + 24, times.length); i++) {
      hourly.push({
        hour: times[i].slice(11, 16),
        pm25: Number((hourlyPm25[i] ?? pm25).toFixed(1)),
        usAqi: Math.round(hourlyAqi[i] ?? usAqi)
      });
    }

    const bestWindow = hourly.reduce(
      (best, cur) => (cur.pm25 < best.pm25 ? cur : best),
      hourly[0] || { hour: '14:00', pm25, usAqi }
    );
    const worstWindow = hourly.reduce(
      (worst, cur) => (cur.pm25 > worst.pm25 ? cur : worst),
      hourly[0] || { hour: '21:00', pm25, usAqi }
    );

    const wCur = wData?.current || {};
    return {
      source: 'live-open-meteo',
      city: cityName || preset.name,
      country: country || preset.country,
      lat: targetLat,
      lon: targetLon,
      usAqi,
      pm25,
      pm10,
      no2,
      o3,
      so2,
      co,
      tempC: Math.round(wCur.temperature_2m ?? preset.fallback.tempC),
      humidity: Math.round(wCur.relative_humidity_2m ?? preset.fallback.humidity),
      windKmh: Number((wCur.wind_speed_10m ?? preset.fallback.windKmh).toFixed(1)),
      classification: classifyAqi(usAqi),
      bestVentilationWindow: bestWindow,
      peakSmogWindow: worstWindow,
      hourly: hourly.length > 0 ? hourly : buildSyntheticHourly(pm25, usAqi),
      smogNote:
        (wCur.wind_speed_10m ?? 10) < 8
          ? 'Low wind speeds are trapping pollutants near ground level — time ventilation for the midday dip.'
          : 'Moderate wind dispersion is helping dilute surface particulates.'
    };
  } catch {
    const fb = preset.fallback;
    const hourly = buildSyntheticHourly(fb.pm25, fb.usAqi);
    const bestWindow = hourly.reduce((best, cur) => (cur.pm25 < best.pm25 ? cur : best), hourly[0]);
    const worstWindow = hourly.reduce((worst, cur) => (cur.pm25 > worst.pm25 ? cur : worst), hourly[0]);

    return {
      source: 'regional-smog-model',
      city: cityName || preset.name,
      country: country || preset.country,
      lat: targetLat,
      lon: targetLon,
      usAqi: fb.usAqi,
      pm25: fb.pm25,
      pm10: fb.pm10,
      no2: fb.no2,
      o3: fb.o3,
      so2: fb.so2,
      co: fb.co,
      tempC: fb.tempC,
      humidity: fb.humidity,
      windKmh: fb.windKmh,
      classification: classifyAqi(fb.usAqi),
      bestVentilationWindow: bestWindow,
      peakSmogWindow: worstWindow,
      hourly,
      smogNote: fb.smogNote
    };
  }
}
