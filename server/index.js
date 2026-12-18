import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { initStore, readData, updateData } from './store.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
const port = Number(process.env.PORT || 4000);
const isProduction = process.env.NODE_ENV === 'production';
if (isProduction && !process.env.CRM_PASSWORD) {
  throw new Error('CRM_PASSWORD must be set before starting the production server.');
}
const cookieSecure = process.env.COOKIE_SECURE === undefined ? isProduction : process.env.COOKIE_SECURE === 'true';
const CRM_USERNAME = process.env.CRM_USERNAME || 'admin';
const CRM_PASSWORD = process.env.CRM_PASSWORD || 'BodenDip@2026';
const passwordSalt = randomBytes(16);
const passwordHash = scryptSync(CRM_PASSWORD, passwordSalt, 64);
const sessions = new Map();
const loginAttempts = new Map();
const SESSION_DURATION = 8 * 60 * 60 * 1000;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.json({ limit: '100kb' }));

const clean = (value, max = 300) => String(value ?? '').trim().slice(0, max);
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const safeEqual = (a, b) => {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
};
const passwordMatches = (candidate) => {
  const candidateHash = scryptSync(String(candidate), passwordSalt, 64);
  return timingSafeEqual(candidateHash, passwordHash);
};

function parseCookies(req) {
  return Object.fromEntries(
    String(req.headers.cookie || '')
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}

function sessionToken(req) {
  return parseCookies(req).bodendip_session;
}

function setSessionCookie(res, token, maxAge = SESSION_DURATION / 1000) {
  const parts = [
    `bodendip_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(maxAge)}`,
  ];
  if (cookieSecure) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

function requireAuth(req, res, next) {
  const token = sessionToken(req);
  const session = token ? sessions.get(token) : null;
  if (!session || session.expiresAt < Date.now()) {
    if (token) sessions.delete(token);
    return res.status(401).json({ error: 'يرجى تسجيل الدخول للمتابعة.' });
  }
  req.user = { username: session.username };
  next();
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
  if (lead.name.length < 2) return { error: 'يرجى إدخال الاسم بالكامل.' };
  if (lead.phone.length < 7) return { error: 'يرجى إدخال رقم تواصل صحيح.' };
  if (lead.email && !/^\S+@\S+\.\S+$/.test(lead.email)) return { error: 'يرجى إدخال بريد إلكتروني صحيح.' };
  return { lead };
}

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'BodenDip API' }));

app.get('/api/properties', asyncRoute(async (req, res) => {
  const data = await readData();
  const q = clean(req.query.q, 120).toLowerCase();
  const location = clean(req.query.location, 100);
  const type = clean(req.query.type, 100);
  const purpose = clean(req.query.purpose, 30);
  const minPrice = Number(req.query.minPrice) || 0;
  const maxPrice = Number(req.query.maxPrice) || Infinity;
  const beds = Number(req.query.beds) || 0;
  let properties = data.properties.filter((property) => property.status === 'active');

  if (q) {
    properties = properties.filter((property) =>
      [property.title, property.titleEn, property.location, property.locationEn, property.reference]
        .join(' ').toLowerCase().includes(q),
    );
  }
  if (location) properties = properties.filter((property) => property.location === location || property.locationEn === location);
  if (type) properties = properties.filter((property) => property.type === type);
  if (purpose) properties = properties.filter((property) => property.purpose === purpose);
  if (beds) properties = properties.filter((property) => Number(property.beds) >= beds);
  properties = properties.filter((property) => Number(property.price) >= minPrice && Number(property.price) <= maxPrice);

  const sort = clean(req.query.sort, 30);
  properties.sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    if (sort === 'area-desc') return b.area - a.area;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  res.json({ properties, total: properties.length });
}));

app.get('/api/properties/:id', asyncRoute(async (req, res) => {
  const data = await readData();
  const property = data.properties.find((item) => item.id === req.params.id && item.status === 'active');
  if (!property) return res.status(404).json({ error: 'العقار غير موجود أو لم يعد متاحًا.' });
  const related = data.properties
    .filter((item) => item.status === 'active' && item.id !== property.id)
    .sort((a, b) => Number(b.location === property.location) - Number(a.location === property.location))
    .slice(0, 3);
  res.json({ property, related });
}));

app.post('/api/leads', asyncRoute(async (req, res) => {
  // Honeypot: real users never see or fill this field.
  if (clean(req.body.company, 100)) return res.status(201).json({ ok: true });
  const { lead, error } = validateLead(req.body);
  if (error) return res.status(400).json({ error });
  const created = await updateData((data) => {
    const item = {
      ...lead,
      id: randomUUID(),
      status: 'new',
      notes: '',
      createdAt: new Date().toISOString(),
    };
    data.leads.unshift(item);
    return item;
  });
  res.status(201).json({ ok: true, id: created.id, message: 'وصلنا طلبك، وسيتواصل معك فريق BodenDip قريبًا.' });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const attempt = loginAttempts.get(key);
  if (attempt && attempt.resetAt > now && attempt.count >= 8) {
    return res.status(429).json({ error: 'محاولات كثيرة. يرجى المحاولة بعد ١٥ دقيقة.' });
  }
  const username = clean(req.body.username, 100);
  const password = String(req.body.password || '');
  const valid = safeEqual(username, CRM_USERNAME) && passwordMatches(password);
  if (!valid) {
    const current = !attempt || attempt.resetAt <= now ? { count: 0, resetAt: now + 15 * 60 * 1000 } : attempt;
    current.count += 1;
    loginAttempts.set(key, current);
    return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' });
  }
  loginAttempts.delete(key);
  const token = randomBytes(32).toString('hex');
  sessions.set(token, { username: CRM_USERNAME, expiresAt: now + SESSION_DURATION });
  setSessionCookie(res, token);
  res.json({ ok: true, user: { username: CRM_USERNAME, name: 'فريق BodenDip' } });
}));

app.post('/api/auth/logout', (req, res) => {
  const token = sessionToken(req);
  if (token) sessions.delete(token);
  setSessionCookie(res, '', 0);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: { ...req.user, name: 'فريق BodenDip' } });
});

app.get('/api/crm/overview', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const sortedLeads = [...data.leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const statuses = ['new', 'contacted', 'qualified', 'closed'];
  const pipeline = statuses.map((status) => ({
    status,
    count: data.leads.filter((lead) => lead.status === status).length,
  }));
  const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const count = data.leads.filter((lead) => {
      const created = new Date(lead.createdAt);
      return created.getMonth() === date.getMonth() && created.getFullYear() === date.getFullYear();
    }).length;
    return { label: monthNames[date.getMonth()], count };
  });
  res.json({
    stats: {
      totalLeads: data.leads.length,
      newLeads: data.leads.filter((lead) => lead.status === 'new').length,
      activeProperties: data.properties.filter((property) => property.status === 'active').length,
      closedLeads: data.leads.filter((lead) => lead.status === 'closed').length,
    },
    pipeline,
    monthly,
    recentLeads: sortedLeads.slice(0, 5),
  });
}));

app.get('/api/crm/leads', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const q = clean(req.query.q, 120).toLowerCase();
  const status = clean(req.query.status, 30);
  let leads = [...data.leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (status) leads = leads.filter((lead) => lead.status === status);
  if (q) leads = leads.filter((lead) => [lead.name, lead.phone, lead.email, lead.propertyTitle, lead.message].join(' ').toLowerCase().includes(q));
  res.json({ leads, total: leads.length });
}));

app.post('/api/crm/leads', requireAuth, asyncRoute(async (req, res) => {
  const { lead, error } = validateLead(req.body);
  if (error) return res.status(400).json({ error });
  const created = await updateData((data) => {
    const item = { ...lead, id: randomUUID(), status: clean(req.body.status, 30) || 'new', notes: clean(req.body.notes, 2000), createdAt: new Date().toISOString() };
    data.leads.unshift(item);
    return item;
  });
  res.status(201).json({ lead: created });
}));

app.patch('/api/crm/leads/:id', requireAuth, asyncRoute(async (req, res) => {
  const updated = await updateData((data) => {
    const lead = data.leads.find((item) => item.id === req.params.id);
    if (!lead) return null;
    const allowed = ['name', 'phone', 'email', 'message', 'notes', 'propertyTitle'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) lead[field] = clean(req.body[field], field === 'notes' || field === 'message' ? 2000 : 200);
    });
    if (req.body.source !== undefined) lead.source = clean(req.body.source, 30);
    if (req.body.status !== undefined) lead.status = clean(req.body.status, 30);
    lead.updatedAt = new Date().toISOString();
    return lead;
  });
  if (!updated) return res.status(404).json({ error: 'الطلب غير موجود.' });
  res.json({ lead: updated });
}));

app.delete('/api/crm/leads/:id', requireAuth, asyncRoute(async (req, res) => {
  const removed = await updateData((data) => {
    const index = data.leads.findIndex((item) => item.id === req.params.id);
    if (index < 0) return false;
    data.leads.splice(index, 1);
    return true;
  });
  if (!removed) return res.status(404).json({ error: 'الطلب غير موجود.' });
  res.json({ ok: true });
}));

app.get('/api/crm/properties', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const properties = [...data.properties].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ properties, total: properties.length });
}));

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
  if (payload.image && (!Array.isArray(payload.gallery) || !payload.gallery.includes(payload.image))) {
    payload.gallery = [payload.image, ...(Array.isArray(payload.gallery) ? payload.gallery : [])];
  }
  return payload;
}

app.post('/api/crm/properties', requireAuth, asyncRoute(async (req, res) => {
  const payload = propertyPayload(req.body);
  if (payload.title?.length < 2 || payload.location?.length < 2 || !payload.price) {
    return res.status(400).json({ error: 'الاسم والمنطقة والسعر حقول مطلوبة.' });
  }
  const created = await updateData((data) => {
    const item = {
      ...payload,
      id: randomUUID(),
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
      createdAt: new Date().toISOString(),
    };
    data.properties.unshift(item);
    return item;
  });
  res.status(201).json({ property: created });
}));

app.patch('/api/crm/properties/:id', requireAuth, asyncRoute(async (req, res) => {
  const updated = await updateData((data) => {
    const index = data.properties.findIndex((item) => item.id === req.params.id);
    if (index < 0) return null;
    data.properties[index] = { ...propertyPayload(req.body, data.properties[index]), updatedAt: new Date().toISOString() };
    return data.properties[index];
  });
  if (!updated) return res.status(404).json({ error: 'العقار غير موجود.' });
  res.json({ property: updated });
}));

app.delete('/api/crm/properties/:id', requireAuth, asyncRoute(async (req, res) => {
  const removed = await updateData((data) => {
    const index = data.properties.findIndex((item) => item.id === req.params.id);
    if (index < 0) return false;
    data.properties.splice(index, 1);
    return true;
  });
  if (!removed) return res.status(404).json({ error: 'العقار غير موجود.' });
  res.json({ ok: true });
}));

app.get('/api/crm/export/leads', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const cell = (value) => {
    let text = String(value ?? '');
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const rows = [
    ['الاسم', 'الهاتف', 'البريد', 'المصدر', 'الحالة', 'العقار', 'الرسالة', 'التاريخ'],
    ...data.leads.map((lead) => [lead.name, lead.phone, lead.email, lead.source, lead.status, lead.propertyTitle, lead.message, lead.createdAt]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\n')}`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="bodendip-leads.csv"');
  res.send(csv);
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'مسار API غير موجود.' }));

if (isProduction) {
  const dist = path.join(root, 'dist');
  app.use(express.static(dist, { maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.' });
});

await initStore();
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`BodenDip server listening on http://0.0.0.0:${port}`);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
