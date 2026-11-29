import { useState, useEffect, useCallback } from 'react';
import { Wind, CalendarClock, Home, Leaf, LogIn, LogOut, ArrowLeft } from 'lucide-react';
import {
  AirQualityData,
  ChatMessage,
  CityOption,
  HouseholdProfile,
  ImpactSummary,
  IndoorHack,
  RoutineBlock,
  SustainableSwap
} from './types';
import { AtmosphericBackground } from './components/AtmosphericBackground';
import { LandingPage } from './components/LandingPage';
import { LoginPage, UserAccount } from './components/LoginPage';
import { CitySearchBar } from './components/CitySearchBar';
import { AirQualityHero } from './components/AirQualityHero';
import { HouseholdProfileCard } from './components/HouseholdProfileCard';
import { RoutineTimeline } from './components/RoutineTimeline';
import { IndoorHacksGrid } from './components/IndoorHacksGrid';
import { ImpactSimulator } from './components/ImpactSimulator';
import { AiAssistantPanel } from './components/AiAssistantPanel';

const DEFAULT_CITY: CityOption = {
  id: 'delhi',
  name: 'New Delhi',
  country: 'India',
  lat: 28.6139,
  lon: 77.209
};

export function App() {
  const [view, setView] = useState<'landing' | 'login' | 'dashboard'>('landing');
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('clearair_user');
      return saved ? (JSON.parse(saved) as UserAccount) : null;
    } catch {
      return null;
    }
  });

  const [presets, setPresets] = useState<CityOption[]>([DEFAULT_CITY]);
  const [selectedCity, setSelectedCity] = useState<CityOption>(DEFAULT_CITY);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [aqLoading, setAqLoading] = useState(true);

  const [profile, setProfile] = useState<HouseholdProfile>({
    hasKids: true,
    hasSeniors: false,
    hasAsthma: false,
    hasPets: false,
    hasPurifier: false,
    commute: 'car',
    heating: 'gas'
  });

  const [activeTab, setActiveTab] = useState<'routine' | 'hacks' | 'impact'>('routine');
  const [routine, setRoutine] = useState<RoutineBlock[]>([]);
  const [hacks, setHacks] = useState<IndoorHack[]>([]);
  const [swaps, setSwaps] = useState<SustainableSwap[]>([]);
  const [selectedSwapIds, setSelectedSwapIds] = useState<string[]>([
    'midday-ventilation',
    'wet-cleaning-sealing'
  ]);
  const [householdCount, setHouseholdCount] = useState(10);
  const [impact, setImpact] = useState<ImpactSummary | null>(null);

  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am ClearAir, your urban air quality & winter smog assistant. Select your city and household profile, then ask me anything—from safe outdoor play windows to DIY air purifiers or neighborhood action messages.'
    }
  ]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setGeminiConfigured(Boolean(d.geminiConfigured)))
      .catch(() => {});

    fetch('/api/cities')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.presets) && d.presets.length > 0) {
          setPresets(d.presets);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setAqLoading(true);
    const params = new URLSearchParams({
      lat: String(selectedCity.lat),
      lon: String(selectedCity.lon),
      city: selectedCity.name,
      country: selectedCity.country
    });
    fetch(`/api/air-quality?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setAirQuality(data);
          setAqLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setAqLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCity]);

  const refreshPlan = useCallback(async () => {
    if (!airQuality) return;
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          airQuality,
          profile,
          selectedSwapIds,
          householdCount
        })
      });
      const data = await res.json();
      setRoutine(data.routine || []);
      setHacks(data.hacks || []);
      setSwaps(data.swaps || []);
      setImpact(data.impact || null);
    } catch {
      // ignore transient errors
    }
  }, [airQuality, profile, selectedSwapIds, householdCount]);

  useEffect(() => {
    refreshPlan();
  }, [refreshPlan]);

  const handleToggleSwap = (id: string) => {
    setSelectedSwapIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLoginSuccess = (account: UserAccount, chosenPreset?: CityOption) => {
    setUser(account);
    try {
      localStorage.setItem('clearair_user', JSON.stringify(account));
    } catch {
      // ignore storage errors
    }
    if (chosenPreset) {
      setSelectedCity(chosenPreset);
    }
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem('clearair_user');
    } catch {
      // ignore storage errors
    }
  };

  const handleSendQuestion = async (question: string, apiKeyOverride?: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: question
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          airQuality,
          profile,
          selectedSwapIds,
          householdCount,
          apiKey: apiKeyOverride
        })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || data.error || 'Unable to generate a response right now.',
          mode: data.mode
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: 'Could not reach the ClearAir server. Please make sure the backend is running.'
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <>
      <AtmosphericBackground liveAqi={airQuality?.usAqi} />

      {view === 'landing' && (
        <LandingPage
          onEnterDashboard={() => setView('dashboard')}
          onOpenLogin={() => setView('login')}
          userEmail={user?.name || user?.email}
        />
      )}

      {view === 'login' && (
        <LoginPage
          presets={presets}
          onLoginSuccess={handleLoginSuccess}
          onBack={() => setView('landing')}
        />
      )}

      {view === 'dashboard' && (
        <div className="app-shell">
          <header className="topbar">
            <div className="brand">
              <div className="brand-icon">
                <Wind size={22} />
              </div>
              <div>
                <h1>ClearAir</h1>
                <p>GenAI Urban Air Quality & Winter Smog Companion</p>
              </div>
            </div>

            <CitySearchBar
              presets={presets}
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
            />

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button type="button" className="ghost-btn" onClick={() => setView('landing')}>
                <ArrowLeft size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} /> Home
              </button>
              {user ? (
                <button type="button" className="ghost-btn" onClick={handleLogout} title={`Signed in as ${user.email}`}>
                  <LogOut size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} /> {user.name}
                </button>
              ) : (
                <button type="button" className="ghost-btn" onClick={() => setView('login')}>
                  <LogIn size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} /> Sign In
                </button>
              )}
            </div>
          </header>

          <div className="main-grid">
            <div className="stack">
              <AirQualityHero data={airQuality} loading={aqLoading} />

              <HouseholdProfileCard profile={profile} onChange={setProfile} />

              <section className="card">
                <div className="tabs-bar" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'routine'}
                    className={`tab-btn ${activeTab === 'routine' ? 'active' : ''}`}
                    onClick={() => setActiveTab('routine')}
                  >
                    <CalendarClock size={16} /> Low-Emission Daily Routine
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'hacks'}
                    className={`tab-btn ${activeTab === 'hacks' ? 'active' : ''}`}
                    onClick={() => setActiveTab('hacks')}
                  >
                    <Home size={16} /> Indoor Air Quality Hacks
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'impact'}
                    className={`tab-btn ${activeTab === 'impact' ? 'active' : ''}`}
                    onClick={() => setActiveTab('impact')}
                  >
                    <Leaf size={16} /> Sustainable Swaps & Direct Impact
                  </button>
                </div>

                {activeTab === 'routine' && <RoutineTimeline routine={routine} />}
                {activeTab === 'hacks' && <IndoorHacksGrid hacks={hacks} />}
                {activeTab === 'impact' && (
                  <ImpactSimulator
                    swaps={swaps}
                    selectedSwapIds={selectedSwapIds}
                    onToggleSwap={handleToggleSwap}
                    householdCount={householdCount}
                    onHouseholdCountChange={setHouseholdCount}
                    impact={impact}
                  />
                )}
              </section>
            </div>

            <AiAssistantPanel
              messages={messages}
              loading={chatLoading}
              onSend={handleSendQuestion}
              geminiConfiguredOnServer={geminiConfigured}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default App;
