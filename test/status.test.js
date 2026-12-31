import test from 'node:test';
import assert from 'node:assert/strict';
const base = process.env.TEST_URL || 'http://127.0.0.1:8787';
async function request(path, method = 'GET', data, token) {
  const response = await fetch(base + '/api' + path, { method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data) });
  return { status: response.status, data: await response.json() };
}
test('D1 status: update, idempotency, conflict, owner isolation', async () => {
  const email = `test-${crypto.randomUUID()}@example.test`;
  const password = crypto.randomUUID();
  const user = await request('/auth/register', 'POST', { email, password });
  assert.equal(user.status, 201);
  const token = user.data.token;
  const created = await request('/tasks', 'POST', { title: 'API status contract' }, token);
  assert.equal(created.status, 201);
  assert.equal(created.data.status_version, 0);
  const path = `/tasks/${created.data.id}`;
  assert.equal((await request(path + '/status', 'PATCH', { status: 'in_progress', version: 0 }, token)).status, 200);
  assert.equal((await request(path, 'GET', undefined, token)).data.status_version, 1);
  assert.equal((await request(path + '/status', 'PATCH', { status: 'in_progress', version: 0 }, token)).status, 200);
  assert.equal((await request(path, 'GET', undefined, token)).data.status_version, 1);
  assert.equal((await request(path + '/status', 'PATCH', { status: 'done', version: 0 }, token)).status, 409);
  const other = await request('/auth/register', 'POST', { email: `other-${email}`, password });
  assert.equal(other.status, 201);
  assert.equal((await request(path + '/status', 'PATCH', { status: 'done', version: 1 }, other.data.token)).status, 404);
  assert.deepEqual((await request('/tasks', 'GET', undefined, other.data.token)).data, []);
  assert.equal((await request(path + '/status', 'PATCH', { status: 'invalid', version: -1 }, token)).status, 400);
  assert.equal((await request(path, 'DELETE', undefined, token)).status, 200);
  assert.equal((await request(path + '/status', 'PATCH', { status: 'done', version: 1 }, token)).status, 404);
  await request('/auth/logout', 'POST', undefined, token);
  await request('/auth/logout', 'POST', undefined, other.data.token);
});
