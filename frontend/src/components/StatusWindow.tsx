import { useState } from 'react';
import '../styles/StatusWindow.css';

interface StatusWindowProps {
  profile: {
    username: string;
    level: number;
    xp: number;
    nextLevelXP: number;
    rank?: string;
    title?: string;
  };
  stats?: {
    health: number;
    maxHealth: number;
    mana: number;
    maxMana: number;
    strength: number;
    intelligence: number;
    agility: number;
    luck: number;
  };
  isOpen: boolean;
  onClose: () => void;
}

export const StatusWindow: React.FC<StatusWindowProps> = ({ profile, stats, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'titles' | 'skills'>('stats');

  if (!isOpen) return null;

  const defaultStats = stats || {
    health: 100,
    maxHealth: 100,
    mana: 50,
    maxMana: 50,
    strength: 10 + Math.floor(profile.level / 2),
    intelligence: 15 + Math.floor(profile.level / 2),
    agility: 8 + Math.floor(profile.level / 3),
    luck: 5 + Math.floor(profile.level / 4),
  };

  const xpPercentage = (profile.xp / profile.nextLevelXP) * 100;
  const hpPercentage = (defaultStats.health / defaultStats.maxHealth) * 100;
  const mpPercentage = (defaultStats.mana / defaultStats.maxMana) * 100;

  const getRankColor = (rank?: string) => {
    if (!rank) return '#ffd700';
    const rankMap: Record<string, string> = {
      'E': '#8B4513',
      'D': '#C0C0C0',
      'C': '#32CD32',
      'B': '#1E90FF',
      'A': '#8A2BE2',
      'S': '#FFD700',
      'SS': '#FF1493',
      'SSS': '#FF0000',
    };
    return rankMap[rank.toUpperCase()] || '#ffd700';
  };

  return (
    <>
      <div className="status-overlay" onClick={onClose}></div>
      <div className="status-window">
        <div className="status-header">
          <div className="status-header-left">
            <div className="status-label">⚔️ STATUS WINDOW</div>
            <div className="status-subtitle">Alchemist's Profile</div>
          </div>
          <button className="status-close" onClick={onClose}>×</button>
        </div>

        <div className="status-glow-top"></div>

        {/* Character Info */}
        <div className="status-character">
          <div className="status-avatar">
            <div className="avatar-frame">
              <span className="avatar-emoji">🧙</span>
            </div>
            <div className="rank-badge" style={{ borderColor: getRankColor(profile.rank) }}>
              {profile.rank || 'E'}
            </div>
          </div>

          <div className="status-info">
            <div className="char-name">{profile.username}</div>
            {profile.title && <div className="char-title">『{profile.title}』</div>}
            <div className="char-level">Level {profile.level}</div>
            
            <div className="xp-bar-container">
              <div className="xp-bar-bg">
                <div className="xp-bar-fill" style={{ width: `${xpPercentage}%` }}></div>
              </div>
              <div className="xp-text">{profile.xp} / {profile.nextLevelXP} XP</div>
            </div>
          </div>
        </div>

        {/* HP/MP Bars */}
        <div className="status-vitals">
          <div className="vital-row">
            <span className="vital-label">❤️ HP</span>
            <div className="vital-bar hp-bar">
              <div className="vital-fill" style={{ width: `${hpPercentage}%` }}></div>
              <div className="vital-text">{defaultStats.health} / {defaultStats.maxHealth}</div>
            </div>
          </div>
          <div className="vital-row">
            <span className="vital-label">💙 MP</span>
            <div className="vital-bar mp-bar">
              <div className="vital-fill" style={{ width: `${mpPercentage}%` }}></div>
              <div className="vital-text">{defaultStats.mana} / {defaultStats.maxMana}</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="status-tabs">
          <button 
            className={`status-tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            📊 STATS
          </button>
          <button 
            className={`status-tab ${activeTab === 'titles' ? 'active' : ''}`}
            onClick={() => setActiveTab('titles')}
          >
            👑 TITLES
          </button>
          <button 
            className={`status-tab ${activeTab === 'skills' ? 'active' : ''}`}
            onClick={() => setActiveTab('skills')}
          >
            ✨ SKILLS
          </button>
        </div>

        {/* Content */}
        <div className="status-content">
          {activeTab === 'stats' && (
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-icon">💪</div>
                <div className="stat-info">
                  <div className="stat-name">Strength</div>
                  <div className="stat-value">{defaultStats.strength}</div>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">🧠</div>
                <div className="stat-info">
                  <div className="stat-name">Intelligence</div>
                  <div className="stat-value">{defaultStats.intelligence}</div>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">⚡</div>
                <div className="stat-info">
                  <div className="stat-name">Agility</div>
                  <div className="stat-value">{defaultStats.agility}</div>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">🍀</div>
                <div className="stat-info">
                  <div className="stat-name">Luck</div>
                  <div className="stat-value">{defaultStats.luck}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'titles' && (
            <div className="titles-list">
              <div className="title-item unlocked">
                <span className="title-name">🎓 Novice Alchemist</span>
                <span className="title-date">Unlocked</span>
              </div>
              <div className="title-item locked">
                <span className="title-name">🧪 Master Brewer</span>
                <span className="title-date">Craft 50 potions</span>
              </div>
              <div className="title-item locked">
                <span className="title-name">⚔️ Monster Slayer</span>
                <span className="title-date">Defeat 100 monsters</span>
              </div>
              <div className="title-item locked">
                <span className="title-name">👑 Potion Master</span>
                <span className="title-date">Reach level 50</span>
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="skills-list">
              <div className="skill-item unlocked">
                <div className="skill-header">
                  <span className="skill-name">⚗️ Basic Brewing</span>
                  <span className="skill-level">Lv. {Math.min(profile.level, 10)}</span>
                </div>
                <div className="skill-desc">Create basic potions with common ingredients</div>
              </div>
              <div className="skill-item unlocked">
                <div className="skill-header">
                  <span className="skill-name">🔥 Elemental Fusion</span>
                  <span className="skill-level">Lv. {Math.max(1, Math.floor(profile.level / 2))}</span>
                </div>
                <div className="skill-desc">Combine elemental properties in potions</div>
              </div>
              <div className="skill-item locked">
                <div className="skill-header">
                  <span className="skill-name">🌟 Legendary Craft</span>
                  <span className="skill-level">Locked</span>
                </div>
                <div className="skill-desc">Unlock at level 30</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
