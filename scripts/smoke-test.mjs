import assert from 'node:assert/strict';

const base = process.env.BASE_URL || 'http://127.0.0.1:5173';
let cookie = '';
let leadId = '';
let propertyId = '';

async function request(path, { method = 'GET', body, auth = false, expected } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const type = response.headers.get('content-type') || '';
  const data = type.includes('json') ? await response.json() : await response.text();
  if (expected !== undefined) assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
  return { status: response.status, data, headers: response.headers };
}

async function cleanup() {
  if (!cookie) return;
  if (propertyId) await request(`/api/crm/properties/${propertyId}`, { method: 'DELETE', auth: true }).catch(() => {});
  if (leadId) await request(`/api/crm/leads/${leadId}`, { method: 'DELETE', auth: true }).catch(() => {});
}

try {
  const health = await request('/api/health', { expected: 200 });
  assert.equal(health.data.ok, true);
  console.log('✓ API health and Vite proxy');

  const list = await request('/api/properties', { expected: 200 });
  assert.ok(list.data.total >= 6, 'Expected seeded properties');
  console.log(`✓ Public properties (${list.data.total})`);

  await request('/api/leads', { method: 'POST', body: { name: 'X', phone: '123' }, expected: 400 });
  const createdLead = await request('/api/leads', {
    method: 'POST', expected: 201,
    body: { name: 'اختبار آلي — احذفني', phone: '+971 50 000 0099', email: 'smoke@example.com', message: 'رسالة اختبار مؤقتة', source: 'website' },
  });
  leadId = createdLead.data.id;
  assert.ok(leadId);
  console.log('✓ Public inquiry validation and creation');

  await request('/api/auth/login', { method: 'POST', body: { username: 'admin', password: 'wrong-password' }, expected: 401 });
  await request('/api/auth/login', { method: 'POST', body: { username: process.env.CRM_USERNAME || 'admin', password: process.env.CRM_PASSWORD || 'BodenDip@2026' }, expected: 200 });
  assert.ok(cookie.startsWith('bodendip_session='));
  await request('/api/auth/me', { auth: true, expected: 200 });
  await request('/api/crm/overview', { expected: 401 });
  await request('/api/crm/overview', { auth: true, expected: 200 });
  console.log('✓ Login, secure session and protected routes');

  await request(`/api/crm/leads/${leadId}`, { method: 'PATCH', auth: true, body: { status: 'qualified', notes: 'تم بواسطة الاختبار الآلي' }, expected: 200 });
  const leads = await request('/api/crm/leads?q=' + encodeURIComponent('اختبار آلي'), { auth: true, expected: 200 });
  assert.equal(leads.data.leads[0].status, 'qualified');
  console.log('✓ CRM lead search and status update');

  const createdProperty = await request('/api/crm/properties', {
    method: 'POST', auth: true, expected: 201,
    body: { title: 'عقار اختبار آلي', location: 'منطقة اختبار', type: 'شقة', price: 1000000, beds: 1, baths: 1, area: 800, status: 'draft', image: '/images/property-marina.jpg' },
  });
  propertyId = createdProperty.data.property.id;
  const draftDetails = await request(`/api/properties/${propertyId}`, { expected: 404 });
  assert.ok(draftDetails.data.error);
  await request(`/api/crm/properties/${propertyId}`, { method: 'PATCH', auth: true, body: { status: 'active' }, expected: 200 });
  await request(`/api/properties/${propertyId}`, { expected: 200 });
  console.log('✓ Property draft privacy and publishing workflow');

  const csv = await request('/api/crm/export/leads', { auth: true, expected: 200 });
  assert.ok(csv.data.includes('اختبار آلي'));
  console.log('✓ CSV export');

  await request(`/api/crm/properties/${propertyId}`, { method: 'DELETE', auth: true, expected: 200 });
  propertyId = '';
  await request(`/api/crm/leads/${leadId}`, { method: 'DELETE', auth: true, expected: 200 });
  leadId = '';
  await request('/api/auth/logout', { method: 'POST', auth: true, expected: 200 });
  console.log('✓ Cleanup and logout');
  console.log('\nAll BodenDip smoke tests passed.');
} finally {
  await cleanup();
}
