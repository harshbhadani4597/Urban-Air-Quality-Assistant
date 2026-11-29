import { IndoorHack } from '../types';

interface Props {
  hacks: IndoorHack[];
}

export function IndoorHacksGrid({ hacks }: Props) {
  return (
    <div className="hacks-grid">
      {hacks.map((hack) => (
        <article key={hack.id} className="hack-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              {hack.tier} · {hack.cost}
            </span>
            <span className="badge" style={{ background: 'var(--good-soft)', color: '#34d399' }}>
              -{hack.pmDropPct}% PM2.5
            </span>
          </div>
          <h4 style={{ fontSize: '0.96rem', fontWeight: 700 }}>{hack.title}</h4>
          <p>
            <strong style={{ color: '#fff' }}>How:</strong> {hack.howTo}
          </p>
          <p style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-soft)' }}>Direct Impact:</strong> {hack.whyItWorks}
          </p>
        </article>
      ))}
    </div>
  );
}
