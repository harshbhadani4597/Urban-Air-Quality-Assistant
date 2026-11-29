/**
 * Deterministic impact & recommendation engine for ClearAir.
 * Computes tailored daily routines, indoor air quality hacks, and
 * quantified personal + community impact metrics.
 */

export const SUSTAINABLE_SWAPS = [
  {
    id: 'transit-carpool',
    category: 'Mobility',
    title: 'Switch 3 Solo Car Trips/Week to Metro or Carpool',
    description: 'Replaces ~45 km of stop-and-go winter cold-start driving (which emits 3x more PM & NOx).',
    weeklyCo2SavedKg: 9.4,
    weeklyNoxSavedG: 28,
    exposureDropPct: 8,
    directImpactExplanation:
      'Cold-start winter engines run rich until catalytic converters warm up, spiking tailpipe NO2 and ultrafine particulates at breathing height. Shifting 3 trips cuts 9.4 kg CO2e/week and reduces your commute inhalation dose by ~8%.'
  },
  {
    id: 'induction-kettle',
    category: 'Home Energy',
    title: 'Use Electric Induction / Kettle Instead of Gas Burner',
    description: 'Eliminates indoor NO2, CO, and formaldehyde spikes during winter when windows stay closed.',
    weeklyCo2SavedKg: 4.2,
    weeklyNoxSavedG: 19,
    exposureDropPct: 16,
    directImpactExplanation:
      'Cooking on unvented gas in a sealed winter kitchen can push indoor NO2 above 100 ppb—higher than busy roadways. Electric induction + lid-on boiling cuts indoor combustion spikes by 16% and saves 4.2 kg CO2e/week.'
  },
  {
    id: 'corsi-rosenthal',
    category: 'Indoor Air',
    title: 'Run DIY Corsi-Rosenthal Box or HEPA in Main Room',
    description: 'Four MERV-13 filters taped to a 20" box fan deliver 350–500 CFM clean air for ~$35.',
    weeklyCo2SavedKg: 0.0,
    weeklyNoxSavedG: 0,
    exposureDropPct: 38,
    directImpactExplanation:
      'MERV-13 / H13 filtration captures 85–95% of PM2.5 on each pass. Running it continuously in the family living/sleeping zone cuts indoor fine particulate exposure by ~38% even during severe smog.'
  },
  {
    id: 'midday-ventilation',
    category: 'Routine Timing',
    title: 'Ventilate Only During Midday Mixing Window',
    description: 'Open cross-windows for 20 mins at peak afternoon warmth; seal drafts before sunset.',
    weeklyCo2SavedKg: 1.5,
    weeklyNoxSavedG: 0,
    exposureDropPct: 14,
    directImpactExplanation:
      'Winter temperature inversions trap smog near ground level overnight and at dawn. Waiting until the midday thermal mixing window reduces outdoor PM2.5 infiltration by ~14% while still flushing indoor CO2.'
  },
  {
    id: 'no-biomass-burning',
    category: 'Community',
    title: 'Compost Garden Waste & Skip Wood/Coal Fires',
    description: 'Replaces backyard leaf burning or decorative wood fires with municipal/home composting.',
    weeklyCo2SavedKg: 14.8,
    weeklyNoxSavedG: 42,
    exposureDropPct: 12,
    directImpactExplanation:
      'A single evening wood or leaf fire releases as much PM2.5 as hundreds of modern cars. Eliminating residential burning prevents 14.8 kg CO2e/week and stops localized neighborhood smoke plumes.'
  },
  {
    id: 'wet-cleaning-sealing',
    category: 'Indoor Air',
    title: 'Wet-Mop Floors & Seal Door Sweeps (No Dry Sweeping)',
    description: 'Traps settled dust and blocks hallway/street smog infiltration under doors.',
    weeklyCo2SavedKg: 0.4,
    weeklyNoxSavedG: 0,
    exposureDropPct: 11,
    directImpactExplanation:
      'Dry brooms and unsealed vacuum exhausts re-suspend settled PM10 and heavy metals back into toddler breathing zones. Wet mopping + door draft stoppers cut indoor resuspended dust by ~11%.'
  }
];

export const INDOOR_HACKS = [
  {
    id: 'wet-mop',
    tier: 'Zero Cost',
    title: 'Wet-Mop & Microfiber Wipe Instead of Dry Sweeping',
    pmDropPct: 12,
    cost: '$0',
    howTo: 'Use a damp microfiber mop daily near entryways and leave outdoor shoes at the door.',
    whyItWorks: 'Prevents settled outdoor soot and tire dust from re-aerosolizing at child height.'
  },
  {
    id: 'exhaust-timing',
    tier: 'Zero Cost',
    title: 'Run Kitchen & Bath Exhaust Fans Only While Active',
    pmDropPct: 15,
    cost: '$0',
    howTo: 'Turn on range hood 2 mins before cooking and turn off 10 mins after; crack a single window slightly if hood is high-CFM.',
    whyItWorks: 'Captures cooking PM2.5 & NO2 at the source without depressurizing the whole home and pulling smog through cracks.'
  },
  {
    id: 'draft-seal',
    tier: 'Low Cost',
    title: 'Seal Window Gaps & Door Bottoms with Weatherstripping',
    pmDropPct: 22,
    cost: '$8–$15',
    howTo: 'Apply foam weatherstripping tape to leaky window frames and place rolled damp towels or silicone sweeps under exterior doors.',
    whyItWorks: 'Cuts outdoor-to-indoor PM2.5 infiltration ratio (I/O ratio) from ~0.7 down to ~0.35 during peak inversion nights.'
  },
  {
    id: 'cr-box',
    tier: 'DIY High-Impact',
    title: 'Build a 4-Filter Corsi-Rosenthal Air Purifier',
    pmDropPct: 45,
    cost: '$35–$50',
    howTo: 'Tape four 20x20x1" MERV-13 furnace filters into a cube with a cardboard base and a 20" box fan blowing upward on low/medium.',
    whyItWorks: 'Delivers CADR comparable to $400 commercial HEPA units, dropping bedroom PM2.5 by 40–55% within 45 minutes.'
  }
];

export function buildTailoredRoutine(airQuality, profile = {}) {
  const bestHour = airQuality?.bestVentilationWindow?.hour || '14:00';
  const peakHour = airQuality?.peakSmogWindow?.hour || '21:00';
  const usAqi = airQuality?.usAqi ?? 150;
  const hasKids = Boolean(profile.hasKids);
  const hasSeniors = Boolean(profile.hasSeniors);
  const hasAsthma = Boolean(profile.hasAsthma);
  const commute = profile.commute || 'car';
  const heating = profile.heating || 'gas';

  const highRisk = usAqi > 150 || hasKids || hasSeniors || hasAsthma;

  const routine = [
    {
      period: 'Morning (06:30 – 10:00)',
      badge: usAqi > 150 ? 'Peak Inversion Alert' : 'Moderate Caution',
      tone: usAqi > 150 ? 'danger' : 'warning',
      actions: [
        highRisk
          ? 'Keep windows closed and shift morning walks/runs indoors until after midday.'
          : 'Check live AQI before heading out; keep outdoor cardio light.',
        commute === 'car'
          ? 'Combine errands or take metro/carpool; set car AC to Recirculate mode for the first 15 minutes.'
          : commute === 'walk' || commute === 'bike'
            ? 'Wear a well-fitted N95/FFP2 mask and choose side streets 100m away from arterial traffic.'
            : 'Wait at covered transit stops away from idling bus/diesel exhaust.'
      ]
    },
    {
      period: `Midday Window (Around ${bestHour})`,
      badge: 'Best Air Window',
      tone: 'good',
      actions: [
        `Open opposite windows for 15–20 minutes around ${bestHour} (forecast dip to ~${airQuality?.bestVentilationWindow?.pm25 ?? 45} µg/m³ PM2.5) to flush indoor CO2.`,
        hasKids
          ? 'Schedule short outdoor play or school recess during this warmer, better-mixed window.'
          : 'Run errands or take a brisk walk now while the thermal inversion lifts.'
      ]
    },
    {
      period: 'Evening (17:30 – 21:00)',
      badge: 'Cooking & Commute Peak',
      tone: 'warning',
      actions: [
        heating === 'gas' || heating === 'wood'
          ? 'Use electric kettle/induction where possible and run the kitchen exhaust hood on high while cooking.'
          : 'Keep kitchen lids on and run air purifier on medium in the main living area.',
        'Wipe down entryway floors with a damp mop and change out of outer commute layers.'
      ]
    },
    {
      period: `Night (21:00 – 06:00, Peak ~${peakHour})`,
      badge: 'Sleep Protection',
      tone: usAqi > 180 ? 'danger' : 'neutral',
      actions: [
        'Seal bedroom windows and place a draft stopper at the door.',
        'Run HEPA or DIY Corsi-Rosenthal box on low-medium (quiet mode) overnight to protect lung recovery.',
        hasAsthma || hasSeniors
          ? 'Keep rescue inhalers accessible and use a cool-mist humidifier if indoor humidity drops below 35%.'
          : 'Avoid burning candles, incense, or mosquito coils indoors.'
      ]
    }
  ];

  return routine;
}

export function calculateImpact(airQuality, selectedSwapIds = [], householdCount = 1) {
  const basePm25 = airQuality?.pm25 ?? 80;
  const activeSwaps = SUSTAINABLE_SWAPS.filter((s) => selectedSwapIds.includes(s.id));

  // Compound diminishing returns for exposure reduction (capped at 78%)
  let remainingFactor = 1.0;
  let weeklyCo2SavedKg = 0;
  let weeklyNoxSavedG = 0;

  for (const swap of activeSwaps) {
    remainingFactor *= 1 - swap.exposureDropPct / 100;
    weeklyCo2SavedKg += swap.weeklyCo2SavedKg;
    weeklyNoxSavedG += swap.weeklyNoxSavedG;
  }

  const totalExposureReductionPct = Math.min(78, Math.round((1 - remainingFactor) * 100));
  const effectivePm25 = Number((basePm25 * (1 - totalExposureReductionPct / 100)).toFixed(1));
  const pm25Saved = Number((basePm25 - effectivePm25).toFixed(1));

  // Community multiplier
  const households = Math.max(1, Number(householdCount) || 1);
  const communityCo2SavedKg = Number((weeklyCo2SavedKg * households).toFixed(1));
  const communityNoxSavedKg = Number(((weeklyNoxSavedG * households) / 1000).toFixed(2));
  const equivalentTreesMonthly = Math.max(0, Math.round((communityCo2SavedKg * 4.3) / 1.8));

  return {
    activeCount: activeSwaps.length,
    basePm25,
    effectivePm25,
    pm25Saved,
    totalExposureReductionPct,
    weeklyCo2SavedKg: Number(weeklyCo2SavedKg.toFixed(1)),
    weeklyNoxSavedG,
    households,
    communityCo2SavedKg,
    communityNoxSavedKg,
    equivalentTreesMonthly,
    activeSwaps
  };
}
