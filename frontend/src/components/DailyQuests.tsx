import { useState, useEffect } from 'react';
import '../styles/DailyQuests.css';

interface DailyQuest {
  id: string;
  title: string;
  description: string;
  progress: number;
  goal: number;
  reward: {
    xp: number;
    gold?: number;
    item?: string;
  };
  completed: boolean;
}

interface DailyQuestsProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestComplete?: (questId: string) => void;
}

export const DailyQuests: React.FC<DailyQuestsProps> = ({ isOpen, onClose, onQuestComplete }) => {
  const [quests, setQuests] = useState<DailyQuest[]>([
    {
      id: 'daily_craft_3',
      title: '⚗️ Daily Brewing',
      description: 'Craft 3 potions of any type',
      progress: 0,
      goal: 3,
      reward: { xp: 100, gold: 50 },
      completed: false,
    },
    {
      id: 'daily_combat_5',
      title: '⚔️ Monster Hunt',
      description: 'Defeat 5 monsters in combat',
      progress: 0,
      goal: 5,
      reward: { xp: 150, gold: 75 },
      completed: false,
    },
    {
      id: 'daily_collect_10',
      title: '🌿 Ingredient Gathering',
      description: 'Collect 10 ingredients',
      progress: 0,
      goal: 10,
      reward: { xp: 80, item: 'Rare Herb' },
      completed: false,
    },
  ]);

  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      const diff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleClaimReward = (questId: string) => {
    setQuests(prev => prev.map(q => 
      q.id === questId ? { ...q, completed: true } : q
    ));
    onQuestComplete?.(questId);
  };

  if (!isOpen) return null;

  const completedCount = quests.filter(q => q.completed).length;
  const totalRewardXP = quests.reduce((sum, q) => sum + q.reward.xp, 0);

  return (
    <>
      <div className="daily-overlay" onClick={onClose}></div>
      <div className="daily-quests-window">
        <div className="daily-header">
          <div className="daily-header-content">
            <div className="daily-title">
              📅 DAILY QUESTS
              <div className="daily-subtitle">Complete before reset!</div>
            </div>
            <div className="daily-timer">
              <div className="timer-label">RESETS IN</div>
              <div className="timer-value">{timeRemaining}</div>
            </div>
          </div>
          <button className="daily-close" onClick={onClose}>×</button>
        </div>

        <div className="daily-progress-summary">
          <div className="summary-item">
            <div className="summary-label">Completed</div>
            <div className="summary-value">{completedCount} / {quests.length}</div>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-item">
            <div className="summary-label">Total Rewards</div>
            <div className="summary-value">+{totalRewardXP} XP</div>
          </div>
        </div>

        <div className="daily-quests-list">
          {quests.map(quest => {
            const progressPercent = (quest.progress / quest.goal) * 100;
            const isReady = quest.progress >= quest.goal && !quest.completed;

            return (
              <div key={quest.id} className={`daily-quest-card ${quest.completed ? 'completed' : ''} ${isReady ? 'ready' : ''}`}>
                <div className="quest-glow"></div>
                
                <div className="quest-header">
                  <div className="quest-title">{quest.title}</div>
                  {quest.completed && <div className="quest-badge">✓ DONE</div>}
                  {isReady && <div className="quest-badge ready">! READY</div>}
                </div>

                <div className="quest-description">{quest.description}</div>

                <div className="quest-progress-section">
                  <div className="progress-label">
                    <span>Progress</span>
                    <span className="progress-numbers">{quest.progress} / {quest.goal}</span>
                  </div>
                  <div className="quest-progress-bar">
                    <div 
                      className="quest-progress-fill"
                      style={{ width: `${Math.min(progressPercent, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="quest-rewards">
                  <div className="rewards-label">REWARDS:</div>
                  <div className="rewards-list">
                    <span className="reward-item">✨ +{quest.reward.xp} XP</span>
                    {quest.reward.gold && <span className="reward-item">💰 +{quest.reward.gold} Gold</span>}
                    {quest.reward.item && <span className="reward-item">📦 {quest.reward.item}</span>}
                  </div>
                </div>

                {isReady && (
                  <button 
                    className="claim-button"
                    onClick={() => handleClaimReward(quest.id)}
                  >
                    CLAIM REWARD
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {completedCount === quests.length && (
          <div className="all-complete-banner">
            🎉 ALL DAILY QUESTS COMPLETED! 🎉
          </div>
        )}
      </div>
    </>
  );
};
