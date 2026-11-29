import { useState } from 'react';
import { Wind, ArrowLeft, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { CityOption } from '../types';

export interface UserAccount {
  name: string;
  email: string;
  homeCityId?: string;
}

interface Props {
  presets: CityOption[];
  onLoginSuccess: (user: UserAccount, selectedPreset?: CityOption) => void;
  onBack: () => void;
}

export function LoginPage({ presets, onLoginSuccess, onBack }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cityId, setCityId] = useState(presets[0]?.id || 'delhi');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name or household name.');
      return;
    }
    setError('');
    const chosenCity = presets.find((p) => p.id === cityId);
    onLoginSuccess(
      {
        name: name.trim() || email.split('@')[0],
        email: email.trim(),
        homeCityId: cityId
      },
      chosenCity
    );
  };

  const handleDemoLogin = () => {
    const chosenCity = presets.find((p) => p.id === cityId) || presets[0];
    onLoginSuccess(
      {
        name: 'Sharma Family',
        email: 'family@clearair.community',
        homeCityId: chosenCity?.id
      },
      chosenCity
    );
  };

  return (
    <div className="login-shell">
      <div className="login-card card">
        <button type="button" className="ghost-btn" onClick={onBack} style={{ alignSelf: 'flex-start', marginBottom: 14 }}>
          <ArrowLeft size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} /> Back to Home
        </button>

        <div className="brand" style={{ marginBottom: 18 }}>
          <div className="brand-icon">
            <Wind size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem' }}>{mode === 'login' ? 'Sign In to ClearAir' : 'Create Family Account'}</h1>
            <p>Save your household sensitivity profile & home city</p>
          </div>
        </div>

        <div className="tabs-bar" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            <LogIn size={15} /> Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            <UserPlus size={15} /> Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {mode === 'signup' && (
            <div>
              <label className="field-label" htmlFor="login-name">Family / Display Name</label>
              <input
                id="login-name"
                type="text"
                className="field-input"
                placeholder="e.g., Sharma Household"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div>
            <label className="field-label" htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="field-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="field-input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="login-city">Home City</label>
            <select
              id="login-city"
              className="field-select"
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}, {p.country}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="primary-btn" style={{ width: '100%', padding: '11px 16px', marginTop: 4 }}>
            {mode === 'login' ? 'Sign In & Open Dashboard' : 'Create Account & Continue'}
          </button>
        </form>

        <div className="login-divider">
          <span>or</span>
        </div>

        <button type="button" className="ghost-btn" style={{ width: '100%', padding: '10px 14px', fontSize: '0.86rem' }} onClick={handleDemoLogin}>
          <Sparkles size={14} style={{ marginRight: 6, verticalAlign: '-2px', color: 'var(--accent)' }} />
          Continue with Demo Family Account
        </button>
      </div>
    </div>
  );
}
