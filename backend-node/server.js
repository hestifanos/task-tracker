const express = require('express');
const cors = require('cors');

const valid = (t) => typeof t === 'string' && t.trim().length > 0 && t.trim().length <= 120;

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  let tasks = [];
  let next = 1;
  const bad = (res, msg) => res.status(400).json({ error: msg });

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.get('/api/info', (_req, res) => res.json({ backend: 'Express', language: 'JavaScript (Node.js)' }));
  app.get('/api/tasks', (_req, res) => res.json(tasks));

  app.post('/api/tasks', (req, res) => {
    const title = req.body && req.body.title;
    if (!valid(title)) return bad(res, 'title must be 1-120 characters');
    const task = { id: next++, title: title.trim(), done: false };
    tasks.push(task);
    res.status(201).json(task);
  });

  app.patch('/api/tasks/:id', (req, res) => {
    const task = tasks.find((t) => t.id === Number(req.params.id));
    if (!task) return res.status(404).json({ error: 'not found' });
    const body = req.body || {};
    if ('title' in body) {
      if (!valid(body.title)) return bad(res, 'title must be 1-120 characters');
      task.title = body.title.trim();
    }
    if ('done' in body) {
      if (typeof body.done !== 'boolean') return bad(res, 'done must be a boolean');
      task.done = body.done;
    }
    res.json(task);
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const i = tasks.findIndex((t) => t.id === Number(req.params.id));
    if (i < 0) return res.status(404).json({ error: 'not found' });
    tasks.splice(i, 1);
    res.status(204).end();
  });

  return app;
}

module.exports = { createApp };
if (require.main === module) {
  const port = process.env.PORT || 8001;
  createApp().listen(port, () => console.log(`Express API on :${port}`));
}
