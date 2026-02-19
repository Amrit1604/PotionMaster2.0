import type { Profile, StatItem } from '../types'
import '../styles/ProfilePage.css'

type ProfilePageProps = {
  profile: Profile | null
  stats: StatItem[]
  loginForm: { username: string; password: string }
  registerForm: { username: string; password: string }
  loading: boolean
  error: string
  authStatus: string
  sessionExpiresAt: number | null
  onLoginChange: (field: 'username' | 'password', value: string) => void
  onRegisterChange: (field: 'username' | 'password', value: string) => void
  onLogin: () => void
  onRegister: () => void
  onLogout: () => void
}

const STAT_ICONS: Record<string, { icon: string; cls: string }> = {
  'Level': { icon: '⭐', cls: 'level' },
  'Health': { icon: '❤️', cls: 'health' },
  'XP': { icon: '✨', cls: 'xp' },
  'Credits': { icon: '💰', cls: 'gold' },
  'Game Level': { icon: '🎮', cls: 'level' },
  'Rank': { icon: '👑', cls: 'level' },
}

export function ProfilePage({
  profile, stats, loginForm, registerForm, loading, error, authStatus,
  sessionExpiresAt, onLoginChange, onRegisterChange, onLogin, onRegister, onLogout,
}: ProfilePageProps) {
  const expiresLabel = sessionExpiresAt
    ? new Date(sessionExpiresAt).toLocaleString()
    : 'No session active.'

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1 className="profile-title">👤 Adventurer Profile</h1>
        <p className="profile-subtitle">Manage your account and track your journey</p>
      </div>

      <div className="profile-layout">
        {/* Character Card */}
        <div className="prof-panel">
          <div className="prof-panel-header">
            <span className="panel-icon">🧙</span>
            <h2>Character</h2>
          </div>
          <div className="character-card">
            <div className="char-avatar-frame">
              <div className="char-avatar">🧙</div>
              <div className="char-avatar-ring" />
            </div>
            <div className="char-username">{profile?.username || 'Unknown Hero'}</div>
            <div className="char-rank">{profile?.rank || 'Novice'}</div>
            <div className="char-tier">
              Tier: <strong>{profile?.tier || 'Bronze'}</strong>
            </div>
          </div>

          {profile && (
            <button className="prof-logout-btn" onClick={onLogout}>
              🚪 Logout
            </button>
          )}
        </div>

        {/* Stats Panel */}
        <div className="prof-panel">
          <div className="prof-panel-header">
            <span className="panel-icon">📊</span>
            <h2>Hero Statistics</h2>
          </div>

          {stats.map((stat) => {
            const cfg = STAT_ICONS[stat.label] || { icon: '📋', cls: 'level' }
            const numVal = typeof stat.value === 'number' ? stat.value : 0
            const maxVal = stat.label === 'Health' ? 200 : stat.label === 'XP' ? 1000 : stat.label === 'Credits' ? 500 : 100
            const pct = typeof stat.value === 'number' ? Math.min(100, (numVal / maxVal) * 100) : 0

            return (
              <div key={stat.label} className="stat-row">
                <div className="stat-icon">{cfg.icon}</div>
                <div className="stat-info">
                  <div className="stat-label">
                    <span>{stat.label}</span>
                    <span className="stat-value">{stat.value}</span>
                  </div>
                  {typeof stat.value === 'number' && (
                    <div className="stat-bar-track">
                      <div className={`stat-bar-fill ${cfg.cls}`} style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {/* Session info */}
          <div className="session-info">
            <div className="session-row">
              <span>Active Hero</span>
              <strong>{profile ? profile.username : 'None'}</strong>
            </div>
            <div className="session-row">
              <span>Session Expires</span>
              <strong>{expiresLabel}</strong>
            </div>
          </div>
          {authStatus && <div className="prof-auth-status">{authStatus}</div>}
        </div>

        {/* Auth Section */}
        <div className="prof-auth-section">
          {error && <div className="prof-error">{error}</div>}
          <div className="prof-auth-grid">
            {/* Login */}
            <div className="prof-auth-card">
              <h3>🔑 Login</h3>
              <input
                className="prof-input"
                value={loginForm.username}
                onChange={(e) => onLoginChange('username', e.target.value)}
                placeholder="Enter your hero name"
              />
              <input
                className="prof-input"
                type="password"
                value={loginForm.password}
                onChange={(e) => onLoginChange('password', e.target.value)}
                placeholder="••••••••"
              />
              <button className="prof-submit-btn" onClick={onLogin} disabled={loading}>
                {loading ? '⏳ Entering...' : '⚔️ Enter the Realm'}
              </button>
            </div>

            {/* Register */}
            <div className="prof-auth-card">
              <h3>✨ Create New Hero</h3>
              <input
                className="prof-input"
                value={registerForm.username}
                onChange={(e) => onRegisterChange('username', e.target.value)}
                placeholder="Pick your hero name"
              />
              <input
                className="prof-input"
                type="password"
                value={registerForm.password}
                onChange={(e) => onRegisterChange('password', e.target.value)}
                placeholder="Choose a strong password"
              />
              <button className="prof-submit-btn" onClick={onRegister} disabled={loading}>
                {loading ? '🔨 Forging...' : '🎉 Begin Adventure'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
