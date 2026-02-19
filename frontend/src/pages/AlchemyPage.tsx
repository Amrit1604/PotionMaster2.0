import { useState } from 'react'
import '../styles/AlchemyPage.css'

const PARTICLE_STYLES = Array.from({ length: 25 }).map((_, i) => ({
  left: `${(i * 17 + 7) % 100}%`,
  animationDelay: `${(i * 0.2) % 5}s`,
  animationDuration: `${3 + (i * 0.16) % 4}s`,
}))

type AlchemyPageProps = {
  ingredients: string[]
  potions: string[]
  actionStatus: string
  onCraft: () => void
}

export function AlchemyPage({ ingredients, potions, actionStatus, onCraft }: AlchemyPageProps) {
  const [brewing, setBrewing] = useState(false)
  const [selectedIngredients, setSelectedIngredients] = useState<number[]>([])

  const handleBrew = () => {
    setBrewing(true)
    onCraft()
    setTimeout(() => setBrewing(false), 2000)
  }

  const toggleIngredient = (index: number) => {
    setSelectedIngredients(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : prev.length < 3 ? [...prev, index] : prev
    )
  }

  return (
    <div className="alchemy-page">
      {/* Floating particles */}
      <div className="alchemy-particles">
        {PARTICLE_STYLES.map((style, i) => (
          <div key={i} className="alch-particle" style={style} />
        ))}
      </div>

      <div className="alchemy-header">
        <h1 className="alchemy-title">⚗️ Alchemy Laboratory</h1>
        <p className="alchemy-subtitle">Combine magical reagents to create powerful elixirs</p>
      </div>

      <div className="alchemy-layout">
        {/* Ingredients Panel */}
        <div className="alchemy-panel ingredients-panel">
          <div className="panel-title-bar">
            <span className="panel-icon">🌿</span>
            <h2>Reagent Collection</h2>
            <span className="panel-count">{ingredients.length}</span>
          </div>
          <div className="ingredients-grid">
            {ingredients.length > 0 ? ingredients.map((item, i) => (
              <div
                key={`${item}-${i}`}
                className={`ingredient-card ${selectedIngredients.includes(i) ? 'selected' : ''}`}
                onClick={() => toggleIngredient(i)}
              >
                <div className="ingredient-glow" />
                <div className="ingredient-icon">🧪</div>
                <div className="ingredient-name">{item}</div>
                {selectedIngredients.includes(i) && (
                  <div className="ingredient-badge">✓</div>
                )}
              </div>
            )) : (
              <div className="empty-state">
                <div className="empty-icon">🚫</div>
                <p>No ingredients yet</p>
                <p className="empty-hint">Defeat monsters to earn ingredients!</p>
              </div>
            )}
          </div>
        </div>

        {/* Cauldron Center */}
        <div className="cauldron-section">
          <div className={`cauldron ${brewing ? 'brewing' : ''}`}>
            <div className="cauldron-body">
              <div className="cauldron-liquid">
                <div className="bubble b1" />
                <div className="bubble b2" />
                <div className="bubble b3" />
                <div className="bubble b4" />
                <div className="bubble b5" />
              </div>
              <div className="cauldron-steam">
                <div className="steam s1" />
                <div className="steam s2" />
                <div className="steam s3" />
              </div>
            </div>
            <div className="cauldron-glow" />
          </div>

          <button
            className={`brew-button ${brewing ? 'brewing' : ''}`}
            onClick={handleBrew}
            disabled={brewing || ingredients.length < 2}
          >
            <span className="brew-text">
              {brewing ? '✨ Brewing...' : '⚗️ BREW POTION'}
            </span>
            <div className="brew-shine" />
          </button>

          {actionStatus && (
            <div className={`brew-status ${actionStatus.toLowerCase().includes('success') ? 'success' : ''}`}>
              {actionStatus}
            </div>
          )}
        </div>

        {/* Potions Panel */}
        <div className="alchemy-panel potions-panel">
          <div className="panel-title-bar">
            <span className="panel-icon">⚗️</span>
            <h2>Potion Storage</h2>
            <span className="panel-count">{potions.length}</span>
          </div>
          <div className="potions-grid">
            {potions.length > 0 ? potions.map((potion, i) => (
              <div key={`${potion}-${i}`} className="potion-card">
                <div className="potion-glow" />
                <div className="potion-bottle">🧪</div>
                <div className="potion-name">{potion}</div>
                <div className="potion-rarity">Crafted</div>
              </div>
            )) : (
              <div className="empty-state">
                <div className="empty-icon">🚫</div>
                <p>No potions brewed yet</p>
                <p className="empty-hint">Mix ingredients to craft!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
