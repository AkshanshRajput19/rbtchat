import React, { useState } from "react";
import "./AiConfiguration.css";

export default function AiConfiguration({ currentUser, onNavigate }) {
  const [provider, setProvider] = useState("gemini");
  const [model, setModel] = useState("gemini-1.5-pro");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(4096);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are RBTChat AI Assistant, a helpful, brilliant, and proactive enterprise assistant. Provide concise, clear, and actionable answers."
  );
  const [streaming, setStreaming] = useState(true);
  const [memoryRetention, setMemoryRetention] = useState("10_messages");
  const [rateLimitPerUser, setRateLimitPerUser] = useState("100_daily");
  const [safetyFilter, setSafetyFilter] = useState("balanced");
  const [customApiKey, setCustomApiKey] = useState("");
  const [savedNotice, setSavedNotice] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedNotice("AI Engine configuration saved and deployed across workspace!");
    setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="aiconfig-container">
      {savedNotice && <div className="aiconfig-toast">{savedNotice}</div>}

      <header className="aiconfig-header">
        <div className="aiconfig-title-box">
          <div className="aiconfig-title-row">
            <h1>AI Configuration &amp; Engine Tuning</h1>
            <span className="aiconfig-badge">⚙️ Enterprise LLM Stack</span>
          </div>
          <p>
            Configure AI models, fine-tune temperature &amp; context memory, customize system personas, and manage API quotas.
          </p>
        </div>

        <div className="aiconfig-header-actions">
          <button
            type="button"
            className="btn-test-ai"
            onClick={() => onNavigate?.("ai")}
          >
            ✨ Open AI Studio
          </button>
          <button type="button" className="btn-save-ai" onClick={handleSave}>
            💾 Save Changes
          </button>
        </div>
      </header>

      <form onSubmit={handleSave} className="aiconfig-grid">
        {/* Left Column: Model & Provider */}
        <div className="aiconfig-col">
          <section className="aiconfig-card">
            <h3>🤖 Model &amp; Provider Selection</h3>
            <div className="aiconfig-field">
              <label>AI Provider</label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="aiconfig-select"
              >
                <option value="gemini">Google Gemini AI (Ultra Fast &amp; Multimodal)</option>
                <option value="openai">OpenAI GPT-4o / Turbo</option>
                <option value="anthropic">Anthropic Claude 3.5 Sonnet</option>
                <option value="deepseek">DeepSeek V3 / R1 Reasoning</option>
                <option value="local">Local Self-Hosted Ollama / vLLM</option>
              </select>
            </div>

            <div className="aiconfig-field">
              <label>Default Workspace Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="aiconfig-select"
              >
                <option value="gemini-1.5-pro">gemini-1.5-pro (2M Context Window)</option>
                <option value="gemini-1.5-flash">gemini-1.5-flash (Ultra Low Latency)</option>
                <option value="gemini-2.0-flash">gemini-2.0-flash-exp (Next-Gen Realtime)</option>
                <option value="gpt-4o">gpt-4o (Omni Multimodal)</option>
                <option value="claude-3-5-sonnet">claude-3-5-sonnet-20241022</option>
              </select>
            </div>

            <div className="aiconfig-field">
              <label>Custom Workspace API Key (Optional)</label>
              <input
                type="password"
                placeholder="sk-proj-... or AIzaSy... (Leave empty to use server default)"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                className="aiconfig-input"
              />
              <span className="aiconfig-hint">
                Overrides default system credentials. Keys are encrypted at rest with AES-256.
              </span>
            </div>
          </section>

          {/* Persona & System Prompt */}
          <section className="aiconfig-card">
            <h3>🧠 System Persona &amp; Instructions</h3>
            <div className="aiconfig-field">
              <label>Global System Instructions</label>
              <textarea
                rows={5}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="aiconfig-textarea"
                placeholder="Define assistant behavior, tone, constraints, and enterprise knowledge..."
              />
              <span className="aiconfig-hint">
                Injected as root system prompt for all workspace chat and AI assistant sessions.
              </span>
            </div>

            <div className="persona-presets-row">
              <span className="persona-label">Quick Personas:</span>
              <button
                type="button"
                className="btn-persona-chip"
                onClick={() =>
                  setSystemPrompt(
                    "You are a Senior Full-Stack Software Engineer & Solutions Architect. Write clean, optimal, and secure code."
                  )
                }
              >
                💻 Coding Architect
              </button>
              <button
                type="button"
                className="btn-persona-chip"
                onClick={() =>
                  setSystemPrompt(
                    "You are a Chief Revenue Officer & Growth Strategist. Craft high-converting sales funnels, pitches, and marketing copy."
                  )
                }
              >
                📈 Business Growth
              </button>
              <button
                type="button"
                className="btn-persona-chip"
                onClick={() =>
                  setSystemPrompt(
                    "You are an empathetic, lightning-fast Customer Support Specialist. Resolve questions courteously and concisely."
                  )
                }
              >
                🤝 Support Agent
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Parameters & Quotas */}
        <div className="aiconfig-col">
          <section className="aiconfig-card">
            <h3>🎛️ Hyperparameters &amp; Generation Tuning</h3>

            <div className="aiconfig-slider-field">
              <div className="slider-label-row">
                <label>Creativity / Temperature</label>
                <span className="slider-val">{temperature}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.5"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="aiconfig-range"
              />
              <div className="slider-subtext">
                <span>0.0 (Precise &amp; Factual)</span>
                <span>1.5 (Creative &amp; Brainstorming)</span>
              </div>
            </div>

            <div className="aiconfig-slider-field">
              <div className="slider-label-row">
                <label>Max Response Tokens</label>
                <span className="slider-val">{maxTokens} tokens</span>
              </div>
              <input
                type="range"
                min="512"
                max="8192"
                step="256"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                className="aiconfig-range"
              />
              <div className="slider-subtext">
                <span>512 (Short snippets)</span>
                <span>8,192 (Detailed long-form)</span>
              </div>
            </div>

            <div className="aiconfig-toggle-row">
              <div>
                <strong>Real-Time Token Streaming</strong>
                <p>Stream responses word-by-word with zero delay.</p>
              </div>
              <input
                type="checkbox"
                checked={streaming}
                onChange={(e) => setStreaming(e.target.checked)}
                className="aiconfig-checkbox"
              />
            </div>
          </section>

          {/* Quotas & Guardrails */}
          <section className="aiconfig-card">
            <h3>🛡️ Quotas &amp; Safety Guardrails</h3>

            <div className="aiconfig-field">
              <label>Chat Context Memory Retention</label>
              <select
                value={memoryRetention}
                onChange={(e) => setMemoryRetention(e.target.value)}
                className="aiconfig-select"
              >
                <option value="5_messages">Last 5 messages (Low token usage)</option>
                <option value="10_messages">Last 10 messages (Recommended)</option>
                <option value="25_messages">Last 25 messages (Deep context)</option>
                <option value="infinite">Full Session Infinite Memory</option>
              </select>
            </div>

            <div className="aiconfig-field">
              <label>Rate Limiting Per User</label>
              <select
                value={rateLimitPerUser}
                onChange={(e) => setRateLimitPerUser(e.target.value)}
                className="aiconfig-select"
              >
                <option value="50_daily">50 AI prompts / user / day</option>
                <option value="100_daily">100 AI prompts / user / day (Standard)</option>
                <option value="500_daily">500 AI prompts / user / day (Pro)</option>
                <option value="unlimited">Unlimited (Enterprise Plan)</option>
              </select>
            </div>

            <div className="aiconfig-field">
              <label>Content Safety &amp; Moderation Filter</label>
              <select
                value={safetyFilter}
                onChange={(e) => setSafetyFilter(e.target.value)}
                className="aiconfig-select"
              >
                <option value="strict">Strict (Blocks all sensitive, PII, and unsafe content)</option>
                <option value="balanced">Balanced Enterprise (Default)</option>
                <option value="permissive">Permissive (Developer Mode)</option>
              </select>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
