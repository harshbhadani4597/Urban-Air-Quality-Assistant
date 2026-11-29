import { CheckCircle2, Circle } from 'lucide-react';
import { ImpactSummary, SustainableSwap } from '../types';

interface Props {
  swaps: SustainableSwap[];
  selectedSwapIds: string[];
  onToggleSwap: (id: string) => void;
  householdCount: number;
  onHouseholdCountChange: (count: number) => void;
  impact: ImpactSummary | null;
}

export function ImpactSimulator({
  swaps,
  selectedSwapIds,
  onToggleSwap,
  householdCount,
  onHouseholdCountChange,
  impact
}: Props) {
  return (
    <div>
      {impact && (
        <>
          <div className="impact-kpis">
            <div className="kpi-card">
              <span>Personal PM2.5 Drop</span>
              <strong>-{impact.totalExposureReductionPct}%</strong>
              <span style={{ fontSize: '0.72rem', marginTop: 2 }}>
                {impact.basePm25} → {impact.effectivePm25} µg/m³
              </span>
            </div>
            <div className="kpi-card">
              <span>Weekly CO₂e Avoided</span>
              <strong>{impact.weeklyCo2SavedKg} kg</strong>
              <span style={{ fontSize: '0.72rem', marginTop: 2 }}>
                +{impact.weeklyNoxSavedG} g NOₓ avoided
              </span>
            </div>
            <div className="kpi-card">
              <span>Community ({impact.households} Homes)</span>
              <strong>{impact.communityCo2SavedKg} kg/wk</strong>
              <span style={{ fontSize: '0.72rem', marginTop: 2 }}>
                ≈ {impact.equivalentTreesMonthly} trees/mo
              </span>
            </div>
          </div>

          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
              <span>Community Multiplier (Neighbors / RWA / School Group)</span>
              <strong style={{ color: 'var(--accent)' }}>{householdCount} households</strong>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={householdCount}
              onChange={(e) => onHouseholdCountChange(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#38bdf8' }}
              aria-label="Community household count"
            />
          </div>
        </>
      )}

      <div style={{ display: 'grid', gap: 10 }}>
        {swaps.map((swap) => {
          const active = selectedSwapIds.includes(swap.id);
          return (
            <div
              key={swap.id}
              role="button"
              tabIndex={0}
              className={`swap-card ${active ? 'active' : ''}`}
              onClick={() => onToggleSwap(swap.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleSwap(swap.id);
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  {active ? (
                    <CheckCircle2 size={20} color="#34d399" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <Circle size={20} color="#64748b" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.94rem' }}>{swap.title}</strong>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-soft)' }}>
                        {swap.category}
                      </span>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                      {swap.description}
                    </p>
                  </div>
                </div>
                <span className="badge" style={{ background: 'var(--good-soft)', color: '#34d399', flexShrink: 0 }}>
                  -{swap.exposureDropPct}% exp · {swap.weeklyCo2SavedKg}kg CO₂
                </span>
              </div>

              <div
                style={{
                  marginTop: 10,
                  paddingTop: 8,
                  borderTop: '1px solid rgba(148, 163, 184, 0.12)',
                  fontSize: '0.8rem',
                  color: 'var(--text-soft)'
                }}
              >
                <strong style={{ color: '#34d399' }}>Why it matters: </strong>
                {swap.directImpactExplanation}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
