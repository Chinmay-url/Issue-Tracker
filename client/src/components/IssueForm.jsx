import { useState, useEffect } from 'react';

const empty = { title: '', description: '', priority: 'medium', status: 'open', assignee: '' };

export default function IssueForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(editing ? { ...empty, ...editing } : empty);
    setError('');
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) return setError('Title must be at least 3 characters');
    try {
      await onSubmit(form);
      setForm(empty);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>{editing ? 'Edit issue' : 'New issue'}</h2>
      {error && <p className="error">{error}</p>}
      <input name="title" placeholder="Title" value={form.title} onChange={change} />
      <textarea name="description" placeholder="Description" value={form.description} onChange={change} />
      <input name="assignee" placeholder="Assignee" value={form.assignee} onChange={change} />
      <div className="row">
        <select name="priority" value={form.priority} onChange={change}>
          {['low', 'medium', 'high', 'critical'].map((p) => <option key={p}>{p}</option>)}
        </select>
        <select name="status" value={form.status} onChange={change}>
          {['open', 'in-progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="row">
        <button type="submit">{editing ? 'Update' : 'Create'}</button>
        {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
