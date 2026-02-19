import { useState } from 'react'
import type { CombatSummary } from '../types'
import '../styles/CombatPage.css'

type CombatPageProps = {
  combatSummary: CombatSummary | null
  potions: string[]
  combatStatus: string
  onCombat: () => void
}

const MONSTERS = ['🐉', '🦇', '🕷️', '👹', '💀', '🐺', '🦎', '👻']
const MONSTER_NAMES = ['Dragon Whelp', 'Vampire Bat', 'Cave Spider', 'Goblin Brute', 'Risen Skeleton', 'Dire Wolf', 'Basilisk Hatchling', 'Wraith']

export function CombatPage({ combatSummary, potions, combatStatus, onCombat }: CombatPageProps) {
  const [attacking, setAttacking] = useState(false)
  const [selectedPotion, setSelectedPotion] = useState(0)

  const monsterIdx = (combatSummary?.defeatedMonsters ?? 0) % MONSTERS.length

  const handleAttack = () => {
    setAttacking(true)
    onCombat()
    setTimeout(() => setAttacking(false), 1500)
  }

  const hp = combatSummary?.health ?? 100
  const hpPercent = Math.min(100, Math.max(0, hp))

  return (
    <div className={`combat-page ${attacking ? 'screen-shake' : ''}`}>
      {/* Arena dust particles */}
      <div className="combat-arena-bg">
        <div className="arena-dust d1" />
        <div className="arena-dust d2" />
        <div className="arena-dust d3" />
      </div>

      <div className="combat-header">
        <h1 className="combat-title">⚔️ Battle Arena</h1>
        <p className="combat-subtitle">Face dangerous creatures and prove your might!</p>
      </div>

      <div className="arena-layout">
        {/* Player Side */}
        <div className="arena-fighter player-side">
          <div className="fighter-frame">
            <div className="fighter-avatar">🧙</div>
            <div className="fighter-aura player-aura" />
          </div>
          <div className="fighter-name">Adventurer</div>
          <div className="fighter-bars">
            <div className="bar-row">
              <span className="bar-label">❤️ HP</span>
              <div className="health-bar">
                <div className="health-fill player-hp" style={{ width: `${hpPercent}%` }} />
                <span className="bar-text">{hp}</span>
              </div>
            </div>
            <div className="bar-row">
              <span className="bar-label">⭐ LVL</span>
              <div className="gold-display">{combatSummary?.gameLevel ?? 1}</div>
            </div>
            <div className="bar-row">
              <span className="bar-label">💰 Gold</span>
              <div className="gold-display">{combatSummary?.credits ?? 0}</div>
            </div>
          </div>
        </div>

        {/* VS Badge */}
        <div className="vs-badge">
          <div className="vs-glow" />
          <span>VS</span>
        </div>

        {/* Monster Side */}
        <div className="arena-fighter monster-side">
          <div className={`fighter-frame ${attacking ? 'hit-flash' : ''}`}>
            <div className="fighter-avatar monster-avatar">{MONSTERS[monsterIdx]}</div>
            <div className="fighter-aura monster-aura" />
          </div>
          <div className="fighter-name">{MONSTER_NAMES[monsterIdx]}</div>
          <div className="fighter-bars">
            <div className="bar-row">
              <span className="bar-label">💀 Kills</span>
              <div className="gold-display">{combatSummary?.defeatedMonsters ?? 0}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Potion Belt */}
      <div className="potion-belt">
        <div className="belt-title">⚗️ Select Battle Potion</div>
        <div className="belt-items">
          {potions.length > 0 ? potions.map((potion, i) => (
            <div
              key={`${potion}-${i}`}
              className={`belt-slot ${selectedPotion === i ? 'active' : ''}`}
              onClick={() => setSelectedPotion(i)}
            >
              <div className="slot-glow" />
              <span className="slot-icon">🧪</span>
              <span className="slot-name">{potion}</span>
            </div>
          )) : (
            <div className="belt-empty">No potions available — craft some first!</div>
          )}
        </div>
      </div>

      {/* Attack Button */}
      <div className="attack-section">
        <button
          className={`attack-button ${attacking ? 'attacking' : ''}`}
          onClick={handleAttack}
          disabled={attacking || potions.length === 0}
        >
          <span className="attack-text">
            {attacking ? '💥 ATTACKING...' : '⚔️ ATTACK!'}
          </span>
          <div className="attack-shine" />
        </button>
      </div>

      {/* Battle Result */}
      {combatStatus && (
        <div className={`battle-result ${
          combatStatus.toLowerCase().includes('victory') || combatStatus.includes('🏆') ? 'victory' :
          combatStatus.toLowerCase().includes('lost') || combatStatus.toLowerCase().includes('defeat') ? 'defeat' : ''
        }`}>
          <div className="result-glow" />
          <div className="result-text">{combatStatus}</div>
        </div>
      )}
    </div>
  )
}
