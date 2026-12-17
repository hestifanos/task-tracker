const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('./server');

let srv, base;
test.before(() => new Promise((resolve) => {
  srv = createApp().listen(0, () => { base = `http://127.0.0.1:${srv.address().port}`; resolve(); });
}));
test.after(() => srv.close());
const call = (p, o = {}) => fetch(base + p, { headers: { 'content-type': 'application/json' }, ...o });

test('create, list, update, delete', async () => {
  let r = await call('/api/tasks', { method: 'POST', body: JSON.stringify({ title: '  write tests ' }) });
  assert.equal(r.status, 201);
  const t = await r.json();
  assert.equal(t.title, 'write tests');
  assert.equal(t.done, false);
  r = await call('/api/tasks');
  assert.equal((await r.json()).length, 1);
  r = await call('/api/tasks/' + t.id, { method: 'PATCH', body: JSON.stringify({ done: true }) });
  assert.equal((await r.json()).done, true);
  r = await call('/api/tasks/' + t.id, { method: 'DELETE' });
  assert.equal(r.status, 204);
  r = await call('/api/tasks/' + t.id, { method: 'DELETE' });
  assert.equal(r.status, 404);
});

test('rejects an empty title', async () => {
  const r = await call('/api/tasks', { method: 'POST', body: JSON.stringify({ title: '   ' }) });
  assert.equal(r.status, 400);
});

test('reports which backend is running', async () => {
  const r = await call('/api/info');
  assert.equal(r.status, 200);
  assert.equal((await r.json()).backend, 'Express');
});
