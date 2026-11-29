import { Wind, Thermometer, Droplets, Clock, AlertTriangle } from 'lucide-react';
import { AirQualityData } from '../types';

interface Props {
  data: AirQualityData | null;
  loading: boolean;
}

export function AirQualityHero({ data, loading }: Props) {
  if (loading || !data) {
    return (
      <section className="card">
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Loading live air quality & forecast...</p>
      </section>
    );
  }

  const maxPm = Math.max(...data.hourly.map((h) => h.pm25), 35);

  return (
    <section className="card">
      <div className="hero-top">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
              {data.city}, {data.country}
            </h2>
            <span
              className="badge"
              style={{
                background: data.classification.badgeBg,
                color: data.classification.color
              }}
            >
              {data.classification.level}
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'var(--text-soft)' }}>
            {data.classification.advice}
          </p>
        </div>

        <div className="aqi-readout">
          <div
            className="aqi-box"
            style={{
              background: data.classification.badgeBg,
              borderColor: data.classification.color
            }}
          >
            <div className="aqi-number" style={{ color: data.classification.color }}>
              {data.usAqi}
            </div>
            <div className="aqi-label">US AQI</div>
          </div>
        </div>
      </div>

      <div className="metrics-row">
        <div className="metric-tile">
          <span>PM2.5</span>
          <strong>{data.pm25} µg/m³</strong>
        </div>
        <div className="metric-tile">
          <span>PM10</span>
          <strong>{data.pm10} µg/m³</strong>
        </div>
        <div className="metric-tile">
          <span>NO₂</span>
          <strong>{data.no2} µg/m³</strong>
        </div>
        <div className="metric-tile">
          <span>
            <Thermometer size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />
            Temp
          </span>
          <strong>{data.tempC}°C</strong>
        </div>
        <div className="metric-tile">
          <span>
            <Droplets size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />
            Humidity
          </span>
          <strong>{data.humidity}%</strong>
        </div>
        <div className="metric-tile">
          <span>
            <Wind size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />
            Wind
          </span>
          <strong>{data.windKmh} km/h</strong>
        </div>
      </div>

      <div className="chart-wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-soft)', fontWeight: 600 }}>24-Hour PM2.5 Forecast (µg/m³)</span>
          <span style={{ color: 'var(--text-muted)' }}>
            Source: {data.source === 'live-open-meteo' ? 'Open-Meteo Live' : 'Regional Winter Smog Model'}
          </span>
        </div>

        <div className="chart-bars" aria-label="24-hour PM2.5 forecast chart">
          {data.hourly.map((pt, idx) => {
            const pct = Math.max(8, Math.round((pt.pm25 / maxPm) * 100));
            const isBest = pt.hour === data.bestVentilationWindow.hour;
            const isPeak = pt.hour === data.peakSmogWindow.hour;
            const barColor = isBest
              ? '#10b981'
              : isPeak
                ? '#ef4444'
                : pt.pm25 > 100
                  ? '#a855f7'
                  : pt.pm25 > 55
                    ? '#f97316'
                    : '#38bdf8';

            return (
              <div key={`${pt.hour}-${idx}`} className="bar-col" title={`${pt.hour}: ${pt.pm25} µg/m³ (AQI ${pt.usAqi})`}>
                <div className="bar-fill" style={{ height: `${pct}%`, background: barColor }} />
              </div>
            );
          })}
        </div>
        <div className="chart-labels">
          <span>{data.hourly[0]?.hour}</span>
          <span>{data.hourly[6]?.hour}</span>
          <span>{data.hourly[12]?.hour}</span>
          <span>{data.hourly[18]?.hour}</span>
          <span>{data.hourly[data.hourly.length - 1]?.hour}</span>
        </div>
      </div>

      <div className="window-callout">
        <div className="callout-box" style={{ background: 'var(--good-soft)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <strong style={{ color: '#34d399', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={14} /> Best Ventilation Window: ~{data.bestVentilationWindow.hour}
          </strong>
          <span style={{ color: 'var(--text-soft)', fontSize: '0.8rem' }}>
            Forecast dip to {data.bestVentilationWindow.pm25} µg/m³ PM2.5 — ideal for 15–20 min cross-airing.
          </span>
        </div>
        <div className="callout-box" style={{ background: 'var(--danger-soft)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <strong style={{ color: '#f87171', display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertTriangle size={14} /> Peak Inversion Smog: ~{data.peakSmogWindow.hour}
          </strong>
          <span style={{ color: 'var(--text-soft)', fontSize: '0.8rem' }}>
            {data.smogNote}
          </span>
        </div>
      </div>
    </section>
  );
}
