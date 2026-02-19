import type { StatsData } from '../types'
import '../styles/InventoryPage.css'

type InventoryPageProps = {
  ingredients: string[]
  potions: string[]
  stats: StatsData | null
}

const SLOT_COUNT = 12

export function InventoryPage({ ingredients, potions, stats }: InventoryPageProps) {
  const getRarityColor = (name: string) => {
    const lower = name.toLowerCase()
    if (lower.includes('legendary') || lower.includes('dragon')) return '#ff9800'
    if (lower.includes('invisibility') || lower.includes('power') || lower.includes('phoenix')) return '#9c27b0'
    if (lower.includes('healing') || lower.includes('energy') || lower.includes('mana')) return '#2196f3'
    if (lower.includes('fire') || lower.includes('frost') || lower.includes('thunder')) return '#e91e63'
    return '#4caf50'
  }

  return (
    <div className="inventory-page">
      <div className="inv-header">
        <h1 className="inv-title">🎒 Inventory Vault</h1>
        <p className="inv-subtitle">Your collection of reagents, potions, and vital statistics</p>
      </div>

      <div className="inv-layout">
        {/* Potions Section */}
        <div className="inv-section">
          <div className="inv-section-header">
            <span className="inv-sec-icon">⚗️</span>
            <h2>Crafted Potions</h2>
            <span className="inv-sec-count">{potions.length}</span>
          </div>
          <div className="inv-grid">
            {potions.map((p, i) => (
              <div
                key={`p-${p}-${i}`}
                className="inv-slot filled"
                style={{ '--rarity-color': getRarityColor(p) } as React.CSSProperties}
              >
                <div className="slot-glow" />
                <div className="slot-icon">🧪</div>
                <div className="slot-label">{p}</div>
              </div>
            ))}
            {Array.from({ length: Math.max(0, SLOT_COUNT - potions.length) }).map((_, i) => (
              <div key={`ep-${i}`} className="inv-slot empty">
                <div className="slot-icon empty-icon">✦</div>
              </div>
            ))}
          </div>
        </div>

        {/* Ingredients Section */}
        <div className="inv-section">
          <div className="inv-section-header">
            <span className="inv-sec-icon">🌿</span>
            <h2>Magical Reagents</h2>
            <span className="inv-sec-count">{ingredients.length}</span>
          </div>
          <div className="inv-grid">
            {ingredients.map((item, i) => (
              <div
                key={`i-${item}-${i}`}
                className="inv-slot filled ingredient-slot"
                style={{ '--rarity-color': '#4caf50' } as React.CSSProperties}
              >
                <div className="slot-glow" />
                <div className="slot-icon">🌱</div>
                <div className="slot-label">{item}</div>
              </div>
            ))}
            {Array.from({ length: Math.max(0, SLOT_COUNT - ingredients.length) }).map((_, i) => (
              <div key={`ei-${i}`} className="inv-slot empty">
                <div className="slot-icon empty-icon">✦</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="inv-section stats-section">
          <div className="inv-section-header">
            <span className="inv-sec-icon">📊</span>
            <h2>Hero Statistics</h2>
          </div>
          <div className="stat-bars">
            <div className="stat-bar-row">
              <span className="stat-bar-label">🐉 Monsters Defeated</span>
              <strong className="stat-bar-value">{stats?.defeatedMonsters ?? 0}</strong>
            </div>
            <div className="stat-bar-row">
              <span className="stat-bar-label">⚗️ Potions Brewed</span>
              <strong className="stat-bar-value">{stats?.potionsCount ?? potions.length}</strong>
            </div>
            <div className="stat-bar-row">
              <span className="stat-bar-label">💰 Gold Earned</span>
              <strong className="stat-bar-value">{stats?.credits ?? 0}</strong>
            </div>
            <div className="stat-bar-row">
              <span className="stat-bar-label">❤️ Health Points</span>
              <strong className="stat-bar-value">{stats?.health ?? 0}</strong>
            </div>
            <div className="stat-bar-row">
              <span className="stat-bar-label">⭐ Experience</span>
              <strong className="stat-bar-value">{stats?.experience ?? 0}</strong>
            </div>
            <div className="stat-bar-row">
              <span className="stat-bar-label">🎮 Game Level</span>
              <strong className="stat-bar-value">{stats?.gameLevel ?? 1}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
