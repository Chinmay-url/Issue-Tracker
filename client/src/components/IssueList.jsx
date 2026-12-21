export default function IssueList({ issues, onEdit, onDelete, onStatusChange }) {
  if (!issues.length) return <p className="empty">No issues found.</p>;

  return (
    <ul className="list">
      {issues.map((i) => (
        <li key={i._id} className="card">
          <div className="top">
            <strong>{i.title}</strong>
            <span className={`badge ${i.priority}`}>{i.priority}</span>
          </div>
          {i.description && <p>{i.description}</p>}
          <small>
            {i.assignee ? `Assigned to ${i.assignee} · ` : ''}
            {new Date(i.createdAt).toLocaleDateString()}
          </small>
          <div className="row">
            <select value={i.status} onChange={(e) => onStatusChange(i, e.target.value)}>
              {['open', 'in-progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="secondary" onClick={() => onEdit(i)}>Edit</button>
            <button className="danger" onClick={() => onDelete(i._id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
