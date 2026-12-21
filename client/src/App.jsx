import { useState, useEffect, useCallback } from 'react';
import * as api from './api';
import IssueForm from './components/IssueForm';
import IssueList from './components/IssueList';
import './App.css';

export default function App() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', q: '' });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [list, s] = await Promise.all([api.getIssues(filters), api.getStats()]);
      setIssues(list);
      setStats(s);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (data) => {
    if (editing) await api.updateIssue(editing._id, data);
    else await api.createIssue(data);
    setEditing(null);
    await load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this issue?')) return;
    try { await api.deleteIssue(id); await load(); } catch (err) { setError(err.message); }
  };

  const handleStatusChange = async (issue, status) => {
    try { await api.updateIssue(issue._id, { status }); await load(); } catch (err) { setError(err.message); }
  };

  const setFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="container">
      <h1>Issue Tracker</h1>
      {stats && (
        <div className="stats">
          <span>Total: {stats.total}</span>
          <span>Open: {stats.open}</span>
          <span>In progress: {stats['in-progress']}</span>
          <span>Resolved: {stats.resolved}</span>
          <span>Closed: {stats.closed}</span>
        </div>
      )}
      {error && <p className="error">{error}</p>}

      <div className="layout">
        <IssueForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
        <div>
          <div className="filters">
            <input name="q" placeholder="Search title..." value={filters.q} onChange={setFilter} />
            <select name="status" value={filters.status} onChange={setFilter}>
              <option value="">All statuses</option>
              {['open', 'in-progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select name="priority" value={filters.priority} onChange={setFilter}>
              <option value="">All priorities</option>
              {['low', 'medium', 'high', 'critical'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          {loading ? <p>Loading...</p> : (
            <IssueList issues={issues} onEdit={setEditing} onDelete={handleDelete} onStatusChange={handleStatusChange} />
          )}
        </div>
      </div>
    </div>
  );
}
