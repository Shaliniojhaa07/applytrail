import { STATUSES } from '../api.js';

const fmt = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : null);
const isOverdue = (a) =>
  a.followUpDate && !['Offer', 'Rejected'].includes(a.status) && new Date(a.followUpDate) < new Date(new Date().toDateString());

export default function ApplicationList({ items, loading, onStatus, onEdit, onDelete }) {
  if (loading) return <p className="empty">Loading applications...</p>;
  if (!items.length) return <p className="empty">No applications here yet. Add one using the form.</p>;

  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} className={`card s-${a.status.toLowerCase()}`}>
          <div className="card-main">
            <h3>{a.role}</h3>
            <p className="company">
              {a.jobUrl ? <a href={a.jobUrl} target="_blank" rel="noreferrer">{a.company}</a> : a.company}
              {a.location && <span className="muted"> - {a.location}</span>}
            </p>
            {a.notes && <p className="notes">{a.notes}</p>}
            {a.priority && <p className="priority">Priority: {a.priority}</p>}
            <p className="dates muted">
              {a.appliedDate && <span>Applied {fmt(a.appliedDate)}</span>}
              {a.followUpDate && (
                <span className={isOverdue(a) ? 'overdue' : ''}>
                  {isOverdue(a) ? 'Follow-up overdue: ' : 'Follow up '}{fmt(a.followUpDate)}
                </span>
              )}
            </p>
          </div>
          <div className="card-side">
            <select value={a.status} onChange={(e) => onStatus(a, e.target.value)} aria-label={`Status for ${a.company}`}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <div className="actions">
              <button onClick={() => onEdit(a)}>Edit</button>
              <button className="danger" onClick={() => onDelete(a)}>Delete</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
