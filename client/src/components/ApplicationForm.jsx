import { useEffect, useState } from 'react';
import { STATUSES } from '../api.js';

const EMPTY = { company: '', role: '', status: 'Wishlist', priority: 'Medium', location: '', jobUrl: '', appliedDate: '', followUpDate: '', notes: '' };
const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

function validate(f) {
  const errs = {};
  if (!f.company.trim()) errs.company = 'Enter the company name';
  if (!f.role.trim()) errs.role = 'Enter the role you are applying for';
  if (f.jobUrl && !/^https?:\/\/\S+$/i.test(f.jobUrl)) errs.jobUrl = 'Link must start with http:// or https://';
  return errs;
}

export default function ApplicationForm({ editing, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setErrors({});
    setForm(
      editing
        ? { ...EMPTY, ...editing, appliedDate: toDateInput(editing.appliedDate), followUpDate: toDateInput(editing.followUpDate) }
        : EMPTY
    );
  }, [editing]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const ok = await onSubmit(form);
    if (ok && !editing) setForm(EMPTY);
  };

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit application' : 'Add an application'}</h2>

      <label>Company
        <input value={form.company} onChange={set('company')} maxLength={100} aria-invalid={!!errors.company} />
        {errors.company && <span className="err">{errors.company}</span>}
      </label>

      <label>Role
        <input value={form.role} onChange={set('role')} maxLength={100} aria-invalid={!!errors.role} />
        {errors.role && <span className="err">{errors.role}</span>}
      </label>

      <div className="row">
        <label>Status
          <select value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Priority
          <select value={form.priority} onChange={set('priority')}>
            <option key="Low">Low</option>
            <option key="Medium">Medium</option>
            <option key="High">High</option>
          </select>
        </label>
        <label>Location
          <input value={form.location} onChange={set('location')} maxLength={100} />
        </label>
      </div>

      <label>Job posting link
        <input value={form.jobUrl} onChange={set('jobUrl')} placeholder="https://" aria-invalid={!!errors.jobUrl} />
        {errors.jobUrl && <span className="err">{errors.jobUrl}</span>}
      </label>

      <div className="row">
        <label>Applied on
          <input type="date" value={form.appliedDate} onChange={set('appliedDate')} />
        </label>
        <label>Follow up on
          <input type="date" value={form.followUpDate} onChange={set('followUpDate')} />
        </label>
      </div>

      <label>Notes
        <textarea rows={3} value={form.notes} onChange={set('notes')} maxLength={1000} />
      </label>

      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Add application'}
        </button>
        {editing && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
