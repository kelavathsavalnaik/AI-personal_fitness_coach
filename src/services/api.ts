import { User, FitnessProfile, WorkoutPlan, NutritionPlan, ProgressLog, ChatMessage, UserSettings, DashboardData, MLRecommendation } from '../types';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('fitness_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  // Auth
  async register(body: { name: string; email: string; password: string; confirmPassword?: string }) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return handleResponse<{ token: string; user: User; message: string }>(res);
  },

  async login(body: { email: string; password: string }) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return handleResponse<{ token: string; user: User; message: string }>(res);
  },

  async logout() {
    localStorage.removeItem('fitness_token');
    await fetch(`${API_BASE}/auth/logout`, { method: 'POST' }).catch(() => {});
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ user: User; profile: FitnessProfile | null }>(res);
  },

  // Profile
  async getProfile() {
    const res = await fetch(`${API_BASE}/profile`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ profile: FitnessProfile | null }>(res);
  },

  async saveProfile(profile: Partial<FitnessProfile>) {
    const res = await fetch(`${API_BASE}/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(profile),
    });
    return handleResponse<{ message: string; profile: FitnessProfile }>(res);
  },

  // Dashboard
  async getDashboard() {
    const res = await fetch(`${API_BASE}/dashboard`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<DashboardData>(res);
  },

  // Workouts
  async getWorkouts() {
    const res = await fetch(`${API_BASE}/workouts`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ plans: WorkoutPlan[] }>(res);
  },

  async generateWorkout(customNotes?: string) {
    const res = await fetch(`${API_BASE}/workouts/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ customNotes }),
    });
    return handleResponse<{ plan: WorkoutPlan; message: string; status_info: string }>(res);
  },

  async updateWorkout(id: number, body: { schedule?: any; status?: string }) {
    const res = await fetch(`${API_BASE}/workouts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(body),
    });
    return handleResponse<{ message: string }>(res);
  },

  async logWorkout(data: {
    workout_plan_id?: number;
    exercise_name: string;
    sets: number;
    repetitions: string;
    duration: number;
    completion_status: 'completed' | 'skipped' | 'partial';
    workout_date?: string;
    notes?: string;
  }) {
    const res = await fetch(`${API_BASE}/workouts/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ message: string; log_id: number }>(res);
  },

  // Nutrition
  async getNutrition() {
    const res = await fetch(`${API_BASE}/nutrition`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ plan: NutritionPlan | null }>(res);
  },

  async generateNutrition() {
    const res = await fetch(`${API_BASE}/nutrition/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    });
    return handleResponse<{ plan: NutritionPlan; message: string }>(res);
  },

  // Chat
  async getChatHistory(conversation_id = 'default') {
    const res = await fetch(`${API_BASE}/chat/history?conversation_id=${encodeURIComponent(conversation_id)}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ messages: ChatMessage[] }>(res);
  },

  async sendMessage(message: string, conversation_id = 'default') {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ message, conversation_id }),
    });
    return handleResponse<{ role: string; message: string; conversation_id: string }>(res);
  },

  // Progress
  async getProgress() {
    const res = await fetch(`${API_BASE}/progress`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ logs: ProgressLog[] }>(res);
  },

  async addProgress(entry: {
    weight: number;
    activity: string;
    workout_duration: number;
    notes?: string;
    recorded_at?: string;
  }) {
    const res = await fetch(`${API_BASE}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(entry),
    });
    return handleResponse<{ message: string; id: number }>(res);
  },

  async updateProgress(id: number, entry: Partial<ProgressLog>) {
    const res = await fetch(`${API_BASE}/progress/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(entry),
    });
    return handleResponse<{ message: string }>(res);
  },

  async deleteProgress(id: number) {
    const res = await fetch(`${API_BASE}/progress/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ message: string }>(res);
  },

  // ML Recommendations
  async getMLRecommendations() {
    const res = await fetch(`${API_BASE}/ml/recommend`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ recommendation: MLRecommendation }>(res);
  },

  // Settings
  async getSettings() {
    const res = await fetch(`${API_BASE}/settings`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ settings: UserSettings }>(res);
  },

  async updateSettings(settings: Partial<UserSettings>) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(settings),
    });
    return handleResponse<{ message: string }>(res);
  },

  async updatePassword(data: { currentPassword: string; newPassword: string }) {
    const res = await fetch(`${API_BASE}/settings/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ message: string }>(res);
  },

  async deleteAccount() {
    const res = await fetch(`${API_BASE}/account`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ message: string }>(res);
  },
};
