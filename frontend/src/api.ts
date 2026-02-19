const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5050/api';

type ApiResponse<T> = T & { error?: string };

async function request<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = (await response.json()) as ApiResponse<T>;
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export async function apiHealth() {
  return request<{ status: string; service: string }>('/health');
}

export async function apiLogin(username: string, password: string) {
  return request<{ token: string; username: string; expiresAt: number }>('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function apiRefresh(token: string) {
  return request<{ token: string; expiresAt: number }>('/refresh', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiLogout(token: string) {
  return request<{ status: string }>('/logout', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiRegister(username: string, password: string) {
  return request<{ status: string }>('/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function apiProfile(token: string) {
  return request<{
    username: string;
    level: number;
    gameLevel: number;
    rank: string;
    tier: string;
    experience: number;
    credits: number;
    health: number;
  }>('/profile', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiPotions(token: string) {
  return request<{ potions: string[] }>('/potions', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiQuests(token: string) {
  return request<{ active: string[]; completed: string[] }>('/quests', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiQuestsAvailable(token: string) {
  return request<{
    available: {
      id: string;
      name: string;
      description: string;
      type: string;
      reward: string;
    }[];
  }>('/quests/available', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiQuestsAccept(token: string, questId: string) {
  return request<{ status: string; id: string; name: string; reward: string }>('/quests/accept', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ questId }),
  });
}

export async function apiQuestsComplete(token: string, questId: string) {
  return request<{ status: string; id: string; name: string; reward: string }>('/quests/complete', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ questId }),
  });
}

export async function apiInventory(token: string) {
  return request<{ potions: string[]; ingredients: string[] }>('/inventory', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiIngredients(token: string) {
  return request<{ ingredients: string[] }>('/ingredients', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiStats(token: string) {
  return request<{
    level: number;
    gameLevel: number;
    experience: number;
    credits: number;
    health: number;
    defeatedMonsters: number;
    potionsCount: number;
  }>('/stats', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiStatsSync(
  token: string,
  payload: { credits?: number; health?: number; defeatedMonsters?: number },
) {
  return request<{
    level: number;
    gameLevel: number;
    experience: number;
    credits: number;
    health: number;
    defeatedMonsters: number;
    potionsCount: number;
  }>('/stats/sync', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function apiCombatSummary(token: string) {
  return request<{
    defeatedMonsters: number;
    gameLevel: number;
    health: number;
    credits: number;
  }>('/combat/summary', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiCombatAttack(token: string, potionName: string) {
  return request<{
    monsterName: string;
    monsterHealthStart: number;
    monsterHealthEnd: number;
    damageDealt: number;
    healthLost: number;
    healthGained: number;
    victory: boolean;
    rewardIngredient: string;
    rewardCredits: number;
  }>('/combat/attack', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ potionName }),
  });
}

export async function apiCraft(token: string, ingredients: string[]) {
  const payload: Record<string, string> = { action: 'brew' };
  ingredients.forEach((ingredient, index) => {
    payload[`ingredient${index + 1}`] = ingredient;
  });

  return request<{
    status: string;
    potionName: string;
    effect: string;
    damage: number;
    incHealth: number;
  }>('/craft', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}
