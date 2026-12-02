const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws';

export function getStoredToken() {
  return localStorage.getItem('clinic_queue_token');
}

async function request(path, options = {}) {
  const { method = 'GET', body, auth = true } = options;
  const headers = {
    Accept: 'application/json'
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.fieldErrors = data?.fieldErrors || null;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: { username, password }, auth: false }),
  me: () => request('/auth/me'),

  // Front Desk
  listDoctors: () => request('/desk/doctors'),
  registerPatient: (payload) =>
    request('/desk/patients', { method: 'POST', body: payload }),
  getDeskTodayQueue: () => request('/desk/queue/today'),

  // Doctor
  getDoctorQueue: () => request('/doctor/queue'),
  callNextPatient: () => request('/doctor/queue/call-next', { method: 'POST' }),
  markPatientDone: (entryId) =>
    request(`/doctor/queue/${entryId}/done`, { method: 'POST' }),

  // Reports
  getTodayReport: () => request('/reports/today'),

  // Public (zero auth, zero PII)
  getPublicDisplay: () => request('/public/display', { auth: false })
};
