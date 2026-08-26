import { useAppBranding } from "../utils/branding";
import "./Auth.css";

function AuthLayout({
  mode,
  setShowLogin,
  onReturnHome,
  theme,
  onThemeChange,
  eyebrow,
  heroTitle,
  heroText,
  highlights = [],
  cardEyebrow,
  cardTitle,
  cardDescription,
  children,
}) {
  const isLogin = mode === "login";
  const branding = useAppBranding();
  const isLight = theme === "light";

  return (
    <div className={`auth-page auth-page--${mode}`} data-theme={theme || "dark"}>
      <div className="auth-noise" aria-hidden="true" />
      <div className="auth-glow auth-glow--left" aria-hidden="true" />
      <div className="auth-glow auth-glow--right" aria-hidden="true" />

      <header className="auth-header">
        <div className="auth-brand">
          <div className="auth-brand-mark">
            <img
              src={branding.logoUrl || "/logo.png"}
              alt={branding.appName || "RBTChat"}
              style={{ width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover" }}
              onError={(e) => {
                e.currentTarget.src = "/logo.png";
              }}
            />
          </div>
          <div className="auth-brand-copy">
            <strong>{branding.appName || "RBTChat"}</strong>
            <span>Secure conversations with launch-screen energy and fast team access.</span>
          </div>
        </div>

        <div className="auth-header-actions">
          {/* Glowing Sun / Moon Compact Toggle Button (no text, minimal space) */}
          <button
            type="button"
            className={`auth-theme-icon-btn ${isLight ? "is-light" : "is-dark"}`}
            onClick={() => onThemeChange && onThemeChange(isLight ? "dark" : "light")}
            title={isLight ? "Switch to Dark Mode (Moon)" : "Switch to Light Mode (Sun)"}
            aria-label={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {isLight ? (
              /* Moon icon when in light mode (to switch to dark) */
              <svg
                className="auth-glow-icon moon-symbol"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              /* Glowing Sun icon when in dark mode (to switch to light) */
              <svg
                className="auth-glow-icon sun-symbol"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="5" fill="#facc15" stroke="#eab308" />
                <line x1="12" y1="1" x2="12" y2="3" stroke="#facc15" />
                <line x1="12" y1="21" x2="12" y2="23" stroke="#facc15" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="#facc15" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="#facc15" />
                <line x1="1" y1="12" x2="3" y2="12" stroke="#facc15" />
                <line x1="21" y1="12" x2="23" y2="12" stroke="#facc15" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="#facc15" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="#facc15" />
              </svg>
            )}
          </button>

          <button type="button" className="auth-home-btn" onClick={onReturnHome}>
            Back to home
          </button>

          <nav className="auth-nav" aria-label="Authentication">
            <button
              type="button"
              className={`auth-nav-btn${isLogin ? " auth-nav-btn--active" : ""}`}
              onClick={() => setShowLogin(true)}
              aria-pressed={isLogin}
            >
              Login
            </button>

            <button
              type="button"
              className={`auth-nav-btn${!isLogin ? " auth-nav-btn--active" : ""}`}
              onClick={() => setShowLogin(false)}
              aria-pressed={!isLogin}
            >
              Register
            </button>
          </nav>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-copy">
          <p className="auth-eyebrow">{eyebrow}</p>
          <h1>{heroTitle}</h1>
          <p className="auth-description">{heroText}</p>

          <div className="auth-highlights">
            {highlights.map((highlight) => (
              <span key={highlight}>{highlight}</span>
            ))}
          </div>
        </section>

        <section className="auth-panel">
          <article className="auth-card">
            <p className="auth-card-eyebrow">{cardEyebrow}</p>
            <h2>{cardTitle}</h2>
            <p className="auth-card-description">{cardDescription}</p>
            {children}
          </article>
        </section>
      </main>
    </div>
  );
}

export default AuthLayout;
