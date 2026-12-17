import { useEffect, useState } from 'react';

const BACKENDS = {
  'Express (Node)': 'http://localhost:8001',
  'FastAPI (Python)': 'http://localhost:8002',
  'Spring Boot (Java)': 'http://localhost:8003',
};

export default function App() {
  const [base, setBase] = useState(import.meta.env.VITE_API_URL || BACKENDS['Express (Node)']);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(null);

  const api = (path, options) =>
    fetch(base + path, { headers: { 'Content-Type': 'application/json' }, ...options });

  const load = async () => {
    try {
      const res = await api('/api/tasks');
      setTasks(await res.json());
      setError('');
    } catch {
      setError(`Cannot reach ${base}. Is that backend running?`);
    }
  };

  useEffect(() => {
    load();
    setInfo(null);
    fetch(`${base}/api/info`).then((r) => r.json()).then(setInfo).catch(() => setInfo(null));
  }, [base]);

  const add = async (e) => {
    e.preventDefault();
    const res = await api('/api/tasks', { method: 'POST', body: JSON.stringify({ title }) });
    if (res.ok) { setTitle(''); load(); } else { setError('Title must be 1 to 120 characters.'); }
  };
  const toggle = async (t) => { await api(`/api/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ done: !t.done }) }); load(); };
  const remove = async (t) => { await api(`/api/tasks/${t.id}`, { method: 'DELETE' }); load(); };

  return (
    <main>
      <h1>Task Tracker</h1>
      <label>
        Backend{' '}
        <select value={base} onChange={(e) => setBase(e.target.value)}>
          {Object.entries(BACKENDS).map(([name, url]) => <option key={url} value={url}>{name}</option>)}
        </select>
      </label>
      {info && <p className="badge">Connected to: <b>{info.backend}</b> ({info.language})</p>}
      <form onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task" aria-label="New task" />
        <button type="submit">Add</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            <label className={t.done ? 'done' : ''}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} /> {t.title}
            </label>
            <button onClick={() => remove(t)} aria-label={`Delete ${t.title}`}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
