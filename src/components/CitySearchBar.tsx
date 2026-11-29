import { useState, useEffect } from 'react';
import { Search, MapPin } from 'lucide-react';
import { CityOption } from '../types';

interface Props {
  presets: CityOption[];
  selectedCity: CityOption;
  onSelectCity: (city: CityOption) => void;
}

export function CitySearchBar({ presets, selectedCity, onSelectCity }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityOption[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cities?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(data.cities || []);
        setOpen(true);
      } catch {
        setResults([]);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="city-search-wrap">
      <div className="search-box">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          value={query}
          placeholder="Search any city (e.g., Delhi, Lahore, Milan, London)..."
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          aria-label="Search city"
        />
        {open && results.length > 0 && (
          <div className="search-dropdown">
            {results.map((city) => (
              <button
                key={city.id}
                type="button"
                className="search-option"
                onClick={() => {
                  onSelectCity(city);
                  setQuery('');
                  setOpen(false);
                }}
              >
                <span>
                  <MapPin size={13} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                  {city.name}
                  {city.admin1 ? `, ${city.admin1}` : ''}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{city.country}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="preset-pills">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`pill-btn ${selectedCity.name === p.name ? 'active' : ''}`}
            onClick={() => {
              onSelectCity(p);
              setOpen(false);
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}
