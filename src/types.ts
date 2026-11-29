export interface CityOption {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  lat: number;
  lon: number;
}

export interface HourlyPoint {
  hour: string;
  pm25: number;
  usAqi: number;
}

export interface AirQualityData {
  source: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  usAqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  so2: number;
  co: number;
  tempC: number;
  humidity: number;
  windKmh: number;
  classification: {
    level: string;
    color: string;
    badgeBg: string;
    advice: string;
  };
  bestVentilationWindow: HourlyPoint;
  peakSmogWindow: HourlyPoint;
  hourly: HourlyPoint[];
  smogNote: string;
}

export interface HouseholdProfile {
  hasKids: boolean;
  hasSeniors: boolean;
  hasAsthma: boolean;
  hasPets: boolean;
  hasPurifier: boolean;
  commute: 'car' | 'transit' | 'walk' | 'bike';
  heating: 'gas' | 'electric' | 'wood';
}

export interface RoutineBlock {
  period: string;
  badge: string;
  tone: 'danger' | 'warning' | 'good' | 'neutral';
  actions: string[];
}

export interface IndoorHack {
  id: string;
  tier: string;
  title: string;
  pmDropPct: number;
  cost: string;
  howTo: string;
  whyItWorks: string;
}

export interface SustainableSwap {
  id: string;
  category: string;
  title: string;
  description: string;
  weeklyCo2SavedKg: number;
  weeklyNoxSavedG: number;
  exposureDropPct: number;
  directImpactExplanation: string;
}

export interface ImpactSummary {
  activeCount: number;
  basePm25: number;
  effectivePm25: number;
  pm25Saved: number;
  totalExposureReductionPct: number;
  weeklyCo2SavedKg: number;
  weeklyNoxSavedG: number;
  households: number;
  communityCo2SavedKg: number;
  communityNoxSavedKg: number;
  equivalentTreesMonthly: number;
  activeSwaps: SustainableSwap[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: string;
}
