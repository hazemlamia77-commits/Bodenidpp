import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createHttpServer } from 'node:http';
import express from 'express';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 24678);

const crmUsername = process.env.CRM_USERNAME || (isProduction ? '' : 'admin');
const crmPassword = process.env.CRM_PASSWORD || (isProduction ? '' : 'YeniHayat!2026');
const sessionSecret = process.env.SESSION_SECRET || (isProduction ? '' : 'local-preview-secret-change-before-production-9f5a7e2c');

if (isProduction && (!crmUsername || !crmPassword || sessionSecret.length < 32)) {
  console.error('Production requires CRM_USERNAME, CRM_PASSWORD, and a SESSION_SECRET of at least 32 characters.');
  process.exit(1);
}

const app = express();
const httpServer = createHttpServer(app);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.json({ limit: '32kb' }));
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

const dataDirectory = path.join(root, 'data');
const leadsPath = path.join(dataDirectory, 'leads.json');
fs.mkdirSync(dataDirectory, { recursive: true });

const isoDaysAgo = (days, hour = 12) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const demoLeads = [
  {
    id: 'demo-1048', name: 'Maya Thompson', email: 'maya.thompson@example.com', phone: '+44 20 7946 0201',
    service: 'Full home renovation', budget: '£45k–£65k',
    message: 'Looking at a full refurbishment of a two-bedroom townhouse, including the kitchen and ground floor.',
    stage: 'survey', source: 'Website', createdAt: isoDaysAgo(1, 10), demo: true,
  },
  {
    id: 'demo-1047', name: 'Oliver Reed', email: 'oliver.reed@example.com', phone: '+44 20 7946 0202',
    service: 'Rear extension', budget: '£60k–£90k',
    message: 'Interested in a bright rear extension with a considered connection to the garden.',
    stage: 'quoted', source: 'Instagram', createdAt: isoDaysAgo(3, 14), demo: true,
  },
  {
    id: 'demo-1046', name: 'Nadia Hussain', email: 'nadia.hussain@example.com', phone: '+44 20 7946 0203',
    service: 'Kitchen & bathroom', budget: '£25k–£40k',
    message: 'Would like to discuss a new kitchen and family bathroom. Early planning stage.',
    stage: 'contacted', source: 'Referral', createdAt: isoDaysAgo(5, 9), demo: true,
  },
  {
    id: 'demo-1045', name: 'Daniel Brooks', email: 'daniel.brooks@example.com', phone: '+44 20 7946 0204',
    service: 'Loft conversion', budget: '£50k–£75k',
    message: 'Exploring a loft conversion with an ensuite and built-in storage.',
    stage: 'new', source: 'Website', createdAt: isoDaysAgo(7, 16), demo: true,
  },
];

if (!fs.existsSync(leadsPath)) {
  const initialLeads = isProduction ? [] : demoLeads;
  fs.writeFileSync(leadsPath, `${JSON.stringify(initialLeads, null, 2)}\n`, 'utf8');
}

function readLeads() {
  try {
    const value = JSON.parse(fs.readFileSync(leadsPath, 'utf8'));
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error('Could not read CRM leads:', error.message);
    return [];
  }
}

function writeLeads(leads) {
  const temporaryPath = `${leadsPath}.tmp`;
  fs.writeFileSync(temporaryPath, `${JSON.stringify(leads, null, 2)}\n`, 'utf8');
  fs.renameSync(temporaryPath, leadsPath);
}

function createSignature(value) {
  return crypto.createHmac('sha256', sessionSecret).update(value).digest('base64url');
}

function secureEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function getSessionToken(req) {
  const cookieHeader = req.headers.cookie || '';
  const cookie = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith('yh_session='));
  return cookie ? decodeURIComponent(cookie.slice('yh_session='.length)) : '';
}

function setSessionCookie(res, username) {
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: Date.now() + 8 * 60 * 60 * 1000 })).toString('base64url');
  const token = `${payload}.${createSignature(payload)}`;
  const secure = isProduction ? '; Secure' : '';
  res.setHeader('Set-Cookie', `yh_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=28800${secure}`);
}

function clearSessionCookie(res) {
  const secure = isProduction ? '; Secure' : '';
  res.setHeader('Set-Cookie', `yh_session=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`);
}

function readSession(req) {
  const token = getSessionToken(req);
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
  if (!secureEqual(signature, createSignature(payload))) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (session.sub !== crmUsername || typeof session.exp !== 'number' || session.exp < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const session = readSession(req);
  if (!session) return res.status(401).json({ error: 'Please sign in to access the CRM.' });
  req.crmUser = session.sub;
  next();
}

const loginAttempts = new Map();
function loginThrottle(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (record && now - record.startedAt < 15 * 60 * 1000 && record.count >= 8) {
    return res.status(429).json({ error: 'Too many attempts. Please try again in a few minutes.' });
  }
  if (record && now - record.startedAt >= 15 * 60 * 1000) loginAttempts.delete(key);
  next();
}

function recordFailedLogin(req) {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const current = loginAttempts.get(key);
  if (!current || now - current.startedAt >= 15 * 60 * 1000) {
    loginAttempts.set(key, { startedAt: now, count: 1 });
  } else {
    current.count += 1;
  }
}

const enquiryAttempts = new Map();
function enquiryThrottle(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const current = enquiryAttempts.get(key);
  if (current && now - current.startedAt < 10 * 60 * 1000 && current.count >= 8) {
    return res.status(429).json({ error: 'Please wait a few minutes before sending another enquiry.' });
  }
  if (!current || now - current.startedAt >= 10 * 60 * 1000) {
    enquiryAttempts.set(key, { startedAt: now, count: 1 });
  } else {
    current.count += 1;
  }
  next();
}

const stages = new Set(['new', 'contacted', 'survey', 'quoted', 'won', 'lost']);
const services = new Set(['Rear extension', 'Loft conversion', 'Full home renovation', 'Kitchen & bathroom', 'Other']);
const clean = (value, max = 120) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

function validateLead(body, { requireName = true } = {}) {
  const name = clean(body.name, 100);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 40);
  const service = clean(body.service, 80);
  const budget = clean(body.budget, 60);
  const message = clean(body.message, 1200);
  if (requireName && name.length < 2) return { error: 'Please enter a name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email address.' };
  if (!services.has(service)) return { error: 'Please select a project type.' };
  return { name, email, phone, service, budget, message };
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/auth/session', (req, res) => {
  const session = readSession(req);
  res.json({ authenticated: Boolean(session), username: session?.sub ?? null });
});

app.post('/api/auth/login', loginThrottle, (req, res) => {
  const username = String(req.body?.username ?? '');
  const password = String(req.body?.password ?? '');
  const valid = secureEqual(username, crmUsername) && secureEqual(password, crmPassword);
  if (!valid) {
    recordFailedLogin(req);
    return res.status(401).json({ error: 'The username or password is incorrect.' });
  }
  loginAttempts.delete(req.ip || req.socket.remoteAddress || 'unknown');
  setSessionCookie(res, crmUsername);
  res.json({ authenticated: true, username: crmUsername });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/leads', requireAuth, (_req, res) => {
  const leads = readLeads().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ leads });
});

app.post('/api/leads', enquiryThrottle, (req, res) => {
  const lead = validateLead(req.body);
  if (lead.error) return res.status(400).json({ error: lead.error });
  const entry = {
    id: crypto.randomUUID(), ...lead, stage: 'new', source: 'Website',
    createdAt: new Date().toISOString(), demo: false,
  };
  const leads = readLeads();
  leads.unshift(entry);
  writeLeads(leads);
  res.status(201).json({ ok: true, lead: entry });
});

app.post('/api/crm/leads', requireAuth, (req, res) => {
  const lead = validateLead(req.body);
  if (lead.error) return res.status(400).json({ error: lead.error });
  const stage = stages.has(req.body.stage) ? req.body.stage : 'new';
  const entry = {
    id: crypto.randomUUID(), ...lead, stage, source: 'CRM',
    createdAt: new Date().toISOString(), demo: false,
  };
  const leads = readLeads();
  leads.unshift(entry);
  writeLeads(leads);
  res.status(201).json({ ok: true, lead: entry });
});

app.patch('/api/leads/:id', requireAuth, (req, res) => {
  const stage = clean(req.body?.stage, 20);
  if (!stages.has(stage)) return res.status(400).json({ error: 'Choose a valid pipeline stage.' });
  const leads = readLeads();
  const lead = leads.find((item) => item.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found.' });
  lead.stage = stage;
  lead.updatedAt = new Date().toISOString();
  writeLeads(leads);
  res.json({ ok: true, lead });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));

if (isProduction) {
  const distDirectory = path.join(root, 'dist');
  app.use(express.static(distDirectory, { index: false, maxAge: '1h' }));
  app.get('*', (_req, res) => res.sendFile(path.join(distDirectory, 'index.html')));
} else {
  const vite = await createViteServer({
    configFile: path.join(root, 'vite.config.js'),
    server: {
      middlewareMode: { server: httpServer },
      host: '0.0.0.0',
      ws: { server: httpServer },
    },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Yeni Hayat Contracting is ready on http://0.0.0.0:${port}`);
  if (!isProduction) console.log('CRM preview login: admin / YeniHayat!2026');
});
