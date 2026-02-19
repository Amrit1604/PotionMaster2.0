export type Profile = {
  username: string
  level: number
  gameLevel: number
  rank: string
  tier: string
  experience: number
  credits: number
  health: number
}

export type QuestData = {
  active: string[]
  completed: string[]
}

export type QuestInfo = {
  id: string
  name: string
  description: string
  type: string
  reward: string
}

export type StatsData = {
  level: number
  gameLevel: number
  experience: number
  credits: number
  health: number
  defeatedMonsters: number
  potionsCount: number
}

export type CombatSummary = {
  defeatedMonsters: number
  gameLevel: number
  health: number
  credits: number
}

export type StatItem = {
  label: string
  value: number | string
}
