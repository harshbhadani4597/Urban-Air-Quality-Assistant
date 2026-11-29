import { RoutineBlock } from '../types';

interface Props {
  routine: RoutineBlock[];
}

const TONE_STYLES: Record<RoutineBlock['tone'], { bg: string; color: string }> = {
  danger: { bg: 'var(--danger-soft)', color: '#f87171' },
  warning: { bg: 'var(--warning-soft)', color: '#fbbf24' },
  good: { bg: 'var(--good-soft)', color: '#34d399' },
  neutral: { bg: 'var(--accent-soft)', color: '#38bdf8' }
};

export function RoutineTimeline({ routine }: Props) {
  return (
    <div className="routine-list">
      {routine.map((block) => {
        const style = TONE_STYLES[block.tone] || TONE_STYLES.neutral;
        return (
          <div key={block.period} className="routine-item">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.96rem' }}>{block.period}</strong>
              <span className="badge" style={{ background: style.bg, color: style.color }}>
                {block.badge}
              </span>
            </div>
            <ul>
              {block.actions.map((act, i) => (
                <li key={i}>{act}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
