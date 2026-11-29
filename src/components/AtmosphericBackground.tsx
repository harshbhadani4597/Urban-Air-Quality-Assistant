import { useEffect, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';

interface AtmosphereScene {
  id: string;
  label: string;
  aqiHint: string;
  bgGradient: string;
  orb1: string;
  orb2: string;
  orb3: string;
  hazeOpacity: number;
}

const SCENES: AtmosphereScene[] = [
  {
    id: 'crisp-morning',
    label: 'Crisp Clean Air',
    aqiHint: 'AQI 0–50 · Fresh Dispersion',
    bgGradient: 'linear-gradient(135deg, #061826 0%, #0b2538 50%, #071921 100%)',
    orb1: 'rgba(16, 185, 129, 0.24)',
    orb2: 'rgba(56, 189, 248, 0.22)',
    orb3: 'rgba(20, 184, 166, 0.16)',
    hazeOpacity: 0.18
  },
  {
    id: 'midday-lift',
    label: 'Midday Thermal Lift',
    aqiHint: 'AQI 51–100 · Best Ventilation',
    bgGradient: 'linear-gradient(135deg, #0b162c 0%, #13294b 52%, #0d1b2a 100%)',
    orb1: 'rgba(56, 189, 248, 0.26)',
    orb2: 'rgba(250, 204, 21, 0.14)',
    orb3: 'rgba(14, 165, 233, 0.18)',
    hazeOpacity: 0.24
  },
  {
    id: 'amber-haze',
    label: 'Amber Urban Haze',
    aqiHint: 'AQI 101–150 · Evening Commute',
    bgGradient: 'linear-gradient(135deg, #171324 0%, #261b2e 52%, #111526 100%)',
    orb1: 'rgba(245, 158, 11, 0.22)',
    orb2: 'rgba(249, 115, 22, 0.18)',
    orb3: 'rgba(56, 189, 248, 0.12)',
    hazeOpacity: 0.36
  },
  {
    id: 'winter-inversion',
    label: 'Winter Smog Inversion',
    aqiHint: 'AQI 200+ · Trapped Particulates',
    bgGradient: 'linear-gradient(135deg, #1a0f1f 0%, #2a1428 50%, #12101f 100%)',
    orb1: 'rgba(239, 68, 68, 0.22)',
    orb2: 'rgba(168, 85, 247, 0.22)',
    orb3: 'rgba(245, 158, 11, 0.15)',
    hazeOpacity: 0.48
  },
  {
    id: 'night-recovery',
    label: 'Night Air Recovery',
    aqiHint: 'Indoor Filtration Mode',
    bgGradient: 'linear-gradient(135deg, #070d1b 0%, #0f1b33 55%, #091224 100%)',
    orb1: 'rgba(99, 102, 241, 0.20)',
    orb2: 'rgba(16, 185, 129, 0.16)',
    orb3: 'rgba(56, 189, 248, 0.16)',
    hazeOpacity: 0.26
  }
];

interface Props {
  liveAqi?: number;
}

function sceneIndexForAqi(aqi?: number): number {
  if (aqi === undefined) return 0;
  if (aqi <= 50) return 0;
  if (aqi <= 100) return 1;
  if (aqi <= 175) return 2;
  return 3;
}

export function AtmosphericBackground({ liveAqi }: Props) {
  const [autoCycle, setAutoCycle] = useState(true);
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    if (!autoCycle) {
      setSceneIdx(sceneIndexForAqi(liveAqi));
      return;
    }
    const interval = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 15000);
    return () => clearInterval(interval);
  }, [autoCycle, liveAqi]);

  const activeScene = SCENES[sceneIdx] || SCENES[0];

  return (
    <>
      <div
        className="atmo-backdrop"
        style={{ background: activeScene.bgGradient }}
        aria-hidden="true"
      >
        <div
          className="atmo-orb atmo-orb-1"
          style={{ background: `radial-gradient(circle, ${activeScene.orb1} 0%, transparent 70%)` }}
        />
        <div
          className="atmo-orb atmo-orb-2"
          style={{ background: `radial-gradient(circle, ${activeScene.orb2} 0%, transparent 70%)` }}
        />
        <div
          className="atmo-orb atmo-orb-3"
          style={{ background: `radial-gradient(circle, ${activeScene.orb3} 0%, transparent 70%)` }}
        />
        <div className="atmo-haze-layer" style={{ opacity: activeScene.hazeOpacity }} />
      </div>

      <div className="atmo-pill" title="Air quality background theme">
        <Sparkles size={13} color="var(--accent)" />
        <span>
          <strong>{activeScene.label}</strong> · {activeScene.aqiHint}
        </span>
        <button
          type="button"
          className="atmo-pill-btn"
          onClick={() => setSceneIdx((prev) => (prev + 1) % SCENES.length)}
          title="Next sky theme"
        >
          <RefreshCw size={12} />
        </button>
        <button
          type="button"
          className={`atmo-pill-btn ${autoCycle ? 'active' : ''}`}
          onClick={() => setAutoCycle((v) => !v)}
        >
          {autoCycle ? 'Auto' : 'Live AQI'}
        </button>
      </div>
    </>
  );
}
