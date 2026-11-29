import { Users } from 'lucide-react';
import { HouseholdProfile } from '../types';

interface Props {
  profile: HouseholdProfile;
  onChange: (next: HouseholdProfile) => void;
}

export function HouseholdProfileCard({ profile, onChange }: Props) {
  const toggle = (key: keyof Pick<HouseholdProfile, 'hasKids' | 'hasSeniors' | 'hasAsthma' | 'hasPets' | 'hasPurifier'>) => {
    onChange({ ...profile, [key]: !profile[key] });
  };

  return (
    <section className="card">
      <div className="card-header">
        <div className="card-title">
          <Users size={18} color="var(--accent)" />
          <span>Household & Lifestyle Profile</span>
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Tailors routines & AI advice</span>
      </div>

      <div className="profile-toggles">
        <button
          type="button"
          className={`toggle-chip ${profile.hasKids ? 'active' : ''}`}
          onClick={() => toggle('hasKids')}
        >
          Children / School-age
        </button>
        <button
          type="button"
          className={`toggle-chip ${profile.hasSeniors ? 'active' : ''}`}
          onClick={() => toggle('hasSeniors')}
        >
          Older Adults (65+)
        </button>
        <button
          type="button"
          className={`toggle-chip ${profile.hasAsthma ? 'active' : ''}`}
          onClick={() => toggle('hasAsthma')}
        >
          Asthma / Sensitive Lungs
        </button>
        <button
          type="button"
          className={`toggle-chip ${profile.hasPets ? 'active' : ''}`}
          onClick={() => toggle('hasPets')}
        >
          Pets
        </button>
        <button
          type="button"
          className={`toggle-chip ${profile.hasPurifier ? 'active' : ''}`}
          onClick={() => toggle('hasPurifier')}
        >
          Own HEPA Purifier
        </button>
      </div>

      <div className="select-row">
        <div>
          <label className="field-label" htmlFor="commute-select">Primary Commute</label>
          <select
            id="commute-select"
            className="field-select"
            value={profile.commute}
            onChange={(e) => onChange({ ...profile, commute: e.target.value as HouseholdProfile['commute'] })}
          >
            <option value="car">Solo / Family Car</option>
            <option value="transit">Metro / Bus Transit</option>
            <option value="walk">Walking</option>
            <option value="bike">Bicycle / Two-Wheeler</option>
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="heating-select">Cooking & Heating</label>
          <select
            id="heating-select"
            className="field-select"
            value={profile.heating}
            onChange={(e) => onChange({ ...profile, heating: e.target.value as HouseholdProfile['heating'] })}
          >
            <option value="gas">Gas Stove / Gas Heater</option>
            <option value="electric">Electric / Induction</option>
            <option value="wood">Wood / Biomass / Solid Fuel</option>
          </select>
        </div>
      </div>
    </section>
  );
}
