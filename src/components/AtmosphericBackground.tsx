import { useEffect, useRef, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';

interface AtmosphereScene {
  id: string;
  label: string;
  aqiHint: string;
  bgGradient: string;
  orb1: string;
  orb2: string;
  orb3: string;
  particleColor: string;
  particleCount: number;
  particleSpeed: number;
  hazeOpacity: number;
}

const SCENES: AtmosphereScene[] = [
  {
    id: 'crisp-morning',
    label: 'Crisp Clean Air',
    aqiHint: 'AQI 0–50 · Fresh Breeze',
    bgGradient: 'linear-gradient(135deg, #04202e 0%, #0a3649 50%, #052229 100%)',
    orb1: 'rgba(16, 185, 129, 0.42)',
    orb2: 'rgba(56, 189, 248, 0.38)',
    orb3: 'rgba(52, 211, 153, 0.28)',
    particleColor: 'rgba(110, 231, 183, 0.75)',
    particleCount: 38,
    particleSpeed: 1.15,
    hazeOpacity: 0.14
  },
  {
    id: 'midday-lift',
    label: 'Midday Thermal Lift',
    aqiHint: 'AQI 51–100 · Sunlit Dispersion',
    bgGradient: 'linear-gradient(135deg, #0b1d3a 0%, #153b68 52%, #0c2238 100%)',
    orb1: 'rgba(56, 189, 248, 0.44)',
    orb2: 'rgba(250, 204, 21, 0.28)',
    orb3: 'rgba(14, 165, 233, 0.32)',
    particleColor: 'rgba(125, 211, 252, 0.72)',
    particleCount: 46,
    particleSpeed: 0.9,
    hazeOpacity: 0.22
  },
  {
    id: 'amber-haze',
    label: 'Amber Urban Haze',
    aqiHint: 'AQI 101–150 · Evening Rush',
    bgGradient: 'linear-gradient(135deg, #24162b 0%, #3a232e 52%, #19182c 100%)',
    orb1: 'rgba(245, 158, 11, 0.40)',
    orb2: 'rgba(249, 115, 22, 0.34)',
    orb3: 'rgba(251, 191, 36, 0.22)',
    particleColor: 'rgba(253, 186, 116, 0.78)',
    particleCount: 72,
    particleSpeed: 0.55,
    hazeOpacity: 0.38
  },
  {
    id: 'winter-inversion',
    label: 'Winter Smog Inversion',
    aqiHint: 'AQI 200+ · Dense Particulates',
    bgGradient: 'linear-gradient(135deg, #271024 0%, #3d1730 50%, #171126 100%)',
    orb1: 'rgba(239, 68, 68, 0.42)',
    orb2: 'rgba(168, 85, 247, 0.38)',
    orb3: 'rgba(245, 158, 11, 0.28)',
    particleColor: 'rgba(248, 113, 113, 0.80)',
    particleCount: 105,
    particleSpeed: 0.35,
    hazeOpacity: 0.52
  },
  {
    id: 'night-recovery',
    label: 'Night Air Recovery',
    aqiHint: 'Indoor Filtration Mode',
    bgGradient: 'linear-gradient(135deg, #071024 0%, #102447 55%, #09162d 100%)',
    orb1: 'rgba(99, 102, 241, 0.36)',
    orb2: 'rgba(16, 185, 129, 0.28)',
    orb3: 'rgba(56, 189, 248, 0.28)',
    particleColor: 'rgba(165, 180, 252, 0.72)',
    particleCount: 44,
    particleSpeed: 0.75,
    hazeOpacity: 0.24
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!autoCycle) {
      setSceneIdx(sceneIndexForAqi(liveAqi));
      return;
    }
    const interval = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [autoCycle, liveAqi]);

  const activeScene = SCENES[sceneIdx] || SCENES[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: activeScene.particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.4 + Math.random() * 3.2,
      vx: (0.25 + Math.random() * 0.75) * activeScene.particleSpeed,
      vy: (Math.random() - 0.5) * 0.35 * activeScene.particleSpeed,
      alpha: 0.35 + Math.random() * 0.55
    }));

    let waveOffset = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Drifting wind/smog wave ribbons
      waveOffset += 0.008 * activeScene.particleSpeed;
      for (let band = 0; band < 3; band++) {
        ctx.beginPath();
        const baseY = canvas.height * (0.26 + band * 0.24);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= canvas.width; x += 40) {
          const y =
            baseY +
            Math.sin(x * 0.004 + waveOffset + band * 1.4) * 26 +
            Math.cos(x * 0.002 - waveOffset * 0.7) * 14;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = activeScene.particleColor;
        ctx.globalAlpha = 0.12;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Floating air particulates / clean-air motes
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.y > canvas.height + 10) p.y = -10;
        if (p.y < -10) p.y = canvas.height + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = activeScene.particleColor;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [activeScene]);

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
        <canvas ref={canvasRef} className="atmo-canvas" />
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
