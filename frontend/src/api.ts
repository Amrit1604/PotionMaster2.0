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
  return request<{ token: string; username: string }>('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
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

export async function apiCraft(token: string, payload: { action: string }) {
  return request<{ status?: string }>('/craft', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}
