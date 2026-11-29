import { useEffect, useRef, useState } from 'react';
import { Cloud, RefreshCw } from 'lucide-react';

interface AtmosphereScene {
  id: string;
  label: string;
  aqiHint: string;
  bgGradient: string;
  cloudColor: string;
  cloudCount: number;
  smogColor: string;
  smogDensity: number;
  particleColor: string;
  particleCount: number;
  windSpeed: number;
}

const SCENES: AtmosphereScene[] = [
  {
    id: 'crisp-morning',
    label: 'Crisp Clean Sky',
    aqiHint: 'AQI 0–50 · Fresh Air',
    bgGradient: 'linear-gradient(180deg, #bae6fd 0%, #e0f2fe 55%, #f0fdf4 100%)',
    cloudColor: 'rgba(255, 255, 255, 0.92)',
    cloudCount: 6,
    smogColor: 'rgba(148, 163, 184, 0.14)',
    smogDensity: 1,
    particleColor: 'rgba(14, 165, 233, 0.45)',
    particleCount: 28,
    windSpeed: 1.15
  },
  {
    id: 'midday-breeze',
    label: 'Midday Sunlit Breeze',
    aqiHint: 'AQI 51–100 · Good Mixing',
    bgGradient: 'linear-gradient(180deg, #93c5fd 0%, #dbeafe 52%, #fef9c3 100%)',
    cloudColor: 'rgba(255, 255, 255, 0.88)',
    cloudCount: 7,
    smogColor: 'rgba(148, 163, 184, 0.22)',
    smogDensity: 2,
    particleColor: 'rgba(59, 130, 246, 0.42)',
    particleCount: 38,
    windSpeed: 0.95
  },
  {
    id: 'amber-haze',
    label: 'Amber Urban Haze',
    aqiHint: 'AQI 101–150 · Afternoon Smog',
    bgGradient: 'linear-gradient(180deg, #cbd5e1 0%, #fef3c7 58%, #fde68a 100%)',
    cloudColor: 'rgba(248, 250, 252, 0.78)',
    cloudCount: 8,
    smogColor: 'rgba(217, 119, 6, 0.22)',
    smogDensity: 4,
    particleColor: 'rgba(180, 83, 9, 0.55)',
    particleCount: 68,
    windSpeed: 0.6
  },
  {
    id: 'winter-smog',
    label: 'Winter Smog Inversion',
    aqiHint: 'AQI 200+ · Dense Smog',
    bgGradient: 'linear-gradient(180deg, #94a3b8 0%, #cbd5e1 48%, #fed7aa 100%)',
    cloudColor: 'rgba(226, 232, 240, 0.72)',
    cloudCount: 9,
    smogColor: 'rgba(120, 113, 108, 0.34)',
    smogDensity: 6,
    particleColor: 'rgba(185, 28, 28, 0.52)',
    particleCount: 95,
    windSpeed: 0.4
  },
  {
    id: 'evening-clearing',
    label: 'Evening Air Clearing',
    aqiHint: 'Cool Sky · Light Mist',
    bgGradient: 'linear-gradient(180deg, #c7d2fe 0%, #e0e7ff 52%, #f1f5f9 100%)',
    cloudColor: 'rgba(255, 255, 255, 0.85)',
    cloudCount: 6,
    smogColor: 'rgba(100, 116, 139, 0.20)',
    smogDensity: 2,
    particleColor: 'rgba(79, 70, 229, 0.40)',
    particleCount: 36,
    windSpeed: 0.8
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

    // Puffy daylight clouds in upper 60% of sky
    const clouds = Array.from({ length: activeScene.cloudCount }, (_, i) => ({
      x: (canvas.width / activeScene.cloudCount) * i + Math.random() * 90,
      y: 55 + Math.random() * (canvas.height * 0.42),
      scale: 0.75 + Math.random() * 0.9,
      speed: (0.28 + Math.random() * 0.35) * activeScene.windSpeed
    }));

    // Rolling smog banks in lower half of screen
    const smogBanks = Array.from({ length: activeScene.smogDensity }, (_, i) => ({
      x: (canvas.width / Math.max(1, activeScene.smogDensity)) * i,
      y: canvas.height * (0.58 + (i % 3) * 0.13),
      rx: 220 + Math.random() * 200,
      ry: 55 + Math.random() * 45,
      speed: (0.22 + Math.random() * 0.3) * activeScene.windSpeed
    }));

    // Floating particulates / air motes
    const particles = Array.from({ length: activeScene.particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.5 + Math.random() * 2.8,
      vx: (0.3 + Math.random() * 0.7) * activeScene.windSpeed,
      vy: (Math.random() - 0.5) * 0.3 * activeScene.windSpeed,
      alpha: 0.35 + Math.random() * 0.45
    }));

    const drawCloud = (cx: number, cy: number, s: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.fillStyle = activeScene.cloudColor;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.arc(32, -10, 42, 0, Math.PI * 2);
      ctx.arc(72, -4, 36, 0, Math.PI * 2);
      ctx.arc(102, 8, 26, 0, Math.PI * 2);
      ctx.arc(-28, 10, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw drifting clouds
      for (const c of clouds) {
        c.x += c.speed;
        if (c.x - 120 > canvas.width) {
          c.x = -180;
          c.y = 55 + Math.random() * (canvas.height * 0.42);
        }
        drawCloud(c.x, c.y, c.scale);
      }

      // 2. Draw rolling smog plumes near lower horizon
      for (const s of smogBanks) {
        s.x += s.speed;
        if (s.x - s.rx > canvas.width) {
          s.x = -s.rx;
        }
        const grad = ctx.createRadialGradient(s.x, s.y, s.ry * 0.15, s.x, s.y, s.rx);
        grad.addColorStop(0, activeScene.smogColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Draw floating particulates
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
        <canvas ref={canvasRef} className="atmo-canvas" />
      </div>

      <div className="atmo-pill" title="Air quality background theme">
        <Cloud size={13} color="var(--accent)" />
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
