const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.errors?.[0]?.msg || 'Request failed');
  }
  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),

  getVehicles: () => request('/vehicles'),
  getVehicle: (id) => request(`/vehicles/${id}`),
  createVehicle: (body) => request('/vehicles', { method: 'POST', body: JSON.stringify(body) }),
  updateVehicle: (id, body) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteVehicle: (id) => request(`/vehicles/${id}`, { method: 'DELETE' }),

  getServiceRecords: (vehicleId) => request(`/vehicles/${vehicleId}/service-records`),
  createServiceRecord: (vehicleId, body) =>
    request(`/vehicles/${vehicleId}/service-records`, { method: 'POST', body: JSON.stringify(body) }),
  updateServiceRecord: (vehicleId, recordId, body) =>
    request(`/vehicles/${vehicleId}/service-records/${recordId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteServiceRecord: (vehicleId, recordId) =>
    request(`/vehicles/${vehicleId}/service-records/${recordId}`, { method: 'DELETE' }),

  getRepairRecords: (vehicleId) => request(`/vehicles/${vehicleId}/repair-records`),
  createRepairRecord: (vehicleId, body) =>
    request(`/vehicles/${vehicleId}/repair-records`, { method: 'POST', body: JSON.stringify(body) }),
  updateRepairRecord: (vehicleId, recordId, body) =>
    request(`/vehicles/${vehicleId}/repair-records/${recordId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteRepairRecord: (vehicleId, recordId) =>
    request(`/vehicles/${vehicleId}/repair-records/${recordId}`, { method: 'DELETE' }),

  getInsurance: (vehicleId) => request(`/vehicles/${vehicleId}/insurance`),
  upsertInsurance: (vehicleId, formData) =>
    request(`/vehicles/${vehicleId}/insurance`, { method: 'PUT', body: formData }),

  getPuc: (vehicleId) => request(`/vehicles/${vehicleId}/puc`),
  upsertPuc: (vehicleId, formData) =>
    request(`/vehicles/${vehicleId}/puc`, { method: 'PUT', body: formData }),

  getExpenses: (vehicleId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/vehicles/${vehicleId}/expenses${qs ? `?${qs}` : ''}`);
  },

  getReminders: (vehicleId) => request(`/vehicles/${vehicleId}/reminders`),
};

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('T')[0].split('-');
  return `${d}/${m}/${y}`;
}

export function toISODate(ddmmyyyy) {
  if (!ddmmyyyy) return '';
  const [d, m, y] = ddmmyyyy.split('/');
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

export function formatMileage(km) {
  return `${Number(km).toLocaleString('en-IN')} km`;
}
