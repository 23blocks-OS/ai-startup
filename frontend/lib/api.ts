import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const API_VERSION = 'v1';

const api = axios.create({
  baseURL: `${API_URL}/api/${API_VERSION}`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const auth = {
  register: (data: { email: string; password: string; firstName: string; lastName: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () =>
    api.get('/auth/profile'),
  updateProfile: (data: { firstName?: string; lastName?: string }) =>
    api.patch('/auth/profile', data),
};

// Company endpoints
export const companies = {
  create: (data: { name: string; description?: string; industry?: string }) =>
    api.post('/companies', data),
  getAll: () =>
    api.get('/companies'),
  getById: (id: string) =>
    api.get(`/companies/${id}`),
  update: (id: string, data: any) =>
    api.patch(`/companies/${id}`, data),
};

// Notes endpoints
export const notes = {
  create: (data: any) =>
    api.post('/notes', data),
  getByCompany: (companyId: string) =>
    api.get(`/notes/company/${companyId}`),
  update: (id: string, data: any) =>
    api.patch(`/notes/${id}`, data),
  delete: (id: string) =>
    api.delete(`/notes/${id}`),
};

// AI endpoints
export const ai = {
  createSession: (data: { companyId: string; type: string; title: string; context: any }) =>
    api.post('/ai/sessions', data),
  getSessions: (companyId: string) =>
    api.get(`/ai/sessions/company/${companyId}`),
  getSession: (sessionId: string) =>
    api.get(`/ai/sessions/${sessionId}`),
  chat: (sessionId: string, message: string) =>
    api.post(`/ai/sessions/${sessionId}/chat`, { message }),
  exploreIdea: (companyId: string, ideaDescription: string) =>
    api.post('/ai/explore-idea', { companyId, ideaDescription }),
  generateBusinessPlan: (companyId: string, companyInfo: any) =>
    api.post('/ai/generate-business-plan', { companyId, companyInfo }),
  analyzeMarket: (companyId: string, marketInfo: string) =>
    api.post('/ai/analyze-market', { companyId, marketInfo }),
  planExitStrategy: (companyId: string, companyData: any) =>
    api.post('/ai/plan-exit-strategy', { companyId, companyData }),
};

// Business Plan endpoints
export const businessPlans = {
  save: (data: any) =>
    api.post('/business-plans', data),
  getByCompany: (companyId: string) =>
    api.get(`/business-plans/company/${companyId}`),
};

// Cap Table endpoints
export const capTables = {
  create: (data: { companyId: string; totalShares: number }) =>
    api.post('/cap-tables', data),
  getByCompany: (companyId: string) =>
    api.get(`/cap-tables/company/${companyId}`),
  addStakeholder: (capTableId: string, data: any) =>
    api.post(`/cap-tables/${capTableId}/stakeholders`, data),
  addRound: (capTableId: string, data: any) =>
    api.post(`/cap-tables/${capTableId}/rounds`, data),
};

// Exit Strategy endpoints
export const exitStrategies = {
  save: (data: any) =>
    api.post('/exit-strategies', data),
  getByCompany: (companyId: string) =>
    api.get(`/exit-strategies/company/${companyId}`),
};

// Activities endpoints
export const activities = {
  getByCompany: (companyId: string) =>
    api.get(`/activities/company/${companyId}`),
};

export default api;
