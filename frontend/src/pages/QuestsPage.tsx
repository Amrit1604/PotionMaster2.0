import type { QuestData, QuestInfo } from '../types'
import '../styles/QuestsPage.css'

type QuestsPageProps = {
  quests: QuestData
  available: QuestInfo[]
  questStatus: string
  onAccept: () => void
  onComplete: () => void
}

const QUEST_TYPE_ICONS: Record<string, string> = {
  combat: '⚔️',
  brewing: '⚗️',
  collection: '🎒',
  exploration: '🗺️',
}

export function QuestsPage({ quests, available, questStatus, onAccept, onComplete }: QuestsPageProps) {
  const getQuestType = (quest: QuestInfo | string) => {
    const text = typeof quest === 'string' ? quest.toLowerCase() : (quest.type || quest.name).toLowerCase()
    if (text.includes('combat') || text.includes('fight') || text.includes('slay') || text.includes('defeat')) return 'combat'
    if (text.includes('brew') || text.includes('potion') || text.includes('craft')) return 'brewing'
    if (text.includes('collect') || text.includes('gather') || text.includes('find')) return 'collection'
    return 'exploration'
  }

  return (
    <div className="quests-page">
      <div className="quests-header">
        <h1 className="quests-title">📜 Quest Board</h1>
        <p className="quests-subtitle">Accept missions, complete objectives, and claim epic rewards</p>
      </div>

      <div className="quests-layout">
        {/* Active Quests */}
        <div className="quest-column">
          <div className="quest-col-header">
            <span className="col-icon">⚔️</span>
            <h2>Active Quests</h2>
            <span className="col-count">{quests.active.length}</span>
          </div>
          {quests.active.length > 0 ? quests.active.map((quest, i) => {
            const qType = getQuestType(quest)
            return (
              <div key={`a-${quest}-${i}`} className="quest-card active-quest">
                <div className="quest-card-glow" />
                <span className={`quest-type-badge ${qType}`}>
                  {QUEST_TYPE_ICONS[qType] || '📋'} {qType}
                </span>
                <div className="quest-card-name">{quest}</div>
                <div className="quest-card-desc">Objective in progress...</div>
              </div>
            )
          }) : (
            <div className="quest-empty">
              <div className="quest-empty-icon">📋</div>
              <p>No active quests</p>
            </div>
          )}
        </div>

        {/* Available Quests */}
        <div className="quest-column">
          <div className="quest-col-header">
            <span className="col-icon">✨</span>
            <h2>Available Missions</h2>
            <span className="col-count">{available.length}</span>
          </div>
          {available.length > 0 ? available.map((quest) => {
            const qType = getQuestType(quest)
            return (
              <div key={quest.id} className="quest-card">
                <div className="quest-card-glow" />
                <span className={`quest-type-badge ${qType}`}>
                  {QUEST_TYPE_ICONS[qType] || '📋'} {qType}
                </span>
                <div className="quest-card-name">{quest.name}</div>
                {quest.description && (
                  <div className="quest-card-desc">{quest.description}</div>
                )}
                {quest.reward && (
                  <div className="quest-card-reward">
                    <span>🎁 {quest.reward}</span>
                  </div>
                )}
              </div>
            )
          }) : (
            <div className="quest-empty">
              <div className="quest-empty-icon">✨</div>
              <p>No new quests available</p>
            </div>
          )}

          <div className="quest-actions">
            <button className="quest-action-btn accept-btn" onClick={onAccept}>
              ✅ Accept Mission
            </button>
            <button className="quest-action-btn claim-btn" onClick={onComplete}>
              🎉 Claim Reward
            </button>
          </div>
        </div>

        {/* Completed Quests */}
        <div className="quest-column">
          <div className="quest-col-header">
            <span className="col-icon">🏆</span>
            <h2>Completed</h2>
            <span className="col-count">{quests.completed.length}</span>
          </div>
          {quests.completed.length > 0 ? quests.completed.map((quest, i) => (
            <div key={`c-${quest}-${i}`} className="quest-card completed-quest">
              <div className="quest-card-glow" />
              <div className="quest-card-name">{quest}</div>
            </div>
          )) : (
            <div className="quest-empty">
              <div className="quest-empty-icon">🏆</div>
              <p>No completed quests</p>
            </div>
          )}
        </div>
      </div>

      {questStatus && (
        <div className="quest-status">{questStatus}</div>
      )}
    </div>
  )
}
