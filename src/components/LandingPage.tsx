import { Wind, ShieldCheck, CalendarClock, Home, Leaf, Sparkles, ArrowRight, LogIn } from 'lucide-react';

interface Props {
  onEnterDashboard: () => void;
  onOpenLogin: () => void;
  userEmail?: string;
}

export function LandingPage({ onEnterDashboard, onOpenLogin, userEmail }: Props) {
  return (
    <div className="landing-shell">
      <nav className="landing-nav">
        <div className="brand">
          <div className="brand-icon">
            <Wind size={22} />
          </div>
          <div>
            <h1>ClearAir</h1>
            <p>Urban Air Quality & Winter Smog Assistant</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button type="button" className="ghost-btn" style={{ padding: '9px 14px', fontSize: '0.86rem' }} onClick={onOpenLogin}>
            <LogIn size={15} style={{ marginRight: 6, verticalAlign: '-2px' }} />
            {userEmail ? userEmail : 'Sign In'}
          </button>
          <button type="button" className="primary-btn" onClick={onEnterDashboard}>
            Open Dashboard <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      <header className="landing-hero card">
        <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', marginBottom: 14 }}>
          <Sparkles size={13} /> GenAI-Powered Winter Smog Companion
        </span>
        <h2>Breathe Safer Together Through Severe Winter Smog</h2>
        <p className="landing-lead">
          Winter temperature inversions trap fine particulates (<code>PM2.5</code>), nitrogen dioxide, and smoke at breathing
          height. ClearAir combines live local air-quality forecasts with household-aware GenAI to recommend low-emission
          daily routines, affordable indoor air hacks, and sustainable community swaps—while clearly explaining the direct
          health and emissions impact of every choice.
        </p>

        <div className="landing-ctas">
          <button type="button" className="primary-btn" style={{ padding: '12px 22px', fontSize: '0.95rem' }} onClick={onEnterDashboard}>
            Launch Air Quality Assistant <ArrowRight size={17} />
          </button>
          <button
            type="button"
            className="ghost-btn"
            style={{ padding: '12px 20px', fontSize: '0.92rem' }}
            onClick={onOpenLogin}
          >
            {userEmail ? 'Manage Family Account' : 'Sign In / Create Family Profile'}
          </button>
        </div>

        <div className="landing-stats">
          <div className="stat-pill">
            <strong>24h Forecast</strong>
            <span>Pinpoints cleanest midday airing window</span>
          </div>
          <div className="stat-pill">
            <strong>12–45% Drop</strong>
            <span>Indoor PM2.5 reduction via tiered hacks</span>
          </div>
          <div className="stat-pill">
            <strong>1–100 Homes</strong>
            <span>Community multiplier for neighborhood impact</span>
          </div>
        </div>
      </header>

      <section className="landing-features">
        <article className="card feature-card">
          <div className="feature-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <CalendarClock size={20} />
          </div>
          <h3>Low-Emission Daily Routines</h3>
          <p>
            Automatically aligns school runs, outdoor play, exercise, and window ventilation with your city&apos;s
            hourly PM2.5 curve so you avoid peak morning and night inversion spikes.
          </p>
        </article>

        <article className="card feature-card">
          <div className="feature-icon" style={{ background: 'var(--good-soft)', color: '#34d399' }}>
            <Home size={20} />
          </div>
          <h3>Indoor Air Quality Hacks</h3>
          <p>
            Step-by-step guidance from $0 habits (wet-mopping, exhaust timing) to $35–$45 DIY Corsi-Rosenthal MERV-13
            purifiers, each with its expected indoor PM2.5 reduction.
          </p>
        </article>

        <article className="card feature-card">
          <div className="feature-icon" style={{ background: 'var(--warning-soft)', color: '#fbbf24' }}>
            <Leaf size={20} />
          </div>
          <h3>Sustainable Swaps & Impact</h3>
          <p>
            Toggle real-world swaps—like replacing cold-start car trips, gas boiling, or leaf burning—and see exact
            µg/m³ exposure saved, CO₂e avoided, and neighborhood ripple effects.
          </p>
        </article>

        <article className="card feature-card">
          <div className="feature-icon" style={{ background: 'rgba(168, 85, 247, 0.16)', color: '#c084fc' }}>
            <ShieldCheck size={20} />
          </div>
          <h3>Tailored GenAI Advisor</h3>
          <p>
            Ask questions about kids&apos; outdoor safety, N95/KF94 mask fit, or draft community WhatsApp messages—grounded
            in your live local AQI and family sensitivity profile.
          </p>
        </article>
      </section>
    </div>
  );
}
