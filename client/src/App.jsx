import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import StatsBar from './components/StatsBar.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Debounce the search box so we don't hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    try {
      setError('');
      const [list, s] = await Promise.all([api.list({ status, q: query }), api.stats()]);
      setItems(list);
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [status, query]);

  useEffect(() => { load(); }, [load]);

  const save = async (form) => {
    setSaving(true);
    try {
      setError('');
      if (editing) await api.update(editing._id, form);
      else await api.create(form);
      setEditing(null);
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (item, next) => {
    try {
      setError('');
      await api.update(item._id, { status: next });
      await load();
    } catch (e) { setError(e.message); }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete the ${item.role} application at ${item.company}?`)) return;
    try {
      setError('');
      await api.remove(item._id);
      if (editing?._id === item._id) setEditing(null);
      await load();
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="shell">
      <header>
        <h1>ApplyTrail</h1>
        <p className="muted">Keep every job application, interview and follow-up in one place.</p>
      </header>

      <StatsBar stats={stats} active={status} onSelect={setStatus} />

      {error && <div className="banner" role="alert">{error}</div>}

      <main>
        <ApplicationForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} saving={saving} />
        <section>
          <input
            className="search"
            type="search"
            placeholder="Search by company or role"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search applications"
          />
          <ApplicationList items={items} loading={loading} onStatus={changeStatus} onEdit={setEditing} onDelete={remove} />
        </section>
      </main>
    </div>
  );
}
