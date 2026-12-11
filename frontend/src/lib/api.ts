/**
 * LearnPilot API client.
 *
 * This module was missing from the repository: the Python section of
 * `.gitignore` contained a bare `lib/` rule, which also matched
 * `frontend/src/lib/`, so the file was silently never committed while twenty
 * components imported it.
 *
 * Rebuilt from the FastAPI routers in `backend/app/routers/` and the call
 * sites under `frontend/src/`.
 */

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '/api/v1').replace(/\/+$/, '');

export const AUTH_TOKEN_KEY = 'learnpilot_token';

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(message: string, status: number, detail?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

function authToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = authToken();
  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');
  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!response.ok) {
    const raw = await response.text();
    let payload: unknown = raw;
    try {
      payload = raw ? JSON.parse(raw) : null;
    } catch {
      // Non-JSON error body: keep the text.
    }

    let message = `Request failed with status ${response.status}`;
    if (payload && typeof payload === 'object' && 'detail' in payload) {
      const detail = (payload as { detail: unknown }).detail;
      message = typeof detail === 'string' ? detail : JSON.stringify(detail);
    } else if (typeof payload === 'string' && payload.trim()) {
      message = payload.trim();
    }

    // A stale or revoked token should not keep failing every request.
    if (response.status === 401 && typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }

    throw new ApiError(message, response.status, payload);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return (await response.text()) as unknown as T;
  }

  return (await response.json()) as T;
}

function get<T = any>(path: string): Promise<T> {
  return request<T>(path);
}

function send<T = any>(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export const api = {
  // ── Auth / session ──────────────────────────────────────────────────────
  login(email: string, password: string) {
    return send('POST', '/auth/login', { email, password });
  },

  register(email: string, password: string, fullName: string) {
    return send('POST', '/auth/register', {
      email,
      password,
      full_name: fullName,
    });
  },

  getMe() {
    return get('/auth/me');
  },

  getProfile() {
    return get('/profile/me');
  },

  updateProfile(payload: Record<string, unknown>) {
    return send('PUT', '/profile/me', payload);
  },

  getAcademicProfile() {
    return get('/profile/academic');
  },

  updateAcademicProfile(payload: Record<string, unknown>) {
    return send('PUT', '/profile/academic', payload);
  },

  getAIPreferences() {
    return get('/ai-preferences/me');
  },

  updateAIPreferences(payload: Record<string, unknown>) {
    return send('PUT', '/ai-preferences/me', payload);
  },

  getActiveSessions() {
    return get('/account/sessions');
  },

  signOutAllDevices() {
    return send('DELETE', '/account/sessions/all');
  },

  changePassword(currentPassword: string, newPassword: string) {
    return send('POST', '/account/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },

  downloadMyData() {
    return get('/account/my-data');
  },

  deleteAccount() {
    return send('DELETE', '/account/delete-me');
  },

  submitOnboardingWizard(payload: Record<string, unknown>) {
    return send('POST', '/account/onboarding-wizard', payload);
  },

  // ── Skills / mastery / roadmap ──────────────────────────────────────────
  getSkills() {
    return get('/skills/');
  },

  getSkillGraph() {
    return get('/skills/graph');
  },

  getSkillTwin() {
    return get('/mastery/twin');
  },

  getConfidenceGaps() {
    return get('/mastery/confidence-gaps');
  },

  getCurrentRoadmap() {
    return get('/roadmap/current');
  },

  getRoadmap() {
    return get('/roadmap/current');
  },

  getRecommendations() {
    return get('/recommendations/');
  },

  getProgressSummary() {
    return get('/progress/summary');
  },

  getSubjectBreakdown() {
    return get('/progress/subject-breakdown');
  },

  // ── Assessments ─────────────────────────────────────────────────────────
  getAssessmentForSkill(skillId: string) {
    return get(`/assessments/skill/${encodeURIComponent(skillId)}`);
  },

  submitAssessment(payload: {
    assessment_id: string;
    perceived_confidence: number;
    answers: Record<string, string>;
  }) {
    return send('POST', '/assessments/submit', payload);
  },

  // ── Daily missions ──────────────────────────────────────────────────────
  getTodayMissions() {
    return get('/missions/today');
  },

  generateAIDailyPlan() {
    return send('POST', '/missions/generate-plan');
  },

  startMission(missionId: string) {
    return send('POST', `/missions/${encodeURIComponent(missionId)}/start`);
  },

  completeMission(missionId: string) {
    return send('POST', `/missions/${encodeURIComponent(missionId)}/complete`);
  },

  skipMission(missionId: string) {
    return send('POST', `/missions/${encodeURIComponent(missionId)}/skip`);
  },

  // ── Career GPS / projects ───────────────────────────────────────────────
  getCareerGPSDetails() {
    return get('/career-gps/details');
  },

  createUserProject(payload: Record<string, unknown>) {
    return send('POST', '/career-gps/projects', payload);
  },

  // ── Games ───────────────────────────────────────────────────────────────
  getLeaderboard() {
    return get('/games/leaderboard');
  },

  submitGameScore(gameType: string, score: number, accuracyPct = 100) {
    return send('POST', '/games/submit', {
      game_type: gameType,
      score,
      accuracy_pct: accuracyPct,
    });
  },

  // ── Mistakes ────────────────────────────────────────────────────────────
  getMistakes() {
    return get('/mistakes/');
  },

  getMistakePatterns() {
    return get('/mistakes/patterns');
  },

  // ── AI engine ───────────────────────────────────────────────────────────
  runAIMode(mode: string, query: string, context?: Record<string, unknown>) {
    return send('POST', '/ai/mode', { mode, query, context });
  },

  scanAndLearn(rawText: string | null, fileName: string | null) {
    const name = (fileName || '').toLowerCase();
    const fileType = name.endsWith('.pdf')
      ? 'pdf'
      : /\.(png|jpe?g|webp|gif)$/.test(name)
        ? 'image'
        : /\.(py|js|ts|java|cpp|c|sql|html|css)$/.test(name)
          ? 'code'
          : 'note';

    return send('POST', '/ai/scan-learn', {
      raw_text: rawText || null,
      file_name: fileName || null,
      file_type: fileType,
    });
  },

  // ── What-if simulator ───────────────────────────────────────────────────
  simulate(payload: {
    weekly_study_hours: number;
    target_deadline_months: number;
    difficulty_preference?: string;
    skipped_skill_ids?: string[];
  }) {
    return send('POST', '/simulator/simulate', payload);
  },
};

export default api;
