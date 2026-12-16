require('dotenv').config();

(async () => {
  const base = 'http://localhost:3000';
  const fetch = global.fetch || (await import('node-fetch')).default;

  console.log('1) Registering test user');
  try {
    let res = await fetch(base + '/api/usuarios/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Prueba', email: 'test-login@example.com', password: 'TestPass123' })
    });
    console.log('REGISTER status', res.status);
    console.log(await res.text());
  } catch (e) { console.error('Register error', e); }

  console.log('\n2) Admin login');
  let adminToken = null;
  try {
    let res = await fetch(base + '/api/admin/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL || 'admin@example.com', password: process.env.ADMIN_PASSWORD || 'change_me' })
    });
    const json = await res.json();
    console.log('ADMIN login status', res.status);
    console.log(json);
    adminToken = json.token;
  } catch (e) { console.error('Admin login error', e); }

  console.log('\n3) Access /api/estadisticas with admin token');
  try {
    let res = await fetch(base + '/api/estadisticas', { headers: { Authorization: 'Bearer ' + adminToken } });
    console.log('ADMIN stats status', res.status);
    console.log(await res.json());
  } catch (e) { console.error('Admin stats error', e); }

  console.log('\n4) User login (test-login@example.com)');
  let userToken = null;
  try {
    let res = await fetch(base + '/api/admin/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test-login@example.com', password: 'TestPass123' })
    });
    console.log('USER login status', res.status);
    const json = await res.json().catch(()=>null);
    console.log(json);
    userToken = json && json.token;
  } catch (e) { console.error('User login error', e); }

  console.log('\n5) Access /api/estadisticas with user token');
  try {
    let res = await fetch(base + '/api/estadisticas', { headers: { Authorization: 'Bearer ' + userToken } });
    console.log('USER stats status', res.status);
    if (res.ok) console.log(await res.json()); else console.log(await res.text());
  } catch (e) { console.error('User stats error', e); }
})();
