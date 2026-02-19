// Item Rarity System for RPG/Isekai feel

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface RarityConfig {
  color: string;
  glow: string;
  label: string;
  emoji: string;
}

export const RARITY_CONFIG: Record<ItemRarity, RarityConfig> = {
  common: {
    color: '#9e9e9e',
    glow: 'rgba(158, 158, 158, 0.5)',
    label: 'Common',
    emoji: '⚪',
  },
  uncommon: {
    color: '#4caf50',
    glow: 'rgba(76, 175, 80, 0.6)',
    label: 'Uncommon',
    emoji: '🟢',
  },
  rare: {
    color: '#2196f3',
    glow: 'rgba(33, 150, 243, 0.7)',
    label: 'Rare',
    emoji: '🔵',
  },
  epic: {
    color: '#9c27b0',
    glow: 'rgba(156, 39, 176, 0.8)',
    label: 'Epic',
    emoji: '🟣',
  },
  legendary: {
    color: '#ff9800',
    glow: 'rgba(255, 152, 0, 0.9)',
    label: 'Legendary',
    emoji: '🟠',
  },
  mythic: {
    color: '#f44336',
    glow: 'rgba(244, 67, 54, 1)',
    label: 'Mythic',
    emoji: '🔴',
  },
};

export function getItemRarity(itemName: string): ItemRarity {
  // Simple logic - can be enhanced based on actual item data
  const name = itemName.toLowerCase();
  
  if (name.includes('mythic') || name.includes('ancient')) return 'mythic';
  if (name.includes('legendary') || name.includes('supreme')) return 'legendary';
  if (name.includes('epic') || name.includes('grand')) return 'epic';
  if (name.includes('rare') || name.includes('enchanted')) return 'rare';
  if (name.includes('uncommon') || name.includes('refined')) return 'uncommon';
  
  return 'common';
}

export function getRarityStyle(rarity: ItemRarity) {
  const config = RARITY_CONFIG[rarity];
  return {
    color: config.color,
    textShadow: `0 0 10px ${config.glow}`,
    borderColor: config.color,
    boxShadow: `0 0 15px ${config.glow}, inset 0 0 10px ${config.glow}`,
  };
}

// Rank progression system
export type PlayerRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface RankConfig {
  color: string;
  glow: string;
  minLevel: number;
  title: string;
}

export const RANK_CONFIG: Record<PlayerRank, RankConfig> = {
  'E': {
    color: '#8B4513',
    glow: 'rgba(139, 69, 19, 0.6)',
    minLevel: 1,
    title: 'Beginner Alchemist',
  },
  'D': {
    color: '#C0C0C0',
    glow: 'rgba(192, 192, 192, 0.7)',
    minLevel: 5,
    title: 'Novice Brewer',
  },
  'C': {
    color: '#32CD32',
    glow: 'rgba(50, 205, 50, 0.7)',
    minLevel: 10,
    title: 'Skilled Alchemist',
  },
  'B': {
    color: '#1E90FF',
    glow: 'rgba(30, 144, 255, 0.8)',
    minLevel: 20,
    title: 'Expert Potion Master',
  },
  'A': {
    color: '#8A2BE2',
    glow: 'rgba(138, 43, 226, 0.8)',
    minLevel: 35,
    title: 'Elite Alchemist',
  },
  'S': {
    color: '#FFD700',
    glow: 'rgba(255, 215, 0, 0.9)',
    minLevel: 50,
    title: 'Master of Potions',
  },
  'SS': {
    color: '#FF1493',
    glow: 'rgba(255, 20, 147, 0.9)',
    minLevel: 75,
    title: 'Grand Alchemist',
  },
  'SSS': {
    color: '#FF0000',
    glow: 'rgba(255, 0, 0, 1)',
    minLevel: 100,
    title: 'Legendary Sage',
  },
};

export function getPlayerRank(level: number): PlayerRank {
  if (level >= 100) return 'SSS';
  if (level >= 75) return 'SS';
  if (level >= 50) return 'S';
  if (level >= 35) return 'A';
  if (level >= 20) return 'B';
  if (level >= 10) return 'C';
  if (level >= 5) return 'D';
  return 'E';
}

export function getRankStyle(rank: PlayerRank) {
  const config = RANK_CONFIG[rank];
  return {
    color: config.color,
    textShadow: `0 0 15px ${config.glow}`,
    borderColor: config.color,
    boxShadow: `0 0 20px ${config.glow}`,
  };
}
