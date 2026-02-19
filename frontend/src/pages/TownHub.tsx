import { useNavigate } from 'react-router-dom'
import type { Profile } from '../types'
import '../styles/TownHub.css'

const TOWN_PARTICLE_STYLES = Array.from({ length: 20 }).map((_, i) => ({
  left: `${(i * 19 + 3) % 100}%`,
  animationDelay: `${(i * 0.3) % 6}s`,
  animationDuration: `${4 + (i * 0.2) % 4}s`,
}))

type TownHubProps = {
  profile: Profile | null
  potions: string[]
  ingredients: string[]
  onLogout: () => void
  onCraft: () => void
  onOpenStatus?: () => void
  onOpenDailyQuests?: () => void
}

export function TownHub({ profile, potions, ingredients, onLogout, onCraft, onOpenStatus, onOpenDailyQuests }: TownHubProps) {
  const navigate = useNavigate()

  return (
    <div className="town-hub">
      {/* Ambient floating particles */}
      <div className="town-particles">
        {TOWN_PARTICLE_STYLES.map((style, i) => (
          <div key={i} className="town-particle" style={style} />
        ))}
      </div>

      {/* Top HUD Bar */}
      <div className="town-hud">
        <div className="town-hud-left">
          <div className="hero-avatar">🧙</div>
          <div className="hero-info">
            <h3>{profile?.username || 'Wandering Hero'}</h3>
            <span className="hero-rank">{profile?.rank || 'Novice'}</span>
          </div>
        </div>

        <div className="town-hud-center">
          <div className="stat-pill">
            <span>⭐</span>
            <strong>{profile?.level || 1}</strong>
          </div>
          <div className="stat-pill">
            <span>❤️</span>
            <strong>{profile?.health || 100}</strong>
          </div>
          <div className="stat-pill">
            <span>💰</span>
            <strong>{profile?.credits || 0}</strong>
          </div>
          <div className="stat-pill">
            <span>⚗️</span>
            <strong>{potions.length}</strong>
          </div>
        </div>

        <div className="town-hud-right">
          {onOpenStatus && (
            <button className="hud-btn hud-btn-primary" onClick={onOpenStatus}>
              📊 Status
            </button>
          )}
          {onOpenDailyQuests && (
            <button className="hud-btn hud-btn-quest" onClick={onOpenDailyQuests}>
              📅 Daily
            </button>
          )}
          <button className="hud-btn" onClick={onLogout}>
            🚪 Leave
          </button>
        </div>
      </div>

      {/* Main Town Area */}
      <div className="town-main">
        <div className="town-title">
          <h1>🏰 Mystwood Town</h1>
          <p>Choose your destination, adventurer...</p>
        </div>

        <div className="town-locations">
          {/* Alchemy Lab */}
          <div className="location-card" onClick={() => navigate('/alchemy')}>
            <div className="location-icon">⚗️</div>
            <h3>Alchemy Laboratory</h3>
            <p>Brew powerful potions & elixirs</p>
            <div className="location-stats">
              <span>🧪 {potions.length} Potions</span>
              <span>🌿 {ingredients.length} Reagents</span>
            </div>
            <button className="location-btn">Enter Lab →</button>
          </div>

          {/* Combat Arena */}
          <div className="location-card" onClick={() => navigate('/combat')}>
            <div className="location-icon">⚔️</div>
            <h3>Battle Arena</h3>
            <p>Fight monsters & earn rewards</p>
            <div className="location-stats">
              <span>🏆 LVL {profile?.gameLevel || 1}</span>
              <span>🐉 Fight!</span>
            </div>
            <button className="location-btn danger">Enter Arena →</button>
          </div>

          {/* Quest Board */}
          <div className="location-card" onClick={() => navigate('/quests')}>
            <div className="location-icon">📜</div>
            <h3>Quest Board</h3>
            <p>Accept missions & earn gold</p>
            <div className="location-stats">
              <span>📋 Active Quests</span>
              <span>✨ Rewards</span>
            </div>
            <button className="location-btn">View Quests →</button>
          </div>

          {/* Inventory */}
          <div className="location-card" onClick={() => navigate('/inventory')}>
            <div className="location-icon">🎒</div>
            <h3>Inventory Vault</h3>
            <p>Manage items & equipment</p>
            <div className="location-stats">
              <span>⚗️ {potions.length}</span>
              <span>🌿 {ingredients.length}</span>
            </div>
            <button className="location-btn">Open Vault →</button>
          </div>

          {/* Profile */}
          <div className="location-card" onClick={() => navigate('/profile')}>
            <div className="location-icon">👤</div>
            <h3>Hero Profile</h3>
            <p>View stats & achievements</p>
            <div className="location-stats">
              <span>⭐ Level {profile?.level || 1}</span>
              <span>📊 Stats</span>
            </div>
            <button className="location-btn">View Profile →</button>
          </div>

          {/* Quick Craft */}
          <div className="location-card quick-action" onClick={onCraft}>
            <div className="location-icon">✨</div>
            <h3>Quick Brew</h3>
            <p>Instant potion crafting</p>
            <button className="location-btn primary">⚗️ Brew Now</button>
          </div>
        </div>
      </div>

      {/* Bottom Info Bar */}
      <div className="town-footer">
        <span>💡 Tip: Visit the Alchemy Lab to craft powerful potions!</span>
      </div>
    </div>
  )
}
