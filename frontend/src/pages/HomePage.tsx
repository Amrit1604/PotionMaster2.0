import cityBg from '../assets/city.png'
import type { CombatSummary, QuestData, QuestInfo, StatItem } from '../types'

type HomePageProps = {
  displayName: string
  rankLabel: string
  tierLabel: string
  apiStatus: string
  stats: StatItem[]
  quests: QuestData
  availableQuests: QuestInfo[]
  potions: string[]
  combatSummary: CombatSummary | null
  questStatus: string
  combatStatus: string
  onCraft: () => void
  onCombat: () => void
  onAcceptQuest: () => void
  onCompleteQuest: () => void
}

export function HomePage({
  displayName,
  rankLabel,
  tierLabel,
  stats,
  quests,
  availableQuests,
  potions,
  combatSummary,
  onCraft,
  onCombat,
  onAcceptQuest,
}: HomePageProps) {
  return (
    <div className="town-hub" style={{ backgroundImage: `url(${cityBg})` }}>
      {/* Top HUD Bar */}
      <div className="town-hud">
        <div className="town-hud-left">
          <div className="hero-avatar">🧙</div>
          <div className="hero-info">
            <h3>{displayName}</h3>
            <div className="hero-rank">{rankLabel} • {tierLabel}</div>
          </div>
        </div>
        <div className="town-hud-center">
          {stats.slice(0, 3).map((stat) => (
            <div key={stat.label} className="stat-pill">
              <span>{stat.label.includes('Health') ? '❤️' : stat.label.includes('Gold') ? '💰' : '⭐'}</span>
              <strong>{stat.value}</strong>
            </div>
          ))}
        </div>
        <div className="town-hud-right">
          <button className="hud-btn hud-btn-primary" onClick={onCraft}>⚗️ Alchemy</button>
          <button className="hud-btn hud-btn-quest" onClick={onAcceptQuest}>📜 Quests</button>
        </div>
      </div>

      {/* Main Content */}
      <div className="town-main">
        <div className="town-title">
          <h1>🏰 Mystwood Town</h1>
          <p>Welcome, Master Alchemist</p>
        </div>

        <div className="town-locations">
          {/* Alchemy Lab */}
          <div className="location-card" onClick={onCraft}>
            <div className="location-icon">⚗️</div>
            <h3>Alchemy Laboratory</h3>
            <p>Brew powerful potions and elixirs</p>
            <div className="location-status">
              {potions.length} Potions Ready
            </div>
          </div>

          {/* Quest Board */}
          <div className="location-card" onClick={onAcceptQuest}>
            <div className="location-icon">📜</div>
            <h3>Quest Board</h3>
            <p>Accept quests and earn rewards</p>
            <div className="location-status">
              {quests.active.length} Active • {availableQuests.length} Available
            </div>
          </div>

          {/* Combat Arena */}
          <div className="location-card" onClick={onCombat}>
            <div className="location-icon">⚔️</div>
            <h3>Combat Arena</h3>
            <p>Battle monsters and prove your worth</p>
            <div className="location-status">
              {combatSummary?.defeatedMonsters ?? 0} Monsters Defeated
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* OLD LAYOUT PRESERVED BELOW IF NEEDED
export function HomePageOld({
  displayName,
  rankLabel,
  tierLabel,
  apiStatus,
  stats,
  quests,
  availableQuests,
  potions,
  combatSummary,
  questStatus,
  combatStatus,
  onCraft,
  onCombat,
  onAcceptQuest,
  onCompleteQuest,
}: HomePageProps) {
  return (
    <section className="zone-grid-old">
      <div className="zone-left">
        <article className="card hud-card">
          <div className="panel-header">
            <div>
              <h4>🏰 Guild Hall</h4>
              <span>{apiStatus}</span>
            </div>
            <div className="panel-chip">{rankLabel}</div>
          </div>
          <div className="stack">
            <span>🧙 Adventurer: {displayName}</span>
            <span>⚔️ Realm: {tierLabel}</span>
            <span>🔗 Connection: {apiStatus}</span>
          </div>
          <div className="panel-actions">
            <button className="primary" onClick={onCraft}>
              ⚗️ Brew Potion
            </button>
            <button className="ghost">🗺️ Explore Dungeon</button>
          </div>
        </article>

        <article className="card hud-card">
          <h4>📜 Quest Board</h4>
          <div className="stack">
            {(quests.active.length ? quests.active : ['No active quests. Visit the quest board!']).map((quest) => (
              <span key={quest}>⚔️ {quest}</span>
            ))}
          </div>
          <div className="stack">
            {(availableQuests.length ? availableQuests : [{ id: 'none', name: 'No new quests available' }]).map(
              (quest) => (
                <span key={quest.id}>✨ {quest.name}</span>
              ),
            )}
          </div>
          <div className="panel-actions">
            <button className="secondary" onClick={onAcceptQuest}>
              ✅ Accept Quest
            </button>
            <button className="ghost" onClick={onCompleteQuest}>
              🎉 Claim Reward
            </button>
          </div>
          {questStatus && <div className="muted">{questStatus}</div>}
        </article>
      </div>

      <div className="zone-center">
        <article className="card hud-hero">
          <div className="hud-title">🗡️ Master Alchemist</div>
          <h2>Welcome to Your Quest</h2>
          <p>
            ⚗️ The ancient cauldron bubbles with mystical energy. Craft powerful potions, 
            battle fearsome monsters, and climb the ranks of the Alchemist Guild!
          </p>
          <div className="panel-stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="card hud-card">
          <h4>🎒 Quick Potions</h4>
          <div className="hotbar">
            {(potions.length ? potions : ['No potions crafted']).map((potion) => (
              <div key={potion} className="hotbar-item">
                ⚗️ {potion}
              </div>
            ))}
          </div>
          <button className="secondary" onClick={onCombat}>
            ⚔️ Enter Battle
          </button>
          {combatStatus && <div className="muted">{combatStatus}</div>}
        </article>
      </div>

      <div className="zone-right">
        <article className="card hud-card">
          <h4>🗺️ Realm Map</h4>
          <div className="mini-map">
            <div className="map-pulse" />
          </div>
          <div className="muted">🏆 Monsters Defeated: {combatSummary?.defeatedMonsters ?? 0}</div>
        </article>

        <article className="card hud-card">
          <h4>📖 Battle Journal</h4>
          <div className="stack">
            <span>{combatStatus || '⚔️ No battles recorded yet.'}</span>
            <span>{questStatus || '📜 Quest journal is empty.'}</span>
          </div>
        </article>

        <article className="card hud-card">
          <h4>⚗️ Potion Vault</h4>
          <div className="stack">
            {(potions.length ? potions : ['Empty vault - craft potions first!']).map((potion) => (
              <span key={potion}>🧪 {potion}</span>
            ))}
          </div>
        </article>
      </div>
    </section>
  )
}
*/
