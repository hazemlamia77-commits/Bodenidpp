import { isStaticPreview } from './runtime.js';

async function request(path, options = {}) {
  if (isStaticPreview) {
    const { staticRequest } = await import('./staticApi.js');
    return staticRequest(path, options);
  }
  const config = { credentials: 'same-origin', ...options };
  config.headers = { ...options.headers };
  if (config.body && typeof config.body !== 'string') {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(config.body);
  }
  const response = await fetch(path, config);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'تعذّر إكمال الطلب. يرجى المحاولة مرة أخرى.');
    error.status = response.status;
    throw error;
  }
  return data;
}

const queryString = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) query.set(key, value);
  });
  const result = query.toString();
  return result ? `?${result}` : '';
};

export const api = {
  getProperties: (params) => request(`/api/properties${queryString(params)}`),
  getProperty: (id) => request(`/api/properties/${encodeURIComponent(id)}`),
  submitLead: (lead) => request('/api/leads', { method: 'POST', body: lead }),
  login: (credentials) => request('/api/auth/login', { method: 'POST', body: credentials }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),
  crm: {
    overview: () => request('/api/crm/overview'),
    leads: (params) => request(`/api/crm/leads${queryString(params)}`),
    createLead: (lead) => request('/api/crm/leads', { method: 'POST', body: lead }),
    updateLead: (id, lead) => request(`/api/crm/leads/${encodeURIComponent(id)}`, { method: 'PATCH', body: lead }),
    deleteLead: (id) => request(`/api/crm/leads/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    properties: () => request('/api/crm/properties'),
    createProperty: (property) => request('/api/crm/properties', { method: 'POST', body: property }),
    updateProperty: (id, property) => request(`/api/crm/properties/${encodeURIComponent(id)}`, { method: 'PATCH', body: property }),
    deleteProperty: (id) => request(`/api/crm/properties/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    exportLeads: async () => {
      if (isStaticPreview) {
        const { staticExportLeads } = await import('./staticApi.js');
        return staticExportLeads();
      }
      window.location.assign('/api/crm/export/leads');
      return true;
    },
  },
};

export const formatPrice = (property, compact = false) => {
  const value = Number(property?.price || 0);
  const formatted = compact && value >= 1000000
    ? `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value / 1000000)}M`
    : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
  return `${formatted} د.إ${property?.purpose === 'rent' ? ' / سنويًا' : ''}`;
};

export const formatDate = (date) => new Intl.DateTimeFormat('ar-AE', {
  day: 'numeric', month: 'short', year: 'numeric',
}).format(new Date(date));

export const leadStatus = {
  new: { label: 'جديد', className: 'new' },
  contacted: { label: 'تم التواصل', className: 'contacted' },
  qualified: { label: 'مؤهل', className: 'qualified' },
  closed: { label: 'مغلق', className: 'closed' },
};

export const leadSources = {
  website: 'الموقع الإلكتروني',
  instagram: 'انستغرام',
  referral: 'ترشيح',
  manual: 'إضافة يدوية',
};
