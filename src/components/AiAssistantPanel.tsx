import { useState } from 'react';
import { Sparkles, Send, KeyRound } from 'lucide-react';
import { ChatMessage } from '../types';

interface Props {
  messages: ChatMessage[];
  loading: boolean;
  onSend: (question: string, apiKeyOverride?: string) => void;
  geminiConfiguredOnServer: boolean;
}

const QUICK_PROMPTS = [
  'Is it safe for my kids to play outside today?',
  'How do I build a DIY air purifier under $45?',
  'Draft a WhatsApp message to stop neighborhood leaf burning',
  'How can I cut indoor cooking & gas smog?'
];

export function AiAssistantPanel({
  messages,
  loading,
  onSend,
  geminiConfiguredOnServer
}: Props) {
  const [input, setInput] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSend(input.trim(), apiKey.trim() || undefined);
    setInput('');
  };

  return (
    <aside className="card chat-panel">
      <div className="card-header" style={{ marginBottom: 6 }}>
        <div className="card-title">
          <Sparkles size={18} color="var(--accent)" />
          <span>Ask ClearAir GenAI</span>
        </div>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => setShowKeyBox((v) => !v)}
          title="Configure optional Gemini API key"
        >
          <KeyRound size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
          {apiKey || geminiConfiguredOnServer ? 'Gemini Ready' : 'API Key'}
        </button>
      </div>

      {showKeyBox && (
        <div style={{ marginBottom: 10, padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)' }}>
          <label className="field-label" htmlFor="gemini-key-input">
            Optional Google Gemini API Key (uses Smart Local Engine if empty)
          </label>
          <input
            id="gemini-key-input"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            style={{
              width: '100%',
              padding: '7px 10px',
              borderRadius: 8,
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-elevated)',
              color: 'var(--text)',
              fontSize: '0.82rem'
            }}
          />
        </div>
      )}

      <div className="chat-messages">
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            {m.mode && (
              <div style={{ fontSize: '0.7rem', color: 'var(--accent)', marginBottom: 4, fontWeight: 600 }}>
                {m.mode === 'gemini-live' ? '✦ Gemini Live' : '✦ Smart Local Engine'}
              </div>
            )}
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="msg assistant" style={{ color: 'var(--text-muted)' }}>
            Analyzing local smog curve & household profile...
          </div>
        )}
      </div>

      <div className="quick-prompts">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            className="pill-btn"
            disabled={loading}
            onClick={() => onSend(q, apiKey.trim() || undefined)}
          >
            {q}
          </button>
        ))}
      </div>

      <form className="chat-input-row" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about outdoor safety, masks, IAQ, or community action..."
          aria-label="Ask ClearAir"
        />
        <button type="submit" className="primary-btn" disabled={loading || !input.trim()}>
          <Send size={15} />
        </button>
      </form>
    </aside>
  );
}
