import { createSeed } from '../../server/seed.js';

// GitHub Pages is static. This adapter is included ONLY in the explicitly marked
// preview build; the real Node/Express API remains unchanged in all other builds.
const DB_KEY = 'bodendip-pages-demo-v1';
const SESSION_KEY = 'bodendip-pages-demo-session-v1';
const DEMO_USERNAME = 'admin';
const DEMO_PASSWORD = 'BodenDip@2026';
let memoryDb = null;
let memorySession = null;

const clone = (value) => JSON.parse(JSON.stringify(value));
const uid = () => globalThis.crypto?.randomUUID?.() || `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const clean = (value, max = 300) => String(value ?? '').trim().slice(0, max);
const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};

function saveDb(db) {
  memoryDb = db;
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* Memory fallback for private browsing. */ }
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.properties) && Array.isArray(parsed.leads)) {
        memoryDb = parsed;
        return parsed;
      }
    }
  } catch { /* Use the in-memory demo below. */ }
  if (!memoryDb) saveDb(createSeed());
  return memoryDb;
}

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const session = raw ? JSON.parse(raw) : memorySession;
    if (session && session.expiresAt > Date.now()) return session;
  } catch { /* Ignore invalid demo sessions. */ }
  memorySession = null;
  try { localStorage.removeItem(SESSION_KEY); } catch { /* No-op. */ }
  return null;
}

function requireAuth() {
  const session = readSession();
  if (!session) fail('يرجى تسجيل الدخول للمتابعة.', 401);
  return { username: session.username, name: 'فريق BodenDip' };
}

function validateLead(body) {
  const lead = {
    name: clean(body.name, 120),
    phone: clean(body.phone, 60),
    email: clean(body.email, 160).toLowerCase(),
    message: clean(body.message, 2000),
    source: ['website', 'instagram', 'referral', 'manual'].includes(body.source) ? body.source : 'website',
    propertyId: clean(body.propertyId, 100) || null,
    propertyTitle: clean(body.propertyTitle, 200),
  };
  if (lead.name.length < 2) fail('يرجى إدخال الاسم بالكامل.');
  if (lead.phone.length < 7) fail('يرجى إدخال رقم تواصل صحيح.');
  if (lead.email && !/^\S+@\S+\.\S+$/.test(lead.email)) fail('يرجى إدخال بريد إلكتروني صحيح.');
  return lead;
}

function propertyPayload(body, existing = {}) {
  const payload = { ...existing };
  const fields = ['title', 'titleEn', 'location', 'locationEn', 'type', 'completion', 'description', 'image', 'reference'];
  fields.forEach((field) => {
    if (body[field] !== undefined) payload[field] = clean(body[field], field === 'description' ? 3000 : 200);
  });
  ['price', 'beds', 'baths', 'area'].forEach((field) => {
    if (body[field] !== undefined) payload[field] = Math.max(0, Number(body[field]) || 0);
  });
  if (body.purpose !== undefined) payload.purpose = body.purpose === 'rent' ? 'rent' : 'sale';
  if (body.status !== undefined) payload.status = ['active', 'draft', 'archived'].includes(body.status) ? body.status : 'draft';
  if (body.featured !== undefined) payload.featured = Boolean(body.featured);
  if (body.features !== undefined) {
    payload.features = Array.isArray(body.features)
      ? body.features.map((feature) => clean(feature, 100)).filter(Boolean).slice(0, 20)
      : clean(body.features, 1000).split('\n').map((feature) => feature.trim()).filter(Boolean).slice(0, 20);
  }
  if (!payload.image) payload.image = '/images/property-marina.jpg';
  if (!payload.gallery) payload.gallery = [payload.image, '/images/property-penthouse.jpg', '/images/hero-dubai.jpg'];
  if (!payload.gallery.includes(payload.image)) payload.gallery = [payload.image, ...payload.gallery];
  return payload;
}

const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function overview(db) {
  const sortedLeads = [...db.leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const statuses = ['new', 'contacted', 'qualified', 'closed'];
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const count = db.leads.filter((lead) => {
      const created = new Date(lead.createdAt);
      return created.getMonth() === date.getMonth() && created.getFullYear() === date.getFullYear();
    }).length;
    return { label: monthNames[date.getMonth()], count };
  });
  return {
    stats: {
      totalLeads: db.leads.length,
      newLeads: db.leads.filter((lead) => lead.status === 'new').length,
      activeProperties: db.properties.filter((property) => property.status === 'active').length,
      closedLeads: db.leads.filter((lead) => lead.status === 'closed').length,
    },
    pipeline: statuses.map((status) => ({ status, count: db.leads.filter((lead) => lead.status === status).length })),
    monthly,
    recentLeads: sortedLeads.slice(0, 5),
  };
}

export async function staticRequest(path, options = {}) {
  const url = new URL(path, 'https://bodendip.static');
  const pathname = url.pathname;
  const method = String(options.method || 'GET').toUpperCase();
  const body = typeof options.body === 'string' ? JSON.parse(options.body || '{}') : (options.body || {});
  const db = loadDb();

  if (pathname === '/api/health' && method === 'GET') return { ok: true, service: 'BodenDip static preview' };

  if (pathname === '/api/properties' && method === 'GET') {
    const q = clean(url.searchParams.get('q'), 120).toLowerCase();
    const location = clean(url.searchParams.get('location'), 100);
    const type = clean(url.searchParams.get('type'), 100);
    const purpose = clean(url.searchParams.get('purpose'), 30);
    const minPrice = Number(url.searchParams.get('minPrice')) || 0;
    const maxPrice = Number(url.searchParams.get('maxPrice')) || Infinity;
    const beds = Number(url.searchParams.get('beds')) || 0;
    let properties = db.properties.filter((property) => property.status === 'active');
    if (q) properties = properties.filter((property) => [property.title, property.titleEn, property.location, property.locationEn, property.reference].join(' ').toLowerCase().includes(q));
    if (location) properties = properties.filter((property) => property.location === location || property.locationEn === location);
    if (type) properties = properties.filter((property) => property.type === type);
    if (purpose) properties = properties.filter((property) => property.purpose === purpose);
    if (beds) properties = properties.filter((property) => Number(property.beds) >= beds);
    properties = properties.filter((property) => Number(property.price) >= minPrice && Number(property.price) <= maxPrice);
    const sort = url.searchParams.get('sort');
    properties.sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'area-desc') return b.area - a.area;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return { properties: clone(properties), total: properties.length };
  }

  const publicPropertyMatch = pathname.match(/^\/api\/properties\/([^/]+)$/);
  if (publicPropertyMatch && method === 'GET') {
    const id = decodeURIComponent(publicPropertyMatch[1]);
    const property = db.properties.find((item) => item.id === id && item.status === 'active');
    if (!property) fail('العقار غير موجود أو لم يعد متاحًا.', 404);
    const related = db.properties.filter((item) => item.status === 'active' && item.id !== property.id)
      .sort((a, b) => Number(b.location === property.location) - Number(a.location === property.location)).slice(0, 3);
    return { property: clone(property), related: clone(related) };
  }

  if (pathname === '/api/leads' && method === 'POST') {
    if (clean(body.company, 100)) return { ok: true };
    const lead = validateLead(body);
    const item = { ...lead, id: uid(), status: 'new', notes: '', createdAt: new Date().toISOString() };
    db.leads.unshift(item);
    saveDb(db);
    return { ok: true, id: item.id, message: 'وصلنا طلبك في وضع المعاينة، وحُفظ محليًا في هذا المتصفح.' };
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    if (clean(body.username, 100) !== DEMO_USERNAME || String(body.password || '') !== DEMO_PASSWORD) {
      fail('اسم المستخدم أو كلمة المرور غير صحيحة.', 401);
    }
    const session = { username: DEMO_USERNAME, expiresAt: Date.now() + 8 * 60 * 60 * 1000 };
    memorySession = session;
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch { /* Memory fallback. */ }
    return { ok: true, user: { username: DEMO_USERNAME, name: 'فريق BodenDip' } };
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    memorySession = null;
    try { localStorage.removeItem(SESSION_KEY); } catch { /* No-op. */ }
    return { ok: true };
  }

  if (pathname === '/api/auth/me' && method === 'GET') return { user: requireAuth() };
  if (pathname.startsWith('/api/crm/')) requireAuth();

  if (pathname === '/api/crm/overview' && method === 'GET') return overview(db);

  if (pathname === '/api/crm/leads' && method === 'GET') {
    const q = clean(url.searchParams.get('q'), 120).toLowerCase();
    const status = clean(url.searchParams.get('status'), 30);
    let leads = [...db.leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (status) leads = leads.filter((lead) => lead.status === status);
    if (q) leads = leads.filter((lead) => [lead.name, lead.phone, lead.email, lead.propertyTitle, lead.message].join(' ').toLowerCase().includes(q));
    return { leads: clone(leads), total: leads.length };
  }

  if (pathname === '/api/crm/leads' && method === 'POST') {
    const item = { ...validateLead(body), id: uid(), status: clean(body.status, 30) || 'new', notes: clean(body.notes, 2000), createdAt: new Date().toISOString() };
    db.leads.unshift(item);
    saveDb(db);
    return { lead: clone(item) };
  }

  const leadMatch = pathname.match(/^\/api\/crm\/leads\/([^/]+)$/);
  if (leadMatch) {
    const id = decodeURIComponent(leadMatch[1]);
    const index = db.leads.findIndex((item) => item.id === id);
    if (index < 0) fail('الطلب غير موجود.', 404);
    if (method === 'PATCH') {
      const lead = db.leads[index];
      ['name', 'phone', 'email', 'message', 'notes', 'propertyTitle'].forEach((field) => {
        if (body[field] !== undefined) lead[field] = clean(body[field], field === 'notes' || field === 'message' ? 2000 : 200);
      });
      if (body.source !== undefined) lead.source = clean(body.source, 30);
      if (body.status !== undefined) lead.status = clean(body.status, 30);
      lead.updatedAt = new Date().toISOString();
      saveDb(db);
      return { lead: clone(lead) };
    }
    if (method === 'DELETE') {
      db.leads.splice(index, 1);
      saveDb(db);
      return { ok: true };
    }
  }

  if (pathname === '/api/crm/properties' && method === 'GET') {
    const properties = [...db.properties].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { properties: clone(properties), total: properties.length };
  }

  if (pathname === '/api/crm/properties' && method === 'POST') {
    const payload = propertyPayload(body);
    if (payload.title?.length < 2 || payload.location?.length < 2 || !payload.price) fail('الاسم والمنطقة والسعر حقول مطلوبة.');
    const item = {
      ...payload,
      id: uid(),
      reference: payload.reference || `BD-${String(Date.now()).slice(-6)}`,
      titleEn: payload.titleEn || payload.title,
      locationEn: payload.locationEn || payload.location,
      type: payload.type || 'شقة',
      beds: payload.beds || 0,
      baths: payload.baths || 0,
      area: payload.area || 0,
      description: payload.description || '',
      features: payload.features || [],
      status: payload.status || 'draft',
      featured: Boolean(payload.featured),
      createdAt: new Date().toISOString(),
    };
    db.properties.unshift(item);
    saveDb(db);
    return { property: clone(item) };
  }

  const propertyMatch = pathname.match(/^\/api\/crm\/properties\/([^/]+)$/);
  if (propertyMatch) {
    const id = decodeURIComponent(propertyMatch[1]);
    const index = db.properties.findIndex((item) => item.id === id);
    if (index < 0) fail('العقار غير موجود.', 404);
    if (method === 'PATCH') {
      db.properties[index] = { ...propertyPayload(body, db.properties[index]), updatedAt: new Date().toISOString() };
      saveDb(db);
      return { property: clone(db.properties[index]) };
    }
    if (method === 'DELETE') {
      db.properties.splice(index, 1);
      saveDb(db);
      return { ok: true };
    }
  }

  fail('مسار المعاينة غير موجود.', 404);
}

export function staticExportLeads() {
  requireAuth();
  const db = loadDb();
  const cell = (value) => {
    let text = String(value ?? '');
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const rows = [
    ['الاسم', 'الهاتف', 'البريد', 'المصدر', 'الحالة', 'العقار', 'الرسالة', 'التاريخ'],
    ...db.leads.map((lead) => [lead.name, lead.phone, lead.email, lead.source, lead.status, lead.propertyTitle, lead.message, lead.createdAt]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\n')}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'bodendip-leads.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return db.leads.length;
}

export function resetStaticDemo() {
  memoryDb = createSeed();
  saveDb(memoryDb);
  memorySession = null;
  try { localStorage.removeItem(SESSION_KEY); } catch { /* No-op. */ }
}
